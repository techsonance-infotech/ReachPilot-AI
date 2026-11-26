import log from "@/utils/log";
import { supabase } from "@/services/supabase";
import { simpleParser } from "mailparser";
import { getParentEmail } from "@/utils/thread";
import { linkMessageMessage } from "@/models/queue/linker";
import {
    upsertEmail,
    insertReplyEmailActivityEvent,
    insertParentReplyEmailActivityEvent,
} from "@/components/follower/database";
import { isEmailBounce } from "@/utils/email";
import { SQSMessage } from "@/models/common";
import { handleBouncedEmail } from "@/components/follower/controller";
import { sqs } from "@/services/sqs";
import { addJob } from "@/workers";
import { JobTypes } from "@/models/jobs";

async function setEmailResponseAsProcessed(
    messageId: string | undefined,
    emailId: string,
) {
    const { error: updateEmailResponseError } = await supabase
        .from("email_responses")
        .update({
            processed_at: new Date().toISOString(),
        })
        .eq("id", emailId);

    if (updateEmailResponseError) {
        log.error(`Error updating email response ${emailId}`, {
            error: updateEmailResponseError,
            messageId,
        });

        throw updateEmailResponseError;
    }
}

export interface Message {
    id?: string;
    body?: string;
}

export interface Options {
    message: SQSMessage;
    followerQueueUrl: string;
    syncerQueueUrl: string;
}

const service = "LINKER";

export async function linkMessage({
    message,
    followerQueueUrl,
    syncerQueueUrl,
}: Options): Promise<boolean> {
    const { body, id: messageId } = message;

    const { data, error } = linkMessageMessage.safeParse(JSON.parse(body));
    if (error) {
        log.error("Zod error parsing message", {
            error,
            body,
            messageId,
            service,
        });

        return false;
    }
    const { emailId: emailResponseId } = data;

    const { data: email, error: emailError } = await supabase
        .from("email_responses")
        .select("source,message_id,date,mailbox_id,workspace_id")
        .eq("id", emailResponseId)
        .is("processed_at", null)
        .maybeSingle();
    if (emailError) {
        log.error(`Error fetching email ${emailResponseId}`, {
            error,
            emailResponseId,
            messageId,
            service,
        });

        return false;
    }

    if (!email) {
        log.warn(`Couldn't find email response ${emailResponseId}`, {
            messageId,
            emailResponseId,
            service,
        });

        return true;
    }

    const parsedEmail = await simpleParser(email.source);
    const { from } = parsedEmail;
    const fromEmail = from?.value?.[0].address;
    if (!fromEmail) {
        log.warn(
            `Couldn't find "from_email" in email ${emailResponseId}, skipping`,
            {
                messageId,
                emailResponseId,
                service,
            },
        );

        await setEmailResponseAsProcessed(messageId, emailResponseId);
        return true;
    }

    const parentEmail = await getParentEmail(messageId, parsedEmail);
    if (!parentEmail) {
        const bounceResult = await isEmailBounce(email.source);

        if (bounceResult.bounced) {
            if (bounceResult.finalRecipient) {
                const { data: parentEmail, error: parentEmailError } =
                    await supabase
                        .from("emails")
                        .select("campaign_id, contact_id, id")
                        .eq("mailbox_id", email.mailbox_id)
                        .contains("to_email", [bounceResult.finalRecipient])
                        .eq("status", "Sent")
                        .order("sent_at", { ascending: false })
                        .limit(1);

                if (parentEmailError) {
                    log.error(
                        "Error fetching parent email from bounce email that's not a reply",
                        {
                            error: parentEmailError,
                            messageId,
                            emailResponseId,
                            service,
                            bounceResult,
                        },
                    );
                    throw parentEmailError;
                }
                if (!parentEmail[0]) {
                    log.warn(
                        "Couldn't find parent email from bounce email that's not a reply",
                        {
                            messageId,
                            emailResponseId,
                            service,
                            bounceResult,
                        },
                    );
                    await setEmailResponseAsProcessed(
                        messageId,
                        emailResponseId,
                    );

                    return true;
                }

                const createdEmail = await upsertEmail({
                    date: email.date,
                    mailbox_id: email.mailbox_id,
                    workspace_id: email.workspace_id,
                    campaign_id: parentEmail[0].campaign_id,
                    contact_id: parentEmail[0].contact_id,
                    parent_email_id: parentEmail[0].id,
                    source: email.source,
                    from_email: fromEmail,
                    status: "Received",
                    to_email: Array.isArray(parsedEmail.to)
                        ? parsedEmail.to.flatMap((to) =>
                              to?.value.map((email) => email.address!),
                          )
                        : parsedEmail.to?.value.map((email) => email.address!),
                    cc_email: Array.isArray(parsedEmail.cc)
                        ? parsedEmail.cc.flatMap((email) =>
                              email.value.map((email) => email.address!),
                          )
                        : parsedEmail.cc?.value.map((email) => email.address!),
                    bcc_email: Array.isArray(parsedEmail.bcc)
                        ? parsedEmail.bcc.flatMap((email) =>
                              email.value.map((email) => email.address!),
                          )
                        : parsedEmail.bcc?.value.map((email) => email.address!),
                    subject: parsedEmail.subject,
                    received_at: parsedEmail.date
                        ? new Date(parsedEmail.date).toISOString()
                        : new Date().toISOString(),
                    body_text: parsedEmail.text,
                    body_html: parsedEmail.html || parsedEmail.textAsHtml,
                    message_id: parsedEmail.messageId,
                    headers: parsedEmail.headerLines.reduce((acc, header) => {
                        return {
                            ...acc,
                            [header.line.split(":")[0]]: header.line
                                .split(":")
                                .filter((_, index) => index !== 0)
                                .join(":"),
                        };
                    }, {}),
                });

                await handleBouncedEmail(createdEmail, {
                    ...bounceResult,
                    isHardBounce: bounceResult.isHard(),
                    isSoftBounce: bounceResult.isSoft(),
                });

                if (syncerQueueUrl) {
                    try {
                        await sqs.sendMessage(syncerQueueUrl, {
                            MessageBody: { emailId: createdEmail.id },
                        });
                    } catch (error) {
                        log.error("Error adding email to SYNCER queue", {
                            error,
                            emailId: createdEmail.id,
                            messageId,
                            emailResponseId,
                            service,
                        });

                        return false;
                    }
                }
            } else {
                log.warn("Couldn't find final recipient for bounce email", {
                    messageId,
                    emailResponseId,
                    service,
                    bounceResult,
                });
            }
        }

        await setEmailResponseAsProcessed(messageId, emailResponseId);
        return true;
    }

    const createdEmail = await upsertEmail({
        date: email.date,
        mailbox_id: email.mailbox_id,
        workspace_id: email.workspace_id,
        campaign_id: parentEmail?.campaign_id ?? null,
        contact_id: parentEmail?.contact_id ?? null,
        parent_email_id: parentEmail?.id ?? null,
        source: email.source,
        from_email: fromEmail,
        status: "Received",
        to_email: Array.isArray(parsedEmail.to)
            ? parsedEmail.to.flatMap((to) =>
                  to?.value.map((email) => email.address!),
              )
            : parsedEmail.to?.value.map((email) => email.address!),
        cc_email: Array.isArray(parsedEmail.cc)
            ? parsedEmail.cc.flatMap((email) =>
                  email.value.map((email) => email.address!),
              )
            : parsedEmail.cc?.value.map((email) => email.address!),
        bcc_email: Array.isArray(parsedEmail.bcc)
            ? parsedEmail.bcc.flatMap((email) =>
                  email.value.map((email) => email.address!),
              )
            : parsedEmail.bcc?.value.map((email) => email.address!),
        subject: parsedEmail.subject,
        received_at: parsedEmail.date
            ? new Date(parsedEmail.date).toISOString()
            : new Date().toISOString(),
        body_text: parsedEmail.text,
        body_html: parsedEmail.html || parsedEmail.textAsHtml,
        message_id: parsedEmail.messageId,
        headers: parsedEmail.headerLines.reduce((acc, header) => {
            return {
                ...acc,
                [header.line.split(":")[0]]: header.line
                    .split(":")
                    .filter((_, index) => index !== 0)
                    .join(":"),
            };
        }, {}),
    });

    const bounceResult = await isEmailBounce(email.source);

    // TODO: Move to separate function
    if (bounceResult.bounced) {
        await handleBouncedEmail(createdEmail, {
            ...bounceResult,
            isHardBounce: bounceResult.isHard(),
            isSoftBounce: bounceResult.isSoft(),
        });

        await setEmailResponseAsProcessed(messageId, emailResponseId);

        if (syncerQueueUrl) {
            try {
                await sqs.sendMessage(syncerQueueUrl, {
                    MessageBody: { emailId: createdEmail.id },
                });
            } catch (error) {
                log.error("Error adding email to SYNCER queue", {
                    error,
                    emailId: createdEmail.id,
                    messageId,
                    emailResponseId,
                    service,
                });

                return false;
            }
        }

        return true;
    }

    try {
        if (followerQueueUrl) {
            await sqs.sendMessage(followerQueueUrl, {
                MessageBody: { email_id: createdEmail.id },
            });
        } else {
            await addJob(
                JobTypes.FollowEmailReply,
                { email_id: createdEmail.id },
                { maxAttempts: 5 },
            );
        }
    } catch (error) {
        log.error("Error adding email to FOLLOWER queue", {
            error,
            emailId: createdEmail.id,
            service,
        });

        return false;
    }

    await insertReplyEmailActivityEvent({
        email: createdEmail,
        parentEmail,
    });
    await insertParentReplyEmailActivityEvent({
        email: parentEmail,
        childEmail: createdEmail,
    });

    await setEmailResponseAsProcessed(messageId, emailResponseId);

    return true;
}

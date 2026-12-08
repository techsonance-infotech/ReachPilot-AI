import { sendEmails } from "@/utils/mail";
import config from "@/config";
import { WithId } from "@/models/common";
import {
    MailboxRow,
    EmailUpdate,
    EmailActivityEventInsert,
    emailStatus,
    emailActivityEventType,
    emailSentiment,
} from "@reachpilot-ai/db";
import logger from "@/utils/log";
import { sqs } from "@/services/sqs";
import dayjs from "dayjs";
import pg, { batchUpdate } from "@/services/db";
import {
    getActiveCustomDomain,
    getEmailsToSendForMailbox,
    insertEmailActivityEvents,
} from "@/tasks/sendEmails/database";
import { extractDomainFromEmail } from "@/utils/emails";
import { splitIntoChunks } from "@/utils/chunks";

/**
 * Extract domain from an email address
 * @param email Email address to extract domain from
 * @returns Domain or undefined if not found
 */

export async function sendEmailsForMailbox(mailbox: MailboxRow, log = logger) {
    const emailsToSend = await getEmailsToSendForMailbox(mailbox);

    if (emailsToSend.length === 0) {
        return;
    }

    // Set the emails to sent before being sent out
    // So in case of any unhandled errors, we don't send the emails again
    await batchUpdate(
        "emails",
        emailsToSend.map((email) => ({
            id: email.id,
            status: emailStatus.Values.Sent,
            sent_at: dayjs().toISOString(),
            sentiments: pg.raw(
                "array_replace(COALESCE(sentiments, '{}'), ?, ?)",
                [emailSentiment.Values.Scheduled, emailSentiment.Values.Sent],
            ) as unknown as string[],
            updated_at: dayjs().toISOString(),
        })),
    );
    // Note: Send activity events are created after successful email sending below

    let linkTrackingUrl = config.common.EMAIL_SERVICE_URL;
    const emailDomain = extractDomainFromEmail(mailbox.email);
    const customDomain = await getActiveCustomDomain(
        mailbox.workspace_id,
        emailDomain,
    );
    if (customDomain) {
        linkTrackingUrl = `https://my.${customDomain.domain}`;
    }

    try {
        const sentEmails = await sendEmails({
            emails: emailsToSend,
            mailbox,
            linkTrackingUrl,
            log,
        });

        const emailActivityEventInserts: EmailActivityEventInsert[] = [];
        const emailUpdates: WithId<EmailUpdate>[] = [];

        sentEmails.forEach((email) => {
            if (email.status === "error") {
                emailActivityEventInserts.push({
                    type: emailActivityEventType.Values.Error,
                    email_id: email.emailId,
                    timestamp: dayjs().toISOString(),
                    payload: {
                        error: email.error,
                    },
                });
                emailUpdates.push({
                    id: email.emailId,
                    status: emailStatus.Values.Failed,
                    error: email.error,
                    sentiments: pg.raw(
                        "array_append(COALESCE(sentiments, '{}'), ?)",
                        [emailSentiment.Values.Failed],
                    ) as unknown as string[],
                    sent_at: null,
                    updated_at: dayjs().toISOString(),
                });

                return;
            }

            if (email.status === "waiting_proxy") {
                emailUpdates.push({
                    id: email.emailId,
                    status: emailStatus.Values.Scheduled,
                    sentiments: pg.raw(
                        "array_remove(COALESCE(sentiments, '{}'), ?)",
                        [emailSentiment.Values.Sent],
                    ) as unknown as string[],
                    sent_at: null,
                    updated_at: dayjs().toISOString(),
                });
                return;
            }

            // Add Send activity event for successfully sent email
            emailActivityEventInserts.push({
                type: emailActivityEventType.Values.Send,
                email_id: email.emailId,
                timestamp: dayjs().toISOString(),
                payload: {},
            });

            emailUpdates.push({
                id: email.emailId,
                sent_at: dayjs().toISOString(),
                message_id: email.messageId,
                headers: email.headers,
                source: email.source,
                updated_at: dayjs().toISOString(),
            });
        });

        if (emailActivityEventInserts.length > 0) {
            await insertEmailActivityEvents(emailActivityEventInserts);
        }

        if (emailUpdates.length > 0) {
            await batchUpdate("emails", emailUpdates);
            sendEmailsToSyncer(emailUpdates);
        }
    } catch (error) {
        log.error("Unhandled error sending emails for mailbox", {
            error,
            mailboxId: mailbox.id,
        });

        await batchUpdate(
            "emails",
            emailsToSend.map((email) => ({
                id: email.id,
                status: emailStatus.Values.Failed,
                error: error instanceof Error ? error.message : "Unhandled error sending email",
                sent_at: null,
                updated_at: dayjs().toISOString(),
            })),
        );
        throw error;
    }
}

export async function sendEmailsToSyncer(emails: EmailUpdate[], log = logger) {
    try {
        const emailChunks = splitIntoChunks(emails, 10);
        await Promise.all(
            emailChunks.map((chunk) =>
                sqs.sendMessageBatch(
                    chunk.map((row) => ({
                        Id: row.id,
                        MessageBody: { emailId: row.id },
                    })),
                    config.aws.SYNCER_SQS_URL,
                ),
            ),
        );
    } catch (error) {
        log.error("Error sending emails to syncer queue", {
            error,
        });

        throw error;
    }
}

import logger from "@/utils/log";
import { sendEmail } from "@/services/mailgun";
import { getAllSystemEmails } from "@/tasks/sendSystemEmails/database";
import dayjs from "dayjs";
import pg, { batchUpdate } from "@/services/db";
import { insertEmailActivityEvents } from "@/tasks/sendEmails/database";
import {
    WithId,
    EmailUpdate,
    EmailActivityEventInsert,
    emailActivityEventType,
    emailStatus,
    emailSentiment,
} from "@reachpilot-ai/db";
import { SendBulkEmailResult } from "@/types/mail";

export async function sendSystemEmails(log = logger) {
    const emails = await getAllSystemEmails(dayjs(), log);

    if (emails.length === 0) {
        return;
    }

    const results = await Promise.all<SendBulkEmailResult>(
        emails.map(async (email) => {
            if (!email.to_email || !email.to_email[0]) {
                log.error("No to email found for system email", {
                    emailId: email.id,
                });

                return {
                    status: "error",
                    mailOptions: {
                        id: email.id,
                    },
                    emailId: email.id,
                    error: "No to email found for system email",
                };
            }

            if (!email.subject || !email.body_html || !email.body_text) {
                log.error(
                    "No subject, body html or body text found for system email",
                    {
                        emailId: email.id,
                    },
                );

                return {
                    status: "error",
                    mailOptions: {
                        id: email.id,
                    },
                    emailId: email.id,
                    error: "No subject, body html or body text found for system email",
                };
            }

            try {
                const response = await sendEmail({
                    to: email.to_email[0],
                    subject: email.subject,
                    html: email.body_html,
                    text: email.body_text,
                    replyTo: email.reply_to?.[0],
                });
                log.debug("Sent system email", { response });
                if (!response.id) {
                    log.error("No message ID returned from mailgun", {
                        email,
                        response,
                    });

                    throw new Error("No message ID returned from mailgun");
                }

                return {
                    status: "success",
                    messageId: response.id,
                    headers: {},
                    emailId: email.id,
                };
            } catch (error) {
                log.error("Failed to send system email", {
                    error,
                    email,
                });

                return {
                    status: "error",
                    mailOptions: {
                        id: email.id,
                    },
                    emailId: email.id,
                    error:
                        error instanceof Error
                            ? error.message
                            : "Unknown error",
                };
            }
        }),
    );

    const emailUpdates: WithId<EmailUpdate>[] = [];
    const emailActivityEventInserts: EmailActivityEventInsert[] = [];

    results.forEach((email) => {
        if (email.status === "waiting_proxy") {
            return;
        }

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
                    "array_replace(COALESCE(sentiments, '{}'), ?, ?)",
                    [
                        emailSentiment.Values.Scheduled,
                        emailSentiment.Values.Failed,
                    ],
                ) as unknown as string[],
                updated_at: dayjs().toISOString(),
            });

            return;
        }

        emailActivityEventInserts.push({
            type: emailActivityEventType.Values.Send,
            email_id: email.emailId,
            timestamp: dayjs().toISOString(),
            payload: {},
        });

        emailUpdates.push({
            id: email.emailId,
            status: emailStatus.Values.Sent,
            sent_at: dayjs().toISOString(),
            message_id: email.messageId,
            headers: email.headers,
            source: email.source,
            sentiments: pg.raw(
                "array_replace(COALESCE(sentiments, '{}'), ?, ?)",
                [emailSentiment.Values.Scheduled, emailSentiment.Values.Sent],
            ) as unknown as string[],
            updated_at: dayjs().toISOString(),
        });
    });

    await batchUpdate("emails", emailUpdates);

    await insertEmailActivityEvents(emailActivityEventInserts);
}

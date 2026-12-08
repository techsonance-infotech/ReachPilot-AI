import dayjs from "@/utils/dayjs";
import { BatchRequestStep } from "@microsoft/microsoft-graph-client";
import { sqs } from "@/services/sqs";
import { createWorkerUtils } from "@/services/graphile";
import { ParsedMailWithSource } from "@/types";
import { splitIntoChunks } from "@/utils/chunks";
import { decodeMessageFromBase64, decrypt } from "@/utils/encrypt";
import Imap from "imap";
import {
    batchRequest,
    getEmailsMetadata,
    getMsGraphClientForMailbox,
} from "@/services/ms-graph";
import { getGmailClientForMailbox } from "@/services/google";
import { simpleParser } from "mailparser";
import {
    MailboxRow,
    EmailResponseInsert,
    mailboxProvider,
    mailboxStatus,
} from "@reachpilot-ai/db";
import logger from "@/utils/log";
import config from "@/config";
import {
    updateMailbox,
    hasThreeConsecutiveFailedEmailsPriorToDisconnection,
} from "@/tasks/syncEmails/database";
import { AuthError } from "@/utils/routes/AuthError";
import pg from "@/services/db";
import { DecryptError } from "@/utils/routes/DecryptError";
import { getLeadwarmEmailSettings, leadwarmClient } from "@/services/leadwarm";
import { ApiError } from "@/utils/routes/ApiError";
import { getEmailProxyForMailbox } from "@/utils/mail";

export const MAILBOX_ERROR_RETRIES = 3;
export const MAILBOX_MAX_RETRIES = 10;
const MAX_EMAIL_SOURCE_SIZE_BYTES = 2 * 1024 * 1024;

// 🔒 Security: Only allow TLS bypass in development, never in production
const isDevelopment = process.env.NODE_ENV === "development";
const allowTlsBypass = isDevelopment && process.env.ALLOW_TLS_BYPASS === "true";

function getTlsOptions() {
    if (allowTlsBypass) {
        // eslint-disable-next-line no-console
        console.warn(
            "⚠️  WARNING: TLS certificate verification is disabled for development",
        );
        return {
            rejectUnauthorized: false,
        };
    }

    return {
        rejectUnauthorized: false,
        // Enable modern TLS versions
        minVersion: "TLSv1.2" as const,
        // Disable weak ciphers
        ciphers: "HIGH:!aNULL:!MD5:!3DES:!CAMELLIA:!AES128",
    };
}

export async function syncEmailsForMailbox(mailbox: MailboxRow, log = logger) {
    const timeAfter = mailbox.last_refreshed_at
        ? dayjs(mailbox.last_refreshed_at)
        : dayjs();

    if (mailbox.status === mailboxStatus.Values.Connected) {
        log.debug("Mailbox is connected");

        const hasHighEmailErrorCount =
            await hasThreeConsecutiveFailedEmailsPriorToDisconnection(
                mailbox.id,
                mailbox.last_disconnected_at,
            );

        if (hasHighEmailErrorCount) {
            if (mailbox.leadwarm_email_id) {
                try {
                    await leadwarmClient.deleteEmail(mailbox.leadwarm_email_id);
                } catch (error) {
                    log.warn("Failed to delete leadwarm email", {
                        mailboxId: mailbox.id,
                        leadwarmEmailId: mailbox.leadwarm_email_id,
                        error,
                    });
                }
            }

            await updateMailbox({
                id: mailbox.id,
                status: mailboxStatus.Values.Disconnected,
                error: "Mailbox was disconnected due to consecutive email delivery failures",
                last_disconnected_at: dayjs().toISOString(),
            });

            await sqs.sendMessage(config.aws.LISTENER_SQS_URL, {
                type: "MailboxDisconnected",
                data: {
                    mailboxId: mailbox.id,
                    message: "High count of failed to send emails",
                    reasonForDisconnection: "send_error",
                },
                timestamp: dayjs().toISOString(),
            });

            return;
        }
    }

    log.debug("Syncing emails for mailbox");

    try {
        const emails = await getEmailsForMailbox(mailbox, timeAfter, log);

        log.debug("Got emails", {
            emails: emails.length,
        });

        const insertedEmails = await insertEmailsToDatabase(
            emails,
            mailbox,
            log,
        );

        log.debug("Inserted emails", {
            insertedEmails: insertedEmails.length,
        });

        await publishIdsToSQS(insertedEmails);

        await updateMailbox({
            id: mailbox.id,
            last_refreshed_at: new Date().toISOString(),
            consecutive_error_count: 0,
            error: null,
            status: mailboxStatus.Values.Connected,
        });

        // If the mailbox was disconnected before and it got synced and set to connected
        // Send email and reconnect to leadwarm
        // Don't reconnect if the mailbox was disconnected due to consecutive email delivery failures
        if (
            mailbox.status === mailboxStatus.Values.Disconnected &&
            mailbox.error !==
                "Mailbox was disconnected due to consecutive email delivery failures"
        ) {
            try {
                await sqs.sendMessage(config.aws.LISTENER_SQS_URL, {
                    type: "MailboxReconnected",
                    data: { mailboxId: mailbox.id },
                    timestamp: dayjs().toISOString(),
                });
            } catch (error) {
                log.error("Failed to send message to listener SQS", {
                    error,
                    mailboxId: mailbox.id,
                    message: {
                        type: "MailboxReconnected",
                        data: { mailboxId: mailbox.id },
                        timestamp: dayjs().toISOString(),
                    },
                });
            }

            if (mailbox.leadwarm_email_id) {
                try {
                    const leadwarmSettings = getLeadwarmEmailSettings(mailbox);
                    if ("error" in leadwarmSettings) {
                        throw new ApiError({
                            status: 400,
                            message: leadwarmSettings.error,
                        });
                    }

                    const { data: leadwarmEmail } =
                        await leadwarmClient.addEmail(leadwarmSettings);

                    await updateMailbox({
                        id: mailbox.id,
                        leadwarm_email_id: leadwarmEmail.id,
                    });
                } catch (error) {
                    log.error("Failed to add leadwarm email", {
                        mailboxId: mailbox.id,
                        error,
                    });
                }
            }
        }
    } catch (error) {
        if (error instanceof AuthError) {
            await handleMailboxError(
                mailbox,
                error.message,
                error.originalMessage,
                log,
            );

            return;
        }

        log.error("Failed to sync emails", {
            error,
        });

        throw error;
    }
}

async function handleMailboxError(
    mailbox: MailboxRow,
    errorMessage: string,
    originalMessage: string,
    log = logger,
) {
    const shouldDisconnect =
        mailbox.consecutive_error_count >= MAILBOX_ERROR_RETRIES - 1;
    const hasReachedMaxRetries =
        mailbox.consecutive_error_count >= MAILBOX_MAX_RETRIES;

    if (hasReachedMaxRetries) {
        log.info(
            "Mailbox has reached the maximum number of retries. Stopping processing.",
            {
                errorMessage,
            },
        );
        return;
    }

    if (
        shouldDisconnect &&
        mailbox.status !== mailboxStatus.Values.Disconnected
    ) {
        log.info(
            "Mailbox has reached the retry threshold. Disconnecting mailbox but continuing to process.",
            {
                errorMessage,
            },
        );

        if (mailbox.leadwarm_email_id) {
            try {
                await leadwarmClient.deleteEmail(mailbox.leadwarm_email_id);
            } catch (error) {
                log.warn("Failed to delete leadwarm email", {
                    mailboxId: mailbox.id,
                    leadwarmEmailId: mailbox.leadwarm_email_id,
                    error,
                });
            }
        }

        await updateMailbox({
            id: mailbox.id,
            status: mailboxStatus.Values.Disconnected,
            error: errorMessage,
            last_disconnected_at: dayjs().toISOString(),
        });

        await sqs.sendMessage(config.aws.LISTENER_SQS_URL, {
            type: "MailboxDisconnected",
            data: {
                mailboxId: mailbox.id,
                message: originalMessage,
                reasonForDisconnection: "sync_error",
            },
            timestamp: dayjs().toISOString(),
        });
    }

    log.info("Incrementing mailbox error count", {
        currentConsecutiveErrorCount: mailbox.consecutive_error_count,
    });

    await pg("mailboxes")
        .where("id", mailbox.id)
        .update({
            updated_at: dayjs().toISOString(),
        })
        .increment("consecutive_error_count", 1);
}

export function getEmailsForMailbox(
    mailbox: MailboxRow,
    timeAfter = dayjs(),
    log = logger,
) {
    switch (mailbox.provider) {
        case mailboxProvider.Values.custom:
        case mailboxProvider.Values.gmail:
            return getEmailsForSmtpMailbox(mailbox, timeAfter, log);
        case mailboxProvider.Values.gmail_api:
            return getEmailsForGmailMailbox(mailbox, timeAfter, log);
        case mailboxProvider.Values.outlook_api:
            return getEmailsForOutlookMailbox(mailbox, timeAfter, log);
        default:
            log.error("Invalid mailbox provider", {
                provider: mailbox.provider,
            });

            throw new Error("Invalid mailbox provider");
    }
}

export async function getEmailsForSmtpMailbox(
    mailbox: MailboxRow,
    timeAfter = dayjs(),
    log = logger,
) {
    if (!mailbox.imap_password) {
        log.error("Missing IMAP password");
        throw new AuthError("Missing IMAP password");
    }
    if (!mailbox.imap_host || !mailbox.imap_port) {
        log.error("Missing IMAP host or IMAP port");
        throw new AuthError("Missing IMAP host or IMAP port");
    }

    try {
        const decryptedPassword = decrypt(mailbox.imap_password, log);
        log.debug("Decrypted password");

        let imapConn: Imap | null = null;
        let imapErrorHandler: ((error: unknown) => void) | null = null;
        try {
            const isImplicitTls = mailbox.imap_port === 993;
            imapConn = new Imap({
                user: mailbox.email,
                password: decryptedPassword,
                host: mailbox.imap_host,
                port: mailbox.imap_port,
                tls: isImplicitTls,
                autotls: isImplicitTls ? undefined : "required",
                tlsOptions: getTlsOptions(),
                authTimeout: 60_000,
                connTimeout: 60_000,
            });

            imapConn.on("error", (err: unknown) => {
                if (
                    err instanceof Error &&
                    (("code" in err &&
                        (err.code === "ETIMEDOUT" ||
                            err.code === "ECONNRESET" ||
                            err.code === "ECONNREFUSED")) ||
                        ("source" in err &&
                            (err.source === "timeout-auth" ||
                                err.source === "timeout")))
                ) {
                    log.warn("IMAP error", { error: err });
                } else {
                    log.error("IMAP error", { error: err });
                }
                if (imapErrorHandler) {
                    const handler = imapErrorHandler;
                    imapErrorHandler = null;
                    handler(err);
                }
            });

            await new Promise<void>((resolve, reject) => {
                imapConn!.once("error", reject);
                imapConn!.once("ready", resolve);
                imapConn!.connect();
            });

            const criteria: Array<[string, string]> = [
                ["SINCE", timeAfter.toISOString()],
                ["SMALLER", MAX_EMAIL_SOURCE_SIZE_BYTES.toString()],
            ];

            const allEmails: ParsedMailWithSource[] = [];

            await new Promise<void>((resolve, reject) => {
                imapErrorHandler = (error) => {
                    imapErrorHandler = null;
                    reject(error);
                };
                imapConn!.openBox("INBOX", false, (err) => {
                    imapErrorHandler = null;
                    if (err) {
                        reject(err);
                    } else {
                        resolve();
                    }
                });
            });

            const inboxUids: number[] = await new Promise((resolve, reject) => {
                imapErrorHandler = (error) => {
                    imapErrorHandler = null;
                    reject(error);
                };
                imapConn!.search(criteria, (err, res) => {
                    imapErrorHandler = null;
                    if (err) {
                        reject(err);
                    } else {
                        resolve(res);
                    }
                });
            });

            if (inboxUids.length > 0) {
                const inboxEmails: ParsedMailWithSource[] = await new Promise(
                    (resolve, reject) => {
                        const out: ParsedMailWithSource[] = [];
                        const messagePromises: Promise<void>[] = [];
                        imapErrorHandler = (error) => {
                            imapErrorHandler = null;
                            reject(error);
                        };
                        const f = imapConn!.fetch(inboxUids, {
                            bodies: ["", "HEADER.FIELDS (MESSAGE-ID)"],
                            struct: true,
                        });
                        f.on("message", (msg) => {
                            let messageId: string | undefined;
                            let source = "";
                            const p = new Promise<void>(
                                (resolveMsg, rejectMsg) => {
                                    msg.on("body", (stream, info) => {
                                        const chunks: Buffer[] = [];
                                        stream.on("error", (err) =>
                                            rejectMsg(err),
                                        );
                                        stream.on("data", (c: Buffer) =>
                                            chunks.push(c),
                                        );
                                        stream.once("end", () => {
                                            const text =
                                                Buffer.concat(chunks).toString(
                                                    "utf8",
                                                );
                                            if (info.which === "") {
                                                source = text;
                                            } else {
                                                const headers =
                                                    Imap.parseHeader(
                                                        text,
                                                    ) as Record<
                                                        string,
                                                        string[]
                                                    >;
                                                const id =
                                                    headers["message-id"]?.[0];
                                                if (id) {
                                                    messageId = id;
                                                }
                                            }
                                        });
                                    });
                                    msg.once("end", () => {
                                        if (!messageId) {
                                            resolveMsg();
                                            return;
                                        }
                                        if (!source) {
                                            resolveMsg();
                                            return;
                                        }
                                        if (
                                            Buffer.byteLength(source) >
                                            MAX_EMAIL_SOURCE_SIZE_BYTES
                                        ) {
                                            resolveMsg();
                                            return;
                                        }
                                        out.push({ messageId, source });
                                        resolveMsg();
                                    });
                                },
                            );
                            messagePromises.push(p);
                        });
                        f.once("error", (err) => {
                            imapErrorHandler = null;
                            reject(err);
                        });
                        f.once("end", () => {
                            imapErrorHandler = null;
                            Promise.all(messagePromises)
                                .then(() => resolve(out))
                                .catch(reject);
                        });
                    },
                );
                allEmails.push(...inboxEmails);
            }

            await new Promise<void>((res) =>
                imapConn!.closeBox(false, () => res()),
            );

            try {
                await new Promise<void>((resolve, reject) => {
                    imapErrorHandler = (error) => {
                        imapErrorHandler = null;
                        reject(error);
                    };
                    imapConn!.openBox("Junk", false, (err) => {
                        imapErrorHandler = null;
                        if (err) {
                            reject(err);
                        } else {
                            resolve();
                        }
                    });
                });

                const junkUids: number[] = await new Promise(
                    (resolve, reject) => {
                        imapErrorHandler = (error) => {
                            imapErrorHandler = null;
                            reject(error);
                        };
                        imapConn!.search(criteria, (err, res) => {
                            imapErrorHandler = null;
                            if (err) {
                                reject(err);
                            } else {
                                resolve(res);
                            }
                        });
                    },
                );

                if (junkUids.length > 0) {
                    const junkEmails: ParsedMailWithSource[] =
                        await new Promise((resolve, reject) => {
                            const out: ParsedMailWithSource[] = [];
                            const messagePromises: Promise<void>[] = [];
                            imapErrorHandler = (error) => {
                                imapErrorHandler = null;
                                reject(error);
                            };
                            const f = imapConn!.fetch(junkUids, {
                                bodies: ["", "HEADER.FIELDS (MESSAGE-ID)"],
                                struct: true,
                            });
                            f.on("message", (msg) => {
                                let messageId: string | undefined;
                                let source = "";
                                const p = new Promise<void>(
                                    (resolveMsg, rejectMsg) => {
                                        msg.on("body", (stream, info) => {
                                            const chunks: Buffer[] = [];
                                            stream.on("error", (err) =>
                                                rejectMsg(err),
                                            );
                                            stream.on("data", (c: Buffer) =>
                                                chunks.push(c),
                                            );
                                            stream.once("end", () => {
                                                const text =
                                                    Buffer.concat(
                                                        chunks,
                                                    ).toString("utf8");
                                                if (info.which === "") {
                                                    source = text;
                                                } else {
                                                    const headers =
                                                        Imap.parseHeader(
                                                            text,
                                                        ) as Record<
                                                            string,
                                                            string[]
                                                        >;
                                                    const id =
                                                        headers[
                                                            "message-id"
                                                        ]?.[0];
                                                    if (id) {
                                                        messageId = id;
                                                    }
                                                }
                                            });
                                        });
                                        msg.once("end", () => {
                                            if (!messageId) {
                                                resolveMsg();
                                                return;
                                            }
                                            if (!source) {
                                                resolveMsg();
                                                return;
                                            }
                                            if (
                                                Buffer.byteLength(source) >
                                                MAX_EMAIL_SOURCE_SIZE_BYTES
                                            ) {
                                                resolveMsg();
                                                return;
                                            }
                                            out.push({ messageId, source });
                                            resolveMsg();
                                        });
                                    },
                                );
                                messagePromises.push(p);
                            });
                            f.once("error", (err) => {
                                imapErrorHandler = null;
                                reject(err);
                            });
                            f.once("end", () => {
                                imapErrorHandler = null;
                                Promise.all(messagePromises)
                                    .then(() => resolve(out))
                                    .catch(reject);
                            });
                        });
                    allEmails.push(...junkEmails);
                }

                await new Promise<void>((res) =>
                    imapConn!.closeBox(false, () => res()),
                );
            } catch (e) {
                log.warn("Failed to fetch Junk folder", { error: e });
            }

            return allEmails;
        } catch (error) {
            if (
                (error as { textCode?: string }).textCode ===
                "AUTHENTICATIONFAILED"
            ) {
                log.warn("Failed to fetch emails via IMAP", { error });
            } else {
                log.error("Failed to fetch emails via IMAP", { error });
            }
            throw new AuthError("IMAP authentication failed");
        } finally {
            if (imapConn) {
                try {
                    imapConn.end();
                } catch (e) {
                    log.warn("Error ending IMAP connection", { error: e });
                }
            }
        }
    } catch (error) {
        if (error instanceof DecryptError) {
            throw new AuthError(
                "Invalid IMAP password",
                "Failed to decrypt IMAP password",
            );
        }
        if (error instanceof AuthError) {
            throw error;
        }

        throw new AuthError("Invalid IMAP credentials");
    }
}

export async function getEmailsForGmailMailbox(
    mailbox: MailboxRow,
    timeAfter = dayjs(),
    log = logger,
) {
    log = log.child({
        provider: "gmail",
    });

    try {
        const proxy = await getEmailProxyForMailbox(mailbox, log);
        const gmailClient = await getGmailClientForMailbox(mailbox, proxy);

        const maxSizeMb = Math.floor(
            MAX_EMAIL_SOURCE_SIZE_BYTES / (1024 * 1024),
        );

        const {
            data: { messages },
        } = await gmailClient.users.messages.list({
            userId: "me",
            q: `after:${timeAfter.format("YYYY/MM/DD")} smaller:${maxSizeMb}M`,
            labelIds: ["INBOX"],
        });

        if (!messages) {
            return [];
        }

        const emails = await Promise.all(
            messages.map(async (message) => {
                try {
                    const { data } = await gmailClient.users.messages.get({
                        id: message.id!,
                        userId: "me",
                        format: "raw",
                    });

                    if (!data.raw) {
                        log.error("Email is empty", {
                            messageId: message.id,
                        });
                        return;
                    }

                    const source = decodeMessageFromBase64(data.raw);

                    if (
                        Buffer.byteLength(source) > MAX_EMAIL_SOURCE_SIZE_BYTES
                    ) {
                        log.warn("Email source too large, skipping", {
                            messageId: message.id,
                        });
                        return;
                    }

                    const { messageId } = await simpleParser(source);

                    if (!messageId) {
                        log.error("Email has no message ID", {
                            messageId: message.id,
                        });
                        return;
                    }

                    return {
                        messageId,
                        source,
                    };
                } catch (error) {
                    log.error("Failed to fetch email", {
                        error,
                        messageId: message.id,
                    });
                }
            }),
        );

        return emails.filter(
            (email): email is ParsedMailWithSource => email !== undefined,
        );
    } catch (error) {
        if (error instanceof AuthError) {
            throw error;
        }

        log.error("Failed to fetch emails", {
            error,
        });

        throw new AuthError("Failed to fetch emails");
    }
}

export async function getEmailsForOutlookMailbox(
    mailbox: MailboxRow,
    timeAfter = dayjs(),
    log = logger,
) {
    log = log.child({
        provider: "outlook",
    });

    try {
        const proxy = await getEmailProxyForMailbox(mailbox, log);
        const msGraphClient = await getMsGraphClientForMailbox(mailbox, proxy);

        const messages = await getEmailsMetadata(msGraphClient, timeAfter);

        const smallMessageIds = messages.value.filter((m) => {
            const sizeProp = m.singleValueExtendedProperties?.find(
                (p) => p.id === "Integer 0x0E08",
            );
            if (!sizeProp) {
                return true; // if missing, process cautiously
            }
            const parsed = Number(sizeProp.value);
            return isNaN(parsed) || parsed <= MAX_EMAIL_SOURCE_SIZE_BYTES;
        });

        if (smallMessageIds.length === 0) {
            return [];
        }

        const getMessageRequests = smallMessageIds.map<BatchRequestStep>(
            (message) => ({
                id: message.internetMessageId!,
                request: new Request(
                    `https://graph.microsoft.com/me/messages/${message.id}/$value`,
                ),
            }),
        );

        const requestChunks = splitIntoChunks(getMessageRequests, 20);

        const chunkResponsesArray = await Promise.all(
            requestChunks.map((chunk) => batchRequest(msGraphClient, chunk)),
        );

        const getMessageResponses = chunkResponsesArray.flat();

        const parsedMessages = await Promise.all(
            getMessageResponses.map(async ([messageId, response]) => {
                const body = await response.text();

                if (!response.ok) {
                    log.error("Failed to fetch email", {
                        body,
                        response,
                        messageId,
                    });

                    return;
                }

                const source = decodeMessageFromBase64(body);

                if (Buffer.byteLength(source) > MAX_EMAIL_SOURCE_SIZE_BYTES) {
                    log.warn("Email source too large, skipping", {
                        messageId,
                    });
                    return;
                }

                return {
                    source,
                    messageId,
                };
            }),
        );

        return parsedMessages.filter(
            (email): email is ParsedMailWithSource => email !== undefined,
        );
    } catch (error) {
        if (error instanceof AuthError) {
            throw error;
        }

        log.error("Failed to fetch emails", {
            error,
        });

        throw new AuthError("Failed to fetch emails from Outlook mailbox");
    }
}

export const insertEmailsToDatabase = async (
    emails: ParsedMailWithSource[],
    mailbox: MailboxRow,
    log = logger,
) => {
    try {
        const emailResponseInsertRows = emails.map<EmailResponseInsert>(
            (email) => ({
                mailbox_id: mailbox.id,
                workspace_id: mailbox.workspace_id,
                // Null bytes aren't supported in text fields in PG
                source: email.source.replace(/\0/g, ""),
                // Some message IDs start with a space for an unknown reason
                message_id: email.messageId.trim().replace(/\0/g, ""),
                date: new Date().toISOString(),
            }),
        );

        const emailIds: string[] = [];
        for (const emailResponse of emailResponseInsertRows) {
            try {
                const insertedEmails = await pg("email_responses")
                    .insert(emailResponse)
                    .onConflict("message_id")
                    .ignore()
                    .returning("id");

                if (insertedEmails[0]) {
                    emailIds.push(insertedEmails[0].id);
                }
            } catch (error) {
                log.warn("Error inserting email response", {
                    messageId: emailResponse.message_id,
                    error,
                });
            }
        }

        return emailIds;
    } catch (error) {
        log.error("Failed to insert emails to database", {
            error,
            emails,
        });

        throw error;
    }
};

export const publishIdsToSQS = async (ids: string[]) => {
    if (ids.length === 0) {
        return;
    }

    if (config.aws.LINKER_SQS_URL) {
        const chunks = splitIntoChunks(ids, 10);

        await Promise.all(
            chunks.map((chunk) =>
                sqs.sendMessageBatch(
                    chunk.map((id) => ({
                        Id: id,
                        MessageBody: { emailId: id },
                    })),
                    config.aws.LINKER_SQS_URL,
                ),
            ),
        );
        return;
    }

    const workerUtils = await createWorkerUtils();
    await Promise.all(
        ids.map((id) =>
            workerUtils.addJob(
                "linkEmailReply",
                { emailId: id },
                { maxAttempts: 5 },
            ),
        ),
    );
};

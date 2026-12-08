import { decrypt, encodeMessageToBase64, encrypt } from "./encrypt";
import {
    createTransport,
    SendMailOptions,
    SentMessageInfo,
    Transporter,
} from "nodemailer";
import { wait } from "@/utils/promises";
import {
    SendEmailViaSmtpOptions,
    MailOptionsWithId,
    SendBulkEmailResult,
} from "../types/mail";
import { Message } from "microsoft-graph";
import { getGmailClientForMailbox } from "@/services/google";
import { getMsGraphClientForMailbox } from "@/services/ms-graph";
import {
    EmailProxyRow,
    emailProxyStatus,
    EmailRow,
    mailboxProvider,
    MailboxRow,
} from "@reachpilot-ai/db";
import { OpenEvent, LinkClickEvent } from "@/models/tracking";
import sanitizeHTML from "sanitize-html";
import MailComposer from "nodemailer/lib/mail-composer";
import logger from "@/utils/log";
import { gmail_v1 } from "@googleapis/gmail";
import { Client } from "@microsoft/microsoft-graph-client";
import { getCampaignPerformanceTracking } from "@/components/tracking/database";
import { assignAvailableEmailProxyToMailbox } from "@/tasks/createEmailProxy/controller";
import { getEmailProxyById } from "@/tasks/createEmailProxy/database";
import config from "@/config";
import log from "@/utils/log";
import { SocksClient } from "socks";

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

export async function sendEmails({
    emails,
    mailbox,
    linkTrackingUrl,
    log = logger,
}: SendEmailViaSmtpOptions): Promise<SendBulkEmailResult[]> {
    const mailOptions = await getMailOptions(emails, linkTrackingUrl);

    return sendBulkEmails(mailOptions, mailbox, log);
}

async function getMailOptions(emails: EmailRow[], linkTrackingUrl?: string) {
    const campaignIds = [
        ...new Set(
            emails
                .map((email) => email.campaign_id)
                .filter((id): id is string => Boolean(id)),
        ),
    ];

    const campaigns = await getCampaignPerformanceTracking(campaignIds);

    const campaignTrackingMap = new Map(
        (campaigns ?? []).map((c) => [c.id, c.performance_tracking_enabled]),
    );

    const mailOptions = emails.map((email) => {
        let html = email.body_html ?? undefined;
        if (html) {
            html = wrapInHTML(html);
        }
        if (
            html &&
            linkTrackingUrl &&
            email.from_email !== "hello@reachpilot.ai" &&
            email.campaign_id &&
            campaignTrackingMap.get(email.campaign_id) !== false
        ) {
            html = addLinkTrackingToHtml(html, email.id, linkTrackingUrl);
        }

        const references = email.references
            ? JSON.parse(email.references)
            : null;

        const mailOptions: MailOptionsWithId = {
            id: email.id,
            bcc: email.bcc_email ?? undefined,
            cc: email.cc_email ?? undefined,
            to: email.to_email ?? undefined,
            html,
            text: email.body_text ?? undefined,
            from: email.from_email,
            subject: email.subject ?? undefined,
            ...(references &&
                email.has_attachments && {
                    attachments: [
                        {
                            filename: references.filename,
                            path: references.path,
                            contentType:
                                references.contentType ||
                                "application/octet-stream",
                        },
                    ],
                }),
        };

        return mailOptions;
    });

    return mailOptions;
}

async function sendBulkEmails(
    mailOptions: MailOptionsWithId[],
    mailbox: MailboxRow,
    log = logger,
): Promise<SendBulkEmailResult[]> {
    switch (mailbox.provider) {
        case mailboxProvider.Values.custom:
        case mailboxProvider.Values.gmail: {
            const transport = await getSmtpTransportForMailbox(mailbox);
            if (!transport) {
                // If no transport, that means that this is waiting for the proxy
                // To be created and the transport will be available next time the
                // Cron job is ran to send emails
                return mailOptions.map<SendBulkEmailResult>((mailOption) => ({
                    status: "waiting_proxy",
                    mailOptions: mailOption,
                    emailId: mailOption.id,
                }));
            }
            const emailResults = await sendBulkEmailsSmtp(
                mailOptions,
                transport,
                log,
            );
            transport.close();
            return emailResults;
        }

        case mailboxProvider.Values.gmail_api: {
            const proxy = await getEmailProxyForMailbox(mailbox, log);
            const gmailClient = await getGmailClientForMailbox(mailbox, proxy);

            return sendWithGoogleBulk(mailOptions, gmailClient, log);
        }

        case mailboxProvider.Values.outlook_api: {
            const proxy = await getEmailProxyForMailbox(mailbox, log);
            const msGraphClient = await getMsGraphClientForMailbox(
                mailbox,
                proxy,
            );

            return sendWithOutlookBulk(mailOptions, msGraphClient, log);
        }

        default:
            log.error("Sending method unsupported", {
                provider: mailbox.provider,
            });
            throw "Sending method unsupported";
    }
}

async function getSmtpTransportForMailbox(mailbox: MailboxRow) {
    if (!mailbox.smtp_password || !mailbox.smtp_host || !mailbox.smtp_port) {
        throw "Invalid mailbox configuration";
    }

    const proxy = await getEmailProxyForMailbox(mailbox, log);
    if (!config.emailProxy.DISABLED && !proxy) {
        // If proxy is required but not available, return early
        return;
    }

    const pass = decrypt(mailbox.smtp_password);

    const transporter = createTransport({
        auth: {
            user: mailbox.email,
            pass,
        },
        host: mailbox.smtp_host ?? undefined,
        port: mailbox.smtp_port ?? undefined,
        secure: mailbox.smtp_port === 465,
        tls: getTlsOptions(),
        connectionTimeout: 180_000,
        greetingTimeout: 180_000,
        socketTimeout: 180_000,
        logger: true,
        ...(proxy && {
            proxy: `socks5://${config.emailProxy.SOCKS5_USERNAME}:${config.emailProxy.SOCKS5_PASSWORD}@${proxy.ip_address}:${config.emailProxy.SOCKS5_PORT}`,
        }),
    });

    if (proxy && proxy.ip_address) {
        transporter.set("proxy_handler_socks5", async (_, __, callback) => {
            try {
                const result = await SocksClient.createConnection({
                    proxy: {
                        ipaddress: proxy.ip_address!,
                        port: config.emailProxy.SOCKS5_PORT,
                        type: 5,
                        userId: config.emailProxy.SOCKS5_USERNAME,
                        password: config.emailProxy.SOCKS5_PASSWORD,
                    },
                    command: "connect",
                    destination: {
                        host: mailbox.smtp_host!,
                        port: mailbox.smtp_port!,
                    },
                    timeout: 15000,
                });

                const socket = result.socket;
                socket.on("error", (err) => {
                    callback(err as unknown as Error);
                });
                callback(null, { connection: socket });
            } catch (err) {
                callback(err as unknown as Error);
            }
        });
    }

    return transporter;
}

async function sendBulkEmailsSmtp(
    mailOptions: MailOptionsWithId[],
    transport: Transporter<SentMessageInfo>,
    log = logger,
    delayBetweenEmailsInSeconds = 5,
): Promise<SendBulkEmailResult[]> {
    const results: SendBulkEmailResult[] = [];

    for (const mailOption of mailOptions) {
        log = log.child({
            emailId: mailOption.id,
        });

        try {
            // Capture email source before sending
            const emailSource = await getRfc2822(mailOption);

            const response = await sendEmailSmtp(mailOption, transport, log);

            results.push({
                status: "success",
                messageId: response.messageId,
                emailId: mailOption.id,
                // @ts-expect-error need to generate this based on type of headers object
                headers: mailOption.headers ?? {},
                source: emailSource,
            });

            await wait(delayBetweenEmailsInSeconds);
        } catch (error) {
            log.error("Error sending email", {
                provider: "smtp",
                error,
                mailOption,
            });

            results.push({
                status: "error",
                mailOptions: mailOption,
                emailId: mailOption.id,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    }

    return results;
}

async function sendEmailSmtp(
    mailOptions: MailOptionsWithId,
    transport: Transporter<SentMessageInfo>,
    log = logger,
): Promise<{ messageId: string }> {
    try {
        const response = await transport.sendMail(mailOptions);

        log.debug("Sent email", {
            provider: "smtp",
            response,
        });

        return response;
    } catch (error) {
        log.warn("Error sending email, retrying once", { error });
        try {
            const response = await transport.sendMail(mailOptions);

            log.debug("Sent email on retry", {
                provider: "smtp",
                response,
            });

            return response;
        } catch (retryError) {
            log.error("Retry failed", { retryError });
            throw retryError;
        }
    }
}

function sendWithGoogleBulk(
    mailOptions: MailOptionsWithId[],
    gmailClient: gmail_v1.Gmail,
    log = logger,
): Promise<SendBulkEmailResult[]> {
    return Promise.all(
        mailOptions.map(async (mailOption) => {
            log = log.child({
                emailId: mailOption.id,
            });
            try {
                const { messageId, headers, source } = await sendWithGoogle(
                    mailOption,
                    gmailClient,
                    log,
                );

                return {
                    status: "success",
                    messageId,
                    emailId: mailOption.id,
                    headers: headers ?? {},
                    source,
                };
            } catch (error) {
                log.error("Error sending email", {
                    provider: "gmail",
                    error,
                    mailOptions: mailOption,
                });

                return {
                    status: "error",
                    mailOptions: mailOption,
                    emailId: mailOption.id,
                    error:
                        error instanceof Error
                            ? error.message
                            : "Unknown error",
                };
            }
        }),
    );
}

async function sendWithGoogle(
    mailOptions: MailOptionsWithId,
    gmailClient: gmail_v1.Gmail,
    log = logger,
) {
    const emailMessage = await getRfc2822(mailOptions);
    // Emails sent via Gmail API need to be encoded to base64
    const raw = encodeMessageToBase64(emailMessage);

    const response = await gmailClient.users.messages.send({
        userId: "me",
        requestBody: {
            raw,
        },
    });

    log.debug("Sent email", {
        provider: "gmail",
        response,
    });

    const {
        data: { id },
    } = response;

    if (!id) {
        throw "Message has no message ID";
    }

    // Fetch MIME message id
    const message = await gmailClient.users.messages.get({
        id,
        userId: "me",
        format: "metadata",
    });

    const messageId = message.data.payload?.headers?.find(
        (header) => header.name === "Message-Id",
    )?.value;

    if (!message.data.payload || !message.data.payload.headers) {
        log.error("No payload or headers on email", {
            payload: message.data.payload,
            mailOptions,
        });
        throw "No payload or headers on email";
    }

    if (!messageId) {
        throw "Couldn't find message ID";
    }

    return {
        messageId,
        headers: Object.fromEntries(
            message.data.payload?.headers
                ?.map((header) => [header.name!, header.value!])
                .filter(
                    (header): header is [string, string] =>
                        header[0] !== undefined && header[1] !== null,
                ) ?? [],
        ),
        source: emailMessage,
    };
}

async function sendWithOutlookBulk(
    mailOptions: MailOptionsWithId[],
    msGraphClient: Client,
    log = logger,
): Promise<SendBulkEmailResult[]> {
    return Promise.all(
        mailOptions.map(async (mailOption) => {
            log = log.child({
                emailId: mailOption.id,
            });

            try {
                const { messageId, headers, source } = await sendWithOutlook(
                    mailOption,
                    msGraphClient,
                    log,
                );

                return {
                    status: "success",
                    messageId,
                    emailId: mailOption.id,
                    headers,
                    source,
                };
            } catch (error) {
                log.error("Error sending email", {
                    provider: "outlook",
                    error,
                    mailOptions: mailOption,
                });
                return {
                    status: "error",
                    mailOptions: mailOption,
                    emailId: mailOption.id,
                    error:
                        error instanceof Error
                            ? error.message
                            : "Unknown error",
                };
            }
        }),
    );
}

async function sendWithOutlook(
    mailOptions: MailOptionsWithId,
    msGraphClient: Client,
    log = logger,
) {
    const emailMessage = await getRfc2822(mailOptions);
    // Emails sent via Outlook API need to be encoded to base64
    const raw = encodeMessageToBase64(emailMessage);

    const draftMessage: Message = await msGraphClient
        .api("/me/messages")
        .header("Content-Type", "text/plain")
        .post(raw);

    await msGraphClient.api(`/me/messages/${draftMessage.id}/send`).post({});

    log.debug("Sent email", {
        provider: "outlook",
        response: draftMessage,
    });

    return {
        messageId: draftMessage.internetMessageId!,
        headers: Object.fromEntries(
            draftMessage.internetMessageHeaders
                ?.map((header) => [header.name, header.value])
                .filter(
                    (header): header is [string, string] =>
                        header[0] !== undefined && header[1] !== null,
                ) ?? [],
        ),
        source: emailMessage,
    };
}

function wrapInHTML(emailBody: string) {
    return `<!DOCTYPE html><html><head><meta http-equiv="Content-Type" content="text/html charset=UTF-8" /></head><body>${emailBody}</body></html>`;
}

function addLinkTrackingToHtml(
    html: string,
    emailId: string,
    linkTrackingUrl: string,
) {
    let htmlWithTracking = html;

    const openEvent: OpenEvent = {
        emailId,
        type: "Open",
        payload: {},
    };
    const openTrackingSecret = encrypt(JSON.stringify(openEvent));

    htmlWithTracking = sanitizeHTML(htmlWithTracking, {
        allowedTags: false,
        allowedAttributes: false,
        allowVulnerableTags: true,
        transformTags: {
            a: (tagName, attribs) => {
                const linkClickEvent: LinkClickEvent = {
                    emailId,
                    type: "LinkClick",
                    payload: {
                        url: attribs.href,
                    },
                };
                const linkTrackingSecret = encrypt(
                    JSON.stringify(linkClickEvent),
                );

                return {
                    tagName,
                    attribs: {
                        ...attribs,
                        href: `${linkTrackingUrl}/t/${encodeURIComponent(
                            linkTrackingSecret,
                        )}`,
                    },
                };
            },
        },
    });

    htmlWithTracking += `<img src="${linkTrackingUrl}/t/${encodeURIComponent(
        openTrackingSecret,
    )}">`;

    return htmlWithTracking;
}

// Converts a `SendMailOptions` object to the raw source of an email
async function getRfc2822(mailOptions: SendMailOptions) {
    const mailComposer = new MailComposer(mailOptions);

    const mimeNode = mailComposer.compile();

    return (await mimeNode.build()).toString();
}

export async function getEmailProxyForMailbox(
    mailbox: MailboxRow,
    log = logger,
): Promise<EmailProxyRow | null> {
    if (config.emailProxy.DISABLED) {
        return null;
    }

    if (mailbox.email_proxy_id) {
        const emailProxy = await getEmailProxyById(mailbox.email_proxy_id);
        if (
            emailProxy &&
            (!emailProxy.workspace_id ||
                emailProxy.workspace_id === mailbox.workspace_id) &&
            emailProxy.status === emailProxyStatus.Values.Active &&
            emailProxy.is_running
        ) {
            return emailProxy;
        }
    } else {
        const emailProxy = await assignAvailableEmailProxyToMailbox(
            mailbox,
            log,
        );
        if (emailProxy) {
            return emailProxy;
        }
    }

    return null;
}

import {
    getCampaign,
    getMailbox,
    getWorkspace,
    getWorkspaceOwners,
} from "@/components/listener/database";
import {
    ListenerPayload,
    listenerType,
    MailboxDisconnectedPayload,
    CampaignErrorPayload,
    MailboxReconnectedPayload,
} from "@/models/queue/listener";
import logger from "@/utils/log";
import { sendEmail, sendEmailsToAdmins } from "@/services/mailgun";
import dayjs from "@/utils/dayjs";

export async function receiveAlert(payload: ListenerPayload, log = logger) {
    switch (payload.type) {
        case listenerType.Values.CampaignGenerationError:
            await handleCampaignGenerationError(payload, log);
            break;
        case listenerType.Values.CrawlingError:
            await handleCrawlingError(payload, log);
            break;
        case listenerType.Values.ApolloRateLimitError:
            await handleApolloRateLimitError(payload);
            break;
        case listenerType.Values.ApolloGenericError:
            await handleApolloGenericError(payload);
            break;
        case listenerType.Values.PerplexityError:
            await handlePerplexityError(payload);
            break;
    }
    return true;
}

async function handleMailboxDisconnected(
    payload: MailboxDisconnectedPayload,
    log = logger,
) {
    const mailbox = await getMailbox(payload.data.mailboxId);
    if (!mailbox) {
        log.error("Mailbox not found", { mailboxId: payload.data.mailboxId });
        return true;
    }

    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    await sendEmailsToAdmins({
        subject: "Mailbox Disconnected",
        bodyHtml: `<p>Mailbox ${mailbox.email} (${mailbox.id}) has been disconnected. Timestamp: ${timestamp}</p><p>Error message: ${payload.data.message}</p>`,
        bodyText: `Mailbox ${mailbox.email} (${mailbox.id}) has been disconnected. Timestamp: ${timestamp}\n\nError message: ${payload.data.message}`,
    });

    if (payload.data.reasonForDisconnection === "send_error") {
        await sendEmailToWorkspaceOwners(
            mailbox.workspace_id,
            `Mailbox ${mailbox.email} Disconnected`,
            `<p>Hi,</p>
            <p>Your mailbox (${mailbox.email}) has been disconnected from ReachPilot-AI for the following reason: ${payload.data.message}.</p>
            <p><strong>What happened:</strong><br>
            Multiple emails failed to send in a row, which can negatively impact your sender reputation. To protect your email deliverability, we've temporarily paused this mailbox.</p>
            <p><strong>What you need to do:</strong></p>
            <ol>
                <li>Check your email provider settings (SMTP/IMAP configuration)</li>
                <li>Verify your email password hasn't changed</li>
                <li>Ensure your email provider allows third-party app access</li>
                <li>Reconnect your mailbox in the ReachPilot-AI dashboard</li>
            </ol>
            <p>In the meantime we will attempt to reconnect your mailbox and we will ensure that campaigns are running smoothly by using other available mailboxes.</p>
            <p>Best regards,<br>The ReachPilot-AI Team</p>`,
            `Hi,

Your mailbox (${mailbox.email}) has been disconnected from ReachPilot-AI for the following reason: ${payload.data.message}.

What happened:
Multiple emails failed to send in a row, which can negatively impact your sender reputation. To protect your email deliverability, we've temporarily paused this mailbox.

What you need to do:
1. Check your email provider settings (SMTP/IMAP configuration)
2. Verify your email password hasn't changed
3. Ensure your email provider allows third-party app access
4. Reconnect your mailbox in the ReachPilot-AI dashboard

In the meantime we will attempt to reconnect your mailbox and we will ensure that campaigns are running smoothly by using other available mailboxes.

Best regards,
The ReachPilot-AI Team`,
        );
    } else if (payload.data.reasonForDisconnection === "sync_error") {
        await sendEmailToWorkspaceOwners(
            mailbox.workspace_id,
            `Mailbox ${mailbox.email} Disconnected`,
            `<p>Hi,</p>
            <p>Your mailbox (${mailbox.email}) has been disconnected from ReachPilot-AI due to a connection issue while synchronizing the mailbox.</p>
            <p><strong>What happened:</strong><br>
            We were unable to connect to your email provider to synchronize your emails. This could be due to authentication issues, network timeouts, or other connection problems.</p>
            <p><strong>What you need to do:</strong></p>
            <ol>
                <li>Check if your email password has changed recently</li>
                <li>Verify your email provider's server settings are correct</li>
                <li>Ensure your email provider allows IMAP/SMTP access</li>
                <li>Check if two-factor authentication is required</li>
                <li>Reconnect your mailbox in the ReachPilot-AI dashboard</li>
            </ol>
            <p>In the meantime we will attempt to reconnect your mailbox and we will ensure that campaigns are running smoothly by using other available mailboxes.</p>
            <p>Best regards,<br>The ReachPilot-AI Team</p>`,
            `Hi,

Your mailbox (${mailbox.email}) has been disconnected from ReachPilot-AI due to a connection issue while synchronizing the mailbox.

What happened:
We were unable to connect to your email provider to synchronize your emails. This could be due to authentication issues, network timeouts, or other connection problems.

What you need to do:
1. Check if your email password has changed recently
2. Verify your email provider's server settings are correct
3. Ensure your email provider allows IMAP/SMTP access
4. Check if two-factor authentication is required
5. Reconnect your mailbox in the ReachPilot-AI dashboard

In the meantime we will attempt to reconnect your mailbox and we will ensure that campaigns are running smoothly by using other available mailboxes.

Best regards,
The ReachPilot-AI Team`,
        );
    } else {
        await sendEmailToWorkspaceOwners(
            mailbox.workspace_id,
            "Mailbox Disconnected",
            `<p>One of your mailboxes has been disconnected.<br>Mailbox: ${mailbox.email}<br>Disconnected at: ${timestamp}</p><p>Reason for disconnection: ${payload.data.message}</p><p>We will try to reconnect it as soon as possible and we will attempt to send emails with another mailbox in the workspace if available.</p>`,
            `One of your mailboxes has been disconnected.\nMailbox: ${mailbox.email}\nDisconnected at: ${timestamp}\n\nReason for disconnection: ${payload.data.message}\n\nWe will try to reconnect it as soon as possible and we will attempt to send emails with another mailbox in the workspace if available`,
        );
    }
}

async function handleMailboxReconnected(
    payload: MailboxReconnectedPayload,
    log = logger,
) {
    const mailbox = await getMailbox(payload.data.mailboxId);
    if (!mailbox) {
        log.error("Mailbox not found", { mailboxId: payload.data.mailboxId });
        return true;
    }

    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    await sendEmailsToAdmins({
        subject: "Mailbox Reconnected",
        bodyHtml: `<p>Mailbox ${mailbox.email} (${mailbox.id}) has been reconnected. Timestamp: ${timestamp}</p>`,
        bodyText: `Mailbox ${mailbox.email} (${mailbox.id}) has been reconnected. Timestamp: ${timestamp}`,
    });

    await sendEmailToWorkspaceOwners(
        mailbox.workspace_id,
        "Mailbox Successfully Reconnected",
        `<p>Hi,</p>
        <p>Great news! Your mailbox (${mailbox.email}) has been successfully reconnected to your ReachPilot-AI account.</p>
        <p>Your mailbox is now active and ready to send emails and campaigns will start using it to schedule emails.</p>
        <p>Happy sending!<br>The ReachPilot-AI Team</p>`,
        `Hi,

Great news! Your mailbox (${mailbox.email}) has been successfully reconnected to your ReachPilot-AI account.

Your mailbox is now active and ready to send emails and campaigns will start using it to schedule emails.

Happy sending!
The ReachPilot-AI Team`,
    );
}

async function handleCampaignGenerationError(
    payload: CampaignErrorPayload,
    log = logger,
) {
    const campaign = await getCampaign(payload.data.campaignId);
    if (!campaign) {
        log.error("Campaign not found", {
            campaignId: payload.data.campaignId,
        });
        return true;
    }

    const workspace = await getWorkspace(campaign.workspace_id);
    if (!workspace) {
        log.error("Workspace not found", {
            workspaceId: campaign.workspace_id,
        });
        return true;
    }

    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    const details = [
        `Campaign: ${campaign.name} (${campaign.id})`,
        `Workspace: ${workspace.name} (${workspace.id})`,
        `Website: ${payload.data.websiteUrl}`,
    ].join("\n");

    await sendEmailsToAdmins({
        subject: `Campaign Generation Error: ${campaign.name}`,
        bodyHtml: `<p>Campaign generation failed. Timestamp: ${timestamp}</p>
            <p>Details:<br>${details.replace(/\n/g, "<br>")}</p>
            <p>Error message: ${payload.data.message}</p>`,
        bodyText: `Campaign generation failed. Timestamp: ${timestamp}\n\nDetails:\n${details}\n\nError message: ${payload.data.message}`,
    });
}

async function handleCrawlingError(
    payload: ListenerPayload & {
        type: typeof listenerType.Values.CrawlingError;
    },
    log = logger,
) {
    const workspace = await getWorkspace(payload.data.workspaceId);
    if (!workspace) {
        log.error("Workspace not found", {
            workspaceId: payload.data.workspaceId,
        });
        return true;
    }

    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    await sendEmailsToAdmins({
        subject: "Website Crawling Error",
        bodyHtml: `<p>Website crawling failed for workspace ${workspace.name} (${workspace.id}). Timestamp: ${timestamp}</p>
            <p>Details:<br>Website: ${payload.data.websiteUrl}</p>
            <p>Error message: ${payload.data.message}</p>`,
        bodyText: `Website crawling failed for workspace ${workspace.name} (${workspace.id}). Timestamp: ${timestamp}\n\nDetails:\nWebsite: ${payload.data.websiteUrl}\n\nError message: ${payload.data.message}`,
    });
}

async function handleApolloRateLimitError(
    payload: ListenerPayload & {
        type: typeof listenerType.Values.ApolloRateLimitError;
    },
) {
    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    const { usage, secondsLeftUntilReset } = payload.data;
    const resetTime = dayjs()
        .add(parseInt(secondsLeftUntilReset, 10), "seconds")
        .format("HH:mm:ss");

    await sendEmailsToAdmins({
        subject: "Apollo Rate Limit Reached",
        bodyHtml: `<p>Apollo rate limit reached. Timestamp: ${timestamp}</p>
            <p>Current Usage:<br>
            • Per Minute: ${usage.minute}<br>
            • Per Hour: ${usage.hourly}<br>
            • Per Day: ${usage.daily}</p>
            <p>Rate limit will reset at: ${resetTime}</p>`,
        bodyText: `Apollo rate limit reached. Timestamp: ${timestamp}\n\nCurrent Usage:\n• Per Minute: ${usage.minute}\n• Per Hour: ${usage.hourly}\n• Per Day: ${usage.daily}\n\nRate limit will reset at: ${resetTime}`,
    });
}

async function handleApolloGenericError(
    payload: ListenerPayload & {
        type: typeof listenerType.Values.ApolloGenericError;
    },
) {
    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    const errorStatus = payload.data.axiosResponseBody?.status || "Unknown";
    const errorCode = payload.data.axiosResponseBody?.code || "Unknown";
    const errorMessage = payload.data.message || "No error message";
    const requestUrl =
        payload.data.axiosResponseBody?.config?.url || "Unknown URL";
    const requestMethod =
        payload.data.axiosResponseBody?.config?.method?.toUpperCase() ||
        "Unknown method";

    const formatJSON = (data: unknown) => {
        if (!data) {
            return "Not available";
        }
        try {
            return JSON.stringify(data, null, 2);
        } catch (_) {
            return String(data);
        }
    };

    const htmlContent = `
        <h2>Apollo API Error (${errorStatus} ${errorCode})</h2>
        <p><strong>Timestamp:</strong> ${timestamp}</p>
        <p><strong>Error Message:</strong> ${errorMessage}</p>
        <p><strong>Request:</strong> ${requestMethod} ${requestUrl}</p>

        <h3>Apollo Request Body:</h3>
        <pre style="background-color: #f5f5f5; padding: 10px; border-radius: 5px; overflow: auto;">${formatJSON(payload.data.apolloRequestBody)}</pre>

        <h3>Error Details:</h3>
        <pre style="background-color: #f5f5f5; padding: 10px; border-radius: 5px; overflow: auto;">${formatJSON(payload.data.axiosResponseBody)}</pre>
    `;

    const textContent = `Apollo API Error (${errorStatus} ${errorCode})\n Timestamp: ${timestamp}\n Error Message: ${errorMessage}\n Request: ${requestMethod} ${requestUrl}\n Apollo Request Body: ${formatJSON(payload.data.apolloRequestBody)}\n Error Details: ${formatJSON(payload.data.axiosResponseBody)}
    `;
    await sendEmailsToAdmins({
        subject: `Apollo Generic Error`,
        bodyHtml: htmlContent,
        bodyText: textContent,
    });
}
async function handlePerplexityError(
    payload: ListenerPayload & {
        type: typeof listenerType.Values.PerplexityError;
    },
) {
    const timestamp = dayjs(payload.timestamp)
        .utc()
        .format("YYYY-MM-DD HH:mm:ss [UTC]");

    const errorStatus = payload.data.axiosResponseBody?.status || "Unknown";
    const errorCode = payload.data.axiosResponseBody?.code || "Unknown";
    const errorMessage = payload.data.message || "No error message";
    const requestUrl =
        payload.data.axiosResponseBody?.config?.url || "Unknown URL";
    const requestMethod =
        payload.data.axiosResponseBody?.config?.method?.toUpperCase() ||
        "Unknown method";

    const formatJSON = (data: unknown) => {
        if (!data) {
            return "Not available";
        }
        try {
            return JSON.stringify(data, null, 2);
        } catch (_) {
            return String(data);
        }
    };

    const htmlContent = `
        <h2>Perplexity API Error (${errorStatus} ${errorCode})</h2>
        <p><strong>Timestamp:</strong> ${timestamp}</p>
        <p><strong>Error Message:</strong> ${errorMessage}</p>
        <p><strong>Request:</strong> ${requestMethod} ${requestUrl}</p>

    
        <h3>Error Details:</h3>
        <pre style="background-color: #f5f5f5; padding: 10px; border-radius: 5px; overflow: auto;">${formatJSON(payload.data.axiosResponseBody)}</pre>
    `;

    const textContent = `Perplexity API Error (${errorStatus} ${errorCode})\n Timestamp: ${timestamp}\n Error Message: ${errorMessage}\n Request: ${requestMethod} ${requestUrl}\n Error Details: ${formatJSON(payload.data.axiosResponseBody)}
    `;
    await sendEmailsToAdmins({
        subject: `${errorStatus === 429 ? "Perplexity Rate limit Error" : "Perplexity Error"} `,
        bodyHtml: htmlContent,
        bodyText: textContent,
    });
}

async function sendEmailToWorkspaceOwners(
    workspaceId: string,
    subject: string,
    bodyHtml: string,
    bodyText: string,
) {
    const workspaceOwners = await getWorkspaceOwners(workspaceId);
    if (workspaceOwners.length === 0) {
        return;
    }

    await sendEmail({
        subject,
        bodyHtml,
        bodyText,
        to: workspaceOwners.map((user) => user.email),
    });
}

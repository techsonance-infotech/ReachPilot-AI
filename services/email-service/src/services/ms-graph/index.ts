import { ConfidentialClientApplication } from "@azure/msal-node";
import {
    BatchRequestContent,
    BatchRequestStep,
    BatchResponseContent,
    Client,
} from "@microsoft/microsoft-graph-client";
import config from "@/config";
import { MailboxRow, EmailProxyRow } from "@reachpilot-ai/db";
import log from "@/utils/log";
import { decrypt } from "@/utils/encrypt";
import { AuthError } from "@/utils/routes/AuthError";
import { Message } from "microsoft-graph";
import dayjs from "@/utils/dayjs";
import { DecryptError } from "@/utils/routes/DecryptError";
import { HttpsProxyAgent } from "https-proxy-agent";

// Client for generic & public Graph API functions (e.g. fetching access token)
export const azureClient = new ConfidentialClientApplication({
    auth: {
        clientId: config.azure.CLIENT_ID,
        authority: `https://login.microsoftonline.com/${config.azure.TENANT_ID}`,
        clientSecret: config.azure.CLIENT_SECRET,
    },
});

// Client for user-specific resources (e.g. reading emails)
export const getMsGraphClientForMailbox = async (
    mailbox: MailboxRow,
    proxy?: EmailProxyRow | null,
) => {
    if (!mailbox.refresh_token) {
        log.error("Mailbox has no refresh token", { mailbox });

        throw new AuthError("Mailbox has no refresh token");
    }

    try {
        const accessToken = await azureClient.acquireTokenByRefreshToken({
            refreshToken: decrypt(mailbox.refresh_token),
            scopes: ["https://graph.microsoft.com/.default"],
        });

        const proxyUrl =
            proxy && proxy.ip_address
                ? `http://${config.emailProxy.HTTP_USERNAME}:${config.emailProxy.HTTP_PASSWORD}@${proxy.ip_address}:${config.emailProxy.HTTP_PORT}`
                : undefined;

        const client = Client.init({
            authProvider: (done) => {
                done(null, accessToken?.accessToken ?? null);
            },
            ...(proxyUrl && {
                fetchOptions: {
                    agent: new HttpsProxyAgent(proxyUrl),
                },
            }),
        });

        return client;
    } catch (error) {
        if (error instanceof DecryptError) {
            throw new AuthError(
                "Invalid Outlook password",
                "Failed to decrypt Outlook password",
            );
        }

        // @ts-expect-error error is unknown and we don't know the type
        if ("errorCode" in error && error.errorCode !== "invalid_grant") {
            log.error("Failed to create Microsoft Graph API client", {
                error,
                mailboxId: mailbox.id,
            });
        } else {
            log.warn("Failed to create Microsoft Graph API client", {
                error,
                mailboxId: mailbox.id,
            });
        }

        throw new AuthError("Failed to authenticate Outlook mailbox");
    }
};

export async function getEmailsMetadata(
    msGraphClient: Client,
    timeAfter = dayjs(),
) {
    const filter = `createdDateTime gt ${timeAfter.toISOString()}`;

    const expand =
        "singleValueExtendedProperties($filter=id eq 'Integer 0x0E08')";

    const messages: {
        value: (Pick<Message, "id" | "internetMessageId"> & {
            singleValueExtendedProperties?: { id: string; value: string }[];
        })[];
    } = await msGraphClient
        .api("/me/mailFolders/Inbox/messages")
        .filter(filter)
        .orderby("createdDateTime desc")
        .top(500)
        .select("id,internetMessageId")
        .expand(expand)
        .get();

    return messages;
}

export async function batchRequest(
    msGraphClient: Client,
    requests: BatchRequestStep[],
) {
    const batchRequestContent = new BatchRequestContent(requests);
    const content = await batchRequestContent.getContent();
    const batchResponse = new BatchResponseContent(
        await msGraphClient.api("/$batch").post(content),
    );

    return Array.from(batchResponse.getResponses().entries());
}

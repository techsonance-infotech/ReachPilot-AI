import { auth, gmail } from "@googleapis/gmail";
import { batchFetchImplementation } from "@jrmdayn/googleapis-batcher";
import config from "@/config";
import { MailboxRow, EmailProxyRow } from "@reachpilot-ai/db";
import { decrypt } from "@/utils/encrypt";
import log from "@/utils/log";
import { AuthError } from "@/utils/routes/AuthError";
import { DecryptError } from "@/utils/routes/DecryptError";
import { GaxiosError } from "gaxios";

export const getGmailClientForMailbox = async (
    mailbox: MailboxRow,
    proxy?: EmailProxyRow | null,
) => {
    if (!mailbox.access_token || !mailbox.refresh_token) {
        log.error("Mailbox has no access token or refresh token", {
            mailboxId: mailbox.id,
        });

        throw new AuthError("Mailbox has no access token or refresh token");
    }

    try {
        const oAuthClient = new auth.OAuth2({
            clientId: config.google.CLIENT_ID,
            clientSecret: config.google.CLIENT_SECRET,
            credentials: {
                access_token: decrypt(mailbox.access_token),
                refresh_token: decrypt(mailbox.refresh_token),
            },
        });

        const { credentials } = await oAuthClient.refreshAccessToken();

        oAuthClient.setCredentials(credentials);

        const fetchImplementation = batchFetchImplementation();

        const gmailClient = gmail({
            version: "v1",
            auth: oAuthClient,
            fetchImplementation,
            proxy:
                proxy && proxy.ip_address
                    ? `http://${config.emailProxy.HTTP_USERNAME}:${config.emailProxy.HTTP_PASSWORD}@${proxy.ip_address}:${config.emailProxy.HTTP_PORT}`
                    : undefined,
        });

        return gmailClient;
    } catch (error) {
        if (error instanceof DecryptError) {
            throw new AuthError(
                "Invalid Gmail password",
                "Failed to decrypt Gmail password",
            );
        }

        // Log as error if a critical error occurs
        // For auth errors, mark as warning
        if (
            error instanceof GaxiosError &&
            "errorMessage" in error &&
            error.errorMessage !== "invalid_grant"
        ) {
            log.error("Failed to create Gmail API client", {
                error,
                mailboxId: mailbox.id,
            });
        } else {
            log.warn("Failed to create Gmail API client", {
                error,
                mailboxId: mailbox.id,
            });
        }

        throw new AuthError("Failed to authenticate");
    }
};

import pg from "@/server/services/db";
import log from "@/server/utils/log";
import { EmailProxyInsert, EmailProxyRow } from "@reachpilot-ai/db";

export async function getEmailProxiesForWorkspace(
    workspaceId: string,
): Promise<EmailProxyRow[]> {
    try {
        return pg<EmailProxyRow>("email_proxies").where({
            workspace_id: workspaceId,
        });
    } catch (error) {
        log.error("Error getting email proxies for workspace", {
            error,
            workspaceId,
        });

        throw error;
    }
}

export async function getEmailProxy(
    id: string,
    workspaceId: string,
): Promise<EmailProxyRow | undefined> {
    try {
        return pg<EmailProxyRow>("email_proxies")
            .where({ id, workspace_id: workspaceId })
            .first();
    } catch (error) {
        log.error("Error getting email proxy", {
            error,
            id,
            workspaceId,
        });

        throw error;
    }
}

export async function insertEmailProxy(
    emailProxy: EmailProxyInsert,
): Promise<EmailProxyRow> {
    try {
        const [createdEmailProxy] = await pg<EmailProxyRow>("email_proxies")
            .insert(emailProxy)
            .returning("*");

        return createdEmailProxy;
    } catch (error) {
        log.error("Error creating email proxy", {
            error,
            emailProxy,
        });

        throw error;
    }
}

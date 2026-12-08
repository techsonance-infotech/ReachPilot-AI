import pg from "@/services/db";
import log from "@/utils/log";
import { EmailProxyRow, EmailProxyUpdate, WithId } from "@reachpilot-ai/db";

export async function getEmailProxyById(
    id: string,
): Promise<EmailProxyRow | null> {
    try {
        return pg("email_proxies").where({ id }).first();
    } catch (error) {
        log.error("Error fetching email proxy by id", {
            error,
            id,
        });

        throw error;
    }
}

export async function updateEmailProxy(emailProxy: WithId<EmailProxyUpdate>) {
    try {
        return pg<EmailProxyRow>("email_proxies")
            .where({ id: emailProxy.id })
            .update(emailProxy)
            .returning("*");
    } catch (error) {
        log.error("Error updating email proxy", {
            error,
            emailProxy,
        });

        throw error;
    }
}

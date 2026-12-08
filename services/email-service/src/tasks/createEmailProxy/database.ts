import pg from "@/services/db";
import log from "@/utils/log";
import {
    EmailProxyRow,
    emailProxyStatus,
    EmailProxyUpdate,
    WithId,
} from "@reachpilot-ai/db";

export async function getAllPendingEmailProxies() {
    try {
        return pg<EmailProxyRow>("email_proxies")
            .whereIn("status", [
                emailProxyStatus.Values.Pending,
                emailProxyStatus.Values.Creating,
            ])
            .orderBy("created_at", "asc");
    } catch (error) {
        log.error("Error fetching pending email proxies", {
            error,
        });

        throw error;
    }
}

export async function getAllInactiveEmailProxies() {
    try {
        return pg<EmailProxyRow>("email_proxies as ep")
            .leftJoin("mailboxes as m", "ep.id", "m.email_proxy_id")
            .whereNull("m.email_proxy_id")
            .andWhere("ep.status", emailProxyStatus.Values.Active)
            .whereNotNull("ep.ec2_instance_id")
            .where("ep.is_running", true)
            .select("ep.*");
    } catch (error) {
        log.error("Error fetching inactive email proxies", {
            error,
        });

        throw error;
    }
}

export async function getAllPausedEmailProxies() {
    try {
        return pg<EmailProxyRow>("email_proxies as ep")
            .innerJoin("mailboxes as m", "ep.id", "m.email_proxy_id")
            .where("ep.status", emailProxyStatus.Values.Active)
            .where("ep.is_running", false)
            .whereNotNull("ep.ec2_instance_id")
            .select("ep.*")
            .distinct();
    } catch (error) {
        log.error("Error fetching paused email proxies", {
            error,
        });

        throw error;
    }
}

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

export async function findAvailableSharedProxy(): Promise<EmailProxyRow> {
    const result = await pg<EmailProxyRow>("email_proxies")
        .whereNull("workspace_id")
        .whereIn("status", [
            emailProxyStatus.Values.Active,
            emailProxyStatus.Values.Pending,
            emailProxyStatus.Values.Creating,
        ])
        .first();

    if (!result) {
        throw new Error("No shared email proxy found");
    }

    return result;
}

export async function getEmailProxiesWithHighBounceRate(
    minSentEmails: number = 50,
    bounceRateThreshold: number = 0.02,
): Promise<Pick<EmailProxyRow, "id">[]> {
    try {
        const result = await pg.raw(
            `
            WITH email_stats_by_proxy AS (
                SELECT 
                    m.email_proxy_id,
                    COUNT(CASE WHEN e.status = 'Sent' THEN 1 END) as sent_count,
                    COUNT(CASE WHEN e.status = 'Bounced' THEN 1 END) as bounced_count
                FROM emails e
                INNER JOIN mailboxes m ON e.mailbox_id = m.id
                INNER JOIN email_proxies ep ON m.email_proxy_id = ep.id
                WHERE e.status IN ('Sent', 'Bounced')
                    AND e.created_at >= COALESCE(ep.last_rotated_at, ep.created_at)
                    AND e.created_at <= NOW()
                    AND ep.status = 'Active'
                    AND ep.workspace_id IS NOT NULL
                GROUP BY m.email_proxy_id
                HAVING COUNT(CASE WHEN e.status = 'Sent' THEN 1 END) >= ?
            )
            SELECT email_proxy_id as id
            FROM email_stats_by_proxy
            WHERE (bounced_count::float / sent_count::float) > ?
            ORDER BY (bounced_count::float / sent_count::float) DESC
        `,
            [minSentEmails, bounceRateThreshold],
        );

        return result.rows;
    } catch (error) {
        log.error("Error fetching email proxies with high bounce rate", {
            error,
            minSentEmails,
            bounceRateThreshold,
        });

        throw error;
    }
}

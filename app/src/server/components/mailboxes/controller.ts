import {
    MailboxStatsBody,
    MailboxStatsResponse,
} from "@/common/models/api/mailboxes/stats";
import { emailStatus } from "@reachpilot-ai/db";
import { WorkspaceRow } from "@reachpilot-ai/db";
import log from "@/server/utils/log";
import { ApiError } from "@/common/models/api/ApiError";
import { getEmailProxy } from "@/server/components/email-proxies/database";
import pg from "@/server/services/db";
import { EmailProxyRow } from "@reachpilot-ai/db";
import { updateMailbox } from "@/server/components/mailboxes/database";

export async function getMailboxStats(
    workspace: WorkspaceRow,
    options: MailboxStatsBody,
) {
    try {
        const data = await pg("mailboxes as m")
            .leftJoin("emails as e", "e.mailbox_id", "m.id")
            .where("m.workspace_id", workspace.id)
            .whereNull("m.deleted_at")
            .groupBy("m.id")
            .orderBy("m.id", "asc")
            .select(
                "m.*",
                pg.raw(
                    `
      COUNT(e.id) FILTER (
        WHERE e.status = ?
          AND e.sent_at >= ?
          AND e.sent_at <= ?
      ) AS email_count
      `,
                    [
                        emailStatus.Values.Sent,
                        options.start_time!,
                        options.end_time!,
                    ],
                ),
            );

        return data.reduce(
            (acc, mailbox) => {
                return {
                    ...acc,
                    [mailbox.id]: {
                        emails_sent: mailbox.emails[0].count,
                    },
                };
            },
            {} as MailboxStatsResponse["data"],
        );
    } catch (error) {
        log.error(`Error getting mailbox stats`, {
            error,
            workspaceId: workspace.id,
        });
        throw new ApiError({
            status: 500,
            message: "Error getting mailbox stats",
        });
    }
}

export async function getEmailProxiesForWorkspace(
    workspaceId: string,
): Promise<EmailProxyRow[]> {
    return pg<EmailProxyRow>("email_proxies").where({
        workspace_id: workspaceId,
    });
}

export async function updateMailboxEmailProxyId(
    mailboxId: string,
    emailProxyId: string | null,
    workspaceId: string,
) {
    if (emailProxyId) {
        const proxy = await getEmailProxy(emailProxyId, workspaceId);
        if (!proxy) {
            throw new ApiError({
                status: 404,
                message: "Dedicated IP not found",
            });
        }
    }

    const updatedMailbox = await updateMailbox({
        id: mailboxId,
        workspace_id: workspaceId,
        email_proxy_id: emailProxyId,
    });

    return updatedMailbox;
}

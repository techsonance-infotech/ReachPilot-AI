import log from "@/utils/log";
import { EmailRow, emailStatus, MailboxUpdate, WithId } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import pg from "@/services/db";

export async function updateMailbox(mailbox: WithId<MailboxUpdate>) {
    try {
        await pg("mailboxes")
            .where("id", mailbox.id)
            .update({
                ...mailbox,
                updated_at: dayjs().toISOString(),
            });
    } catch (error) {
        log.error("Failed to update mailbox", {
            error,
            mailbox,
        });
        throw error;
    }
}

export async function getRecentEmailErrors(mailboxId: string) {
    const twoDaysAgo = dayjs().subtract(2, "day").toISOString();

    return pg<
        Pick<
            EmailRow,
            | "id"
            | "error"
            | "subject"
            | "to_email"
            | "from_email"
            | "created_at"
            | "sent_at"
            | "send_at"
            | "date"
            | "mailbox_id"
            | "status"
        >
    >("emails")
        .where({
            mailbox_id: mailboxId,
            status: emailStatus.Values.Failed,
        })
        .where("send_at", ">=", twoDaysAgo)
        .select([
            "id",
            "error",
            "subject",
            "to_email",
            "from_email",
            "created_at",
            "sent_at",
            "send_at",
            "date",
        ]);
}

export async function hasThreeConsecutiveFailedEmailsPriorToDisconnection(
    mailboxId: string,
    lastDisconnectedAt: string | null,
) {
    const whereClause = lastDisconnectedAt
        ? "AND send_at > ?"
        : "AND send_at > NOW() - INTERVAL '3 days'";

    const params = lastDisconnectedAt
        ? [mailboxId, lastDisconnectedAt, emailStatus.Values.Failed]
        : [mailboxId, emailStatus.Values.Failed];

    const result = await pg.raw(
        `
        WITH consecutive_fails AS (
            SELECT 
                status,
                send_at,
                ROW_NUMBER() OVER (ORDER BY send_at DESC) - 
                ROW_NUMBER() OVER (PARTITION BY status ORDER BY send_at DESC) as grp
            FROM emails 
            WHERE mailbox_id = ? 
                ${whereClause}
                AND send_at IS NOT NULL
            ORDER BY send_at DESC
        ),
        fail_groups AS (
            SELECT 
                grp,
                COUNT(*) as consecutive_count
            FROM consecutive_fails 
            WHERE status = ?
            GROUP BY grp
            HAVING COUNT(*) >= 3
        )
        SELECT EXISTS(SELECT 1 FROM fail_groups) as has_three_consecutive
    `,
        params,
    );

    return result.rows[0]?.has_three_consecutive || false;
}

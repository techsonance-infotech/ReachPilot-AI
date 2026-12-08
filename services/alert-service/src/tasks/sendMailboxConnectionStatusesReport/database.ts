import pg from "@/services/db";
import { mailboxStatus } from "@reachpilot-ai/db";

export async function getMailboxStatusCounts() {
    const connectedRow = await pg("mailboxes")
        .where("status", mailboxStatus.Values.Connected)
        .where("deleted_at", null)
        .count<{ count: string }>("* as count")
        .first();

    const disconnectedRow = await pg("mailboxes")
        .where("status", mailboxStatus.Values.Disconnected)
        .where("deleted_at", null)
        .count<{ count: string }>("* as count")
        .first();

    return {
        connected: parseInt(connectedRow?.count ?? "0"),
        disconnected: parseInt(disconnectedRow?.count ?? "0"),
    };
}

export async function getDisconnectedMailboxes() {
    return pg("mailboxes")
        .where("status", mailboxStatus.Values.Disconnected)
        .where("deleted_at", null)
        .select(["email", "updated_at"]) as Promise<
        { email: string; updated_at: string }[]
    >;
}

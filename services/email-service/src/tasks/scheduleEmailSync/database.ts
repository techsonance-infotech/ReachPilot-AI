import pg from "@/services/db";
import {
    MAILBOX_ERROR_RETRIES,
    MAILBOX_MAX_RETRIES,
} from "@/tasks/syncEmails/controller";
import log from "@/utils/log";
import { MailboxRow, mailboxStatus } from "@reachpilot-ai/db";

export async function getAllConnectedMailboxes() {
    try {
        const mailboxes = await pg
            .from("mailboxes")
            .select("*")
            .where((builder) => {
                builder
                    .where("status", mailboxStatus.Values.Connected)
                    .andWhere(
                        "consecutive_error_count",
                        "<",
                        MAILBOX_ERROR_RETRIES,
                    )
                    .orWhere((eb) => {
                        eb.where(
                            "status",
                            mailboxStatus.Values.Disconnected,
                        ).andWhere(
                            "consecutive_error_count",
                            "<",
                            MAILBOX_MAX_RETRIES,
                        );
                    });
            })
            .where("deleted_at", null);

        return mailboxes as MailboxRow[];
    } catch (error) {
        log.error("Failed to fetch mailboxes", { error });

        throw error;
    }
}

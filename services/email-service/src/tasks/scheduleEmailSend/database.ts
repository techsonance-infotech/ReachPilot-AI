import config from "@/config";
import pg from "@/services/db";
import log from "@/utils/log";
import { campaignStatus, emailStatus, mailboxStatus } from "@reachpilot-ai/db";
import dayjs from "dayjs";

export async function getAllMailboxesWithEmailsToSend(
    fetchBefore = dayjs(),
): Promise<{ id: string }[]> {
    try {
        const data = await pg("mailboxes as m")
            .distinct("m.id as id")
            .innerJoin("emails as e", "m.id", "e.mailbox_id")
            .innerJoin("campaigns as c", "e.campaign_id", "c.id")
            .innerJoin("contacts as cont", "e.contact_id", "cont.id")
            .where("m.status", mailboxStatus.Values.Connected)
            .whereNull("m.deleted_at")
            .where("e.status", emailStatus.Values.Scheduled)
            .where("e.send_at", "<=", fetchBefore.toISOString())
            .whereNot("e.from_email", config.mailgun.CONTACT_EMAIL)
            .whereRaw("NOT (e.to_email @> ARRAY[?])", [
                "email_not_unlocked@domain.com",
            ])
            .whereIn("c.status", [
                campaignStatus.Values.Running,
                campaignStatus.Values["Waiting for mailboxes"],
                campaignStatus.Values.Draft,
            ])
            .whereNull("cont.do_not_send_reason");

        return data;
    } catch (error) {
        log.error("Failed to fetch mailboxes", { error });
        throw error;
    }
}

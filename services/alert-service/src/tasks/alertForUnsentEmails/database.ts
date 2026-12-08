import pg from "@/services/db";
import { emailStatus, mailboxStatus, campaignStatus } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";

export async function hasUnsentScheduledEmails(minutesAgo: number = 25) {
    const cutoffTime = dayjs().subtract(minutesAgo, "minutes").toISOString();

    const [result] = await pg("emails as e")
        .select("e.campaign_id")
        .innerJoin("mailboxes as m", "e.mailbox_id", "m.id")
        .innerJoin("campaigns as c", "e.campaign_id", "c.id")
        .where("e.status", emailStatus.Values.Scheduled)
        .where("e.send_at", "<=", cutoffTime)
        .where("m.status", mailboxStatus.Values.Connected)
        .whereNull("m.deleted_at")
        .where("c.status", campaignStatus.Values.Running)
        .limit(1);

    return result?.campaign_id ?? null;
}

export async function wasUnsentEmailsAlertSentRecently(
    campaignId: string,
    hoursAgo: number = 1,
) {
    const cutoff = dayjs().subtract(hoursAgo, "hours").toISOString();

    const [result] = await pg("campaign_alert_notifications")
        .where("campaign_id", campaignId)
        .where("alert_type", "UNSENT_SCHEDULED_EMAILS")
        .where("sent_at", ">=", cutoff)
        .limit(1)
        .select("id");

    return !!result;
}

export async function recordUnsentEmailsAlertSent(campaignId: string) {
    await pg("campaign_alert_notifications").insert({
        campaign_id: campaignId,
        alert_type: "UNSENT_SCHEDULED_EMAILS",
        sent_at: dayjs().toISOString(),
    });
}

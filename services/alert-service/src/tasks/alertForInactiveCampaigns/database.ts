import pg from "@/services/db";
import { campaignStatus, campaignType } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";

export async function getRunningCampaigns() {
    const campaigns = await pg("campaigns")
        .where("status", campaignStatus.Values.Running)
        .whereIn("type", [
            campaignType.Values["One click"],
            campaignType.Values["Existing leads"],
            campaignType.Values["Demo"],
            campaignType.Values["Event"],
            campaignType.Values["ABM"],
            campaignType.Values["Product"],
        ])
        .whereRaw("? = ANY(sending_schedule)", [
            dayjs().tz("America/Los_Angeles").format("ddd"),
        ]);

    return campaigns;
}

export async function getPlanningCampaigns() {
    const campaigns = await pg("campaigns")
        .where("status", campaignStatus.Values.Planning)
        .where("started_at", "<=", dayjs().subtract(1, "day").toISOString())
        .whereRaw("? = ANY(sending_schedule)", [
            dayjs().tz("America/Los_Angeles").format("ddd"),
        ]);

    return campaigns;
}

export async function getLastEmailSentDate(campaignId: string) {
    const [result] = await pg("emails")
        .where("campaign_id", campaignId)
        .where("status", "Sent")
        .orderBy("sent_at", "desc")
        .limit(1)
        .select("sent_at");

    return result?.sent_at ? dayjs(result.sent_at) : null;
}

/**
 * Check if an alert notification was sent for a campaign within the last 24 hours
 */
export async function wasAlertSentRecently(
    campaignId: string,
    alertType: string,
    hoursAgo: number = 24,
) {
    const cutoff = dayjs().subtract(hoursAgo, "hours").toISOString();

    const [result] = await pg("campaign_alert_notifications")
        .where("campaign_id", campaignId)
        .where("alert_type", alertType)
        .where("sent_at", ">=", cutoff)
        .limit(1)
        .select("id");

    return !!result;
}

/**
 * Record that an alert notification was sent for a campaign
 */
export async function recordAlertSent(campaignId: string, alertType: string) {
    await pg("campaign_alert_notifications").insert({
        campaign_id: campaignId,
        alert_type: alertType,
        sent_at: dayjs().toISOString(),
    });
}

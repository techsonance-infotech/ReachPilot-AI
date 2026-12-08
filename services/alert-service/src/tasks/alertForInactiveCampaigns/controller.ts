import {
    getRunningCampaigns,
    getLastEmailSentDate,
    getPlanningCampaigns,
    wasAlertSentRecently,
    recordAlertSent,
} from "./database";
import { sendEmailsToAdmins } from "@/services/mailgun";
import dayjs from "@/utils/dayjs";
import { Weekday } from "@reachpilot-ai/db";

export async function alertForInactiveCampaigns() {
    // Check for campaigns stuck in planning
    const planningCampaigns = await getPlanningCampaigns();
    for (const campaign of planningCampaigns) {
        const alertType = "CAMPAIGN_STUCK_IN_PLANNING";

        // Check if we've already sent this alert recently
        const recentlySent = await wasAlertSentRecently(campaign.id, alertType);
        if (recentlySent) {
            continue; // Skip this campaign as alert was already sent recently
        }

        const emailBody = `
A campaign has been in planning status for more than 24 hours.
Campaign: ${campaign.name} (${campaign.id})
Workspace ID: ${campaign.workspace_id}
Started At: ${dayjs(campaign.started_at).format("YYYY-MM-DD HH:mm:ss [UTC]")}
Days in planning: ${dayjs().diff(dayjs(campaign.started_at), "days")}
`;
        await sendEmailsToAdmins({
            subject: `Campaign Stuck in Planning - ${campaign.name}`,
            bodyText: emailBody,
            bodyHtml: emailBody.replace(/\n/g, "<br>"),
        });

        // Record that we sent this alert
        await recordAlertSent(campaign.id, alertType);
    }

    // Check running campaigns
    const runningCampaigns = await getRunningCampaigns();
    for (const campaign of runningCampaigns) {
        const today = dayjs();
        const todayWeekday = today.format("ddd") as Weekday;
        const campaignStart = dayjs(campaign.started_at);
        const lastEmailDate = await getLastEmailSentDate(campaign.id);

        // Find the first sending day after campaign start
        let firstSendingDay = campaignStart.clone();
        while (
            !campaign.sending_schedule.includes(
                firstSendingDay.format("ddd") as Weekday,
            )
        ) {
            firstSendingDay = firstSendingDay.add(1, "day");
        }

        // Case 1: Campaign started but no emails sent after a day
        if (!lastEmailDate && today.diff(firstSendingDay, "days") >= 1) {
            const alertType = "CAMPAIGN_NO_EMAILS_SENT";

            // Check if we've already sent this alert recently
            const recentlySent = await wasAlertSentRecently(
                campaign.id,
                alertType,
            );
            if (!recentlySent) {
                const emailBody = `
A campaign has been started recently but no emails have been sent yet.
Campaign: ${campaign.name} (${campaign.id})
Workspace ID: ${campaign.workspace_id}
Started At: ${dayjs(campaign.started_at).format("YYYY-MM-DD HH:mm:ss [UTC]")}
First email was supposed to go out at: ${firstSendingDay.format("YYYY-MM-DD HH:mm:ss [UTC]")}
Days since campaign start: ${today.diff(campaignStart, "days")}
`;
                await sendEmailsToAdmins({
                    subject: `Campaign Started But No Emails Sent - ${campaign.name}`,
                    bodyText: emailBody,
                    bodyHtml: emailBody.replace(/\n/g, "<br>"),
                });

                // Record that we sent this alert
                await recordAlertSent(campaign.id, alertType);
            }
        }

        // Case 2: A running campaign hasn't had an email sent in 2+ days
        const noEmailSentIn2Days =
            campaign.sending_schedule.includes(todayWeekday) &&
            lastEmailDate &&
            today.diff(lastEmailDate, "days") >= 2;

        if (noEmailSentIn2Days) {
            const alertType = "CAMPAIGN_STOPPED_SENDING_EMAILS";

            // Check if we've already sent this alert recently
            const recentlySent = await wasAlertSentRecently(
                campaign.id,
                alertType,
            );
            if (!recentlySent) {
                const emailBody = `
A campaign hasn't had an email sent in 2+ days.
Campaign: ${campaign.name} (${campaign.id})
Workspace ID: ${campaign.workspace_id}
Started At: ${dayjs(campaign.started_at).format("YYYY-MM-DD HH:mm:ss [UTC]")}
Last Email Sent: ${lastEmailDate.format("YYYY-MM-DD HH:mm:ss [UTC]")}
Days Since Last Email: ${today.diff(lastEmailDate, "days")}
Campaign has been running for: ${today.diff(campaignStart, "days")} days
`;
                await sendEmailsToAdmins({
                    subject: `Campaign Stopped Sending Emails - ${campaign.name}`,
                    bodyText: emailBody,
                    bodyHtml: emailBody.replace(/\n/g, "<br>"),
                });

                // Record that we sent this alert
                await recordAlertSent(campaign.id, alertType);
            }
        }
    }
}

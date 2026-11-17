import {
    hasUnsentScheduledEmails,
    wasUnsentEmailsAlertSentRecently,
    recordUnsentEmailsAlertSent,
} from "./database";
import { sendEmailsToAdmins } from "@/services/mailgun";

export async function alertForUnsentEmails() {
    const campaignId = await hasUnsentScheduledEmails(15);

    if (!campaignId) {
        return;
    }

    const recentlySent = await wasUnsentEmailsAlertSentRecently(campaignId);
    if (recentlySent) {
        return;
    }

    const emailBody =
        "There are scheduled emails that should've been sent but haven't been sent.";

    await sendEmailsToAdmins({
        subject: "Alert: Unsent Scheduled Emails",
        bodyText: emailBody,
        bodyHtml: emailBody,
    });

    await recordUnsentEmailsAlertSent(campaignId);
}

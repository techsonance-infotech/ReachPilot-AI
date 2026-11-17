import { sendEmailsToAdmins } from "@/services/mailgun";
import { task } from "@/utils/tasks";

export const dailyPingTask = task({}, async function () {
    await sendEmailsToAdmins({
        subject: "Alert service is functional",
        bodyHtml: "<p>Alert service is functional</p>",
        bodyText: "Alert service is functional",
    });
});

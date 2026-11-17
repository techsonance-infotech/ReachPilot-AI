import {
    getDisconnectedMailboxes,
    getMailboxStatusCounts,
} from "@/tasks/sendMailboxConnectionStatusesReport/database";
import { sendEmailsToAdmins } from "@/services/mailgun";
import dayjs from "@/utils/dayjs";

export async function sendMailboxConnectionStatusesReport() {
    const { connected, disconnected } = await getMailboxStatusCounts();
    const subject = `Mailbox connection statuses: ${connected} Connected, ${disconnected} Disconnected`;

    const disconnectedMailboxes = await getDisconnectedMailboxes();

    let bodyText = `Connected: ${connected}\nDisconnected: ${disconnected}`;

    if (disconnectedMailboxes.length > 0) {
        bodyText += `\n\nDisconnected mailboxes:`;
        bodyText += `\n${disconnectedMailboxes
            .map(
                (m) =>
                    `${m.email} - ${dayjs(m.updated_at).utc().format("YYYY-MM-DD HH:mm:ss [UTC]")}`,
            )
            .join("\n")}`;
    } else {
        bodyText += `\n\nDisconnected mailboxes: none`;
    }

    await sendEmailsToAdmins({
        subject,
        bodyText,
        bodyHtml: bodyText.replace(/\n/g, "<br>"),
    });
}

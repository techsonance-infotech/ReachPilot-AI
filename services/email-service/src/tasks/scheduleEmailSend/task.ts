import { scheduleSendEmailJobsForMailboxes } from "@/tasks/scheduleEmailSend/controller";
import { getAllMailboxesWithEmailsToSend } from "@/tasks/scheduleEmailSend/database";
import { task } from "@/utils/tasks";

export const scheduleEmailSendTask = task({}, async function () {
    const mailboxes = await getAllMailboxesWithEmailsToSend();

    await scheduleSendEmailJobsForMailboxes(mailboxes);
});

import { scheduleSyncEmailJobsForMailboxes } from "@/tasks/scheduleEmailSync/controller";
import { getAllConnectedMailboxes } from "@/tasks/scheduleEmailSync/database";
import { task } from "@/utils/tasks";

export const scheduleEmailSyncTask = task({}, async function () {
    const mailboxes = await getAllConnectedMailboxes();

    await scheduleSyncEmailJobsForMailboxes(mailboxes);
});

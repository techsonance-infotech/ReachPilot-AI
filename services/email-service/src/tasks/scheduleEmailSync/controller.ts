import { createWorkerUtils } from "@/services/graphile";
import { GraphileTasks } from "@/services/graphile/tasks";
import { MailboxRow } from "@reachpilot-ai/db";

export async function scheduleSyncEmailJobsForMailboxes(
    mailboxes: MailboxRow[],
) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        mailboxes.map((mailbox) =>
            workerUtils.addJob(
                GraphileTasks.SyncEmails,
                {
                    mailboxId: mailbox.id,
                },
                {
                    jobKey: `${GraphileTasks.SyncEmails}-${mailbox.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}

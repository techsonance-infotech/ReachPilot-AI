import { createWorkerUtils } from "@/services/graphile";
import { GraphileTasks } from "@/services/graphile/tasks";
import { MailboxRow } from "@reachpilot-ai/db";

export async function scheduleSendEmailJobsForMailboxes(
    mailboxes: Pick<MailboxRow, "id">[],
) {
    const workerUtils = await createWorkerUtils();

    return Promise.all(
        mailboxes.map((mailbox) =>
            workerUtils.addJob(
                GraphileTasks.SendEmails,
                {
                    mailboxId: mailbox.id,
                },
                {
                    jobKey: `${GraphileTasks.SendEmails}-${mailbox.id}`,
                    jobKeyMode: "unsafe_dedupe",
                },
            ),
        ),
    );
}

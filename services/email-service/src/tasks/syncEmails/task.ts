import { getMailbox } from "@/tasks/sendEmails/database";
import { syncEmailsForMailbox } from "@/tasks/syncEmails/controller";
import { task } from "@/utils/tasks";
import { z } from "zod";

const syncEmailsTaskPayload = z.object({
    mailboxId: z.string(),
});

export const syncEmailsTask = task(
    { body: syncEmailsTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            mailboxId: payload.mailboxId,
        });

        const mailbox = await getMailbox(payload.mailboxId);

        if (!mailbox) {
            log.warn("Mailbox not found");
            return;
        }

        await syncEmailsForMailbox(mailbox, log);
    },
);

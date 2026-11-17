import { sendEmailsForMailbox } from "@/tasks/sendEmails/controller";
import { getMailbox } from "@/tasks/sendEmails/database";
import { task } from "@/utils/tasks";
import { z } from "zod";

const sendEmailsTaskPayload = z.object({
    mailboxId: z.string(),
});

export const sendEmailsTask = task(
    { body: sendEmailsTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            mailboxId: payload.mailboxId,
        });

        const mailbox = await getMailbox(payload.mailboxId);

        if (!mailbox) {
            log.warn("Mailbox not found");
            return;
        }

        await sendEmailsForMailbox(mailbox, log);
    },
);

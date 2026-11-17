import { rotateMailboxesForEmails } from "@/tasks/rotateMailboxEmails/controller";
import { task } from "@/utils/tasks";
import { z } from "zod";

const rotateMailboxEmailsPayload = z.object({
    mailboxId: z.string(),
});

export const rotateMailboxEmailsTask = task(
    {
        body: rotateMailboxEmailsPayload,
    },
    async function (payload, { logger }) {
        await rotateMailboxesForEmails(payload.mailboxId, logger);
    },
);

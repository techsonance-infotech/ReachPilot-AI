import { route } from "@/server/utils/routes";
import { z } from "zod";
import { connectMailboxBody } from "@/common/models/api/mailboxes/connect";
import { connectMailbox, verifyImap, verifySmtp } from "./controller";

const searchParamsSchema = z.object({ mailboxId: z.string().optional() });

export const POST = route<typeof connectMailboxBody>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: connectMailboxBody,
        searchParams: searchParamsSchema,
    },
    async ({ workspace, body, searchParams }) => {
        const { mailboxId } = searchParams as { mailboxId?: string };

        const result = await connectMailbox(workspace, body, mailboxId ?? null);

        return result;
    },
);

export const smtp = {
    POST: route<typeof connectMailboxBody>(
        {
            body: connectMailboxBody,
        },
        async ({ body }) => {
            return verifySmtp(body);
        },
    ),
};

export const imap = {
    POST: route<typeof connectMailboxBody>(
        {
            body: connectMailboxBody,
        },
        async ({ body }) => {
            return verifyImap(body);
        },
    ),
};

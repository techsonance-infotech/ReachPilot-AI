import { z } from "zod";

export const mailboxSellerPersonaGet = z.object({
    mailbox_id: z.string().uuid(),
});

export const mailboxIds = z.array(
    z.object({
        mailbox_id: z.string().uuid(),
    }),
);

export type MailboxSellerPersonaGet = z.infer<typeof mailboxSellerPersonaGet>;
export type MailboxIds = z.infer<typeof mailboxIds>;

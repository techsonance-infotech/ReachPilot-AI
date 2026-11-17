import { z } from "zod";
export const mailboxSellerPersonaRow = z.object({
    mailbox_id: z
        .string()
        .uuid()
        .refine((value) => value !== "", {
            message: "The mailbox ID is required",
        })
        .describe("The ID of the associated mailbox"),
    seller_persona_id: z
        .string()
        .uuid()
        .refine((value) => value !== "", {
            message: "The sender persona ID is required",
        })
        .describe("The ID of the associated seller persona"),
    created_at: z
        .string()
        .optional()
        .describe("The creation timestamp of the mailbox seller persona"),
    updated_at: z
        .string()
        .optional()
        .describe("The update timestamp of the mailbox seller persona"),
});
export const mailboxSellerPersonaInsert = z.object({
    mailboxIds: z.array(z.string().uuid()),
    personaId: z.string().uuid(),
});

export const mailboxSellerPersonaGet = z.object({
    mailbox_id: z.string().uuid(),
});

export const mailboxIds = z.array(
    z.object({
        mailbox_id: z.string().uuid(),
    }),
);

export type MailboxSellerPersonaRow = z.infer<typeof mailboxSellerPersonaRow>;
export type MailboxSellerPersonaInsert = z.infer<
    typeof mailboxSellerPersonaInsert
>;
export type MailboxSellerPersonaGet = z.infer<typeof mailboxSellerPersonaGet>;
export type MailboxIds = z.infer<typeof mailboxIds>;

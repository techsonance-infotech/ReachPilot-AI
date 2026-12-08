import { mailboxProvider } from "@reachpilot-ai/db";
import { z } from "zod";

export const connectMailboxBody = z.object({
    email: z.string().email().describe("The email of the mailbox to add"),
    firstName: z
        .string()
        .describe("The first name to associate with the email")
        .optional(),
    lastName: z
        .string()
        .describe("The last name to associate with the email")
        .optional(),
    provider: mailboxProvider.describe("The provider of the provided email"),
    smtpHost: z.string().describe("The SMTP host of the provided email"),
    smtpPort: z
        .number()
        .min(0)
        .max(65535)
        .describe("The SMTP port of the provided email"),
    smtpUsername: z
        .string()
        .describe("The SMTP username of the provided email"),
    smtpPassword: z
        .string()
        .describe("The SMTP password of the provided email"),
    imapHost: z.string().describe("The IMAP host of the provided email"),
    imapPort: z
        .number()
        .min(0)
        .max(65535)
        .describe("The IMAP port of the provided email"),
    imapUsername: z
        .string()
        .describe("The IMAP username of the provided email"),
    imapPassword: z
        .string()
        .describe("The IMAP password of the provided email"),
});
export type ConnectMailboxBody = z.infer<typeof connectMailboxBody>;

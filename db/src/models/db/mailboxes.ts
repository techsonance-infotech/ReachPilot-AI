import { z } from "zod";
import { mailboxProvider, mailboxStatus } from "./enums";

export const mailboxRow = z.object({
    access_token: z.string().nullable(),
    created_at: z.string(),
    email: z.string(),
    id: z.string(),
    imap_host: z.string(),
    imap_port: z.number(),
    imap_password: z.string().nullable(),
    imap_username: z.string().nullable(),
    last_refreshed_at: z.string(),
    leadwarm_email_id: z.string().nullable(),
    provider: mailboxProvider,
    refresh_token: z.string().nullable(),
    smtp_host: z.string(),
    smtp_port: z.number(),
    smtp_password: z.string().nullable(),
    smtp_username: z.string().nullable(),
    updated_at: z.string(),
    workspace_id: z.string(),
    status: mailboxStatus,
    error: z.string().nullable(),
    consecutive_error_count: z.number(),
    deleted_at: z.string().nullable(),
    email_proxy_id: z.string().nullable(),
    last_disconnected_at: z.string().nullable(),
});

export const mailboxInsert = mailboxRow.partial({
    access_token: true,
    created_at: true,
    id: true,
    imap_password: true,
    imap_username: true,
    last_refreshed_at: true,
    leadwarm_email_id: true,
    refresh_token: true,
    smtp_password: true,
    smtp_username: true,
    updated_at: true,
    status: true,
    error: true,
    consecutive_error_count: true,
    deleted_at: true,
    email_proxy_id: true,
    last_disconnected_at: true,
});

export const mailboxUpdate = mailboxRow.partial();

export type MailboxRow = z.infer<typeof mailboxRow>;
export type MailboxInsert = z.infer<typeof mailboxInsert>;
export type MailboxUpdate = z.infer<typeof mailboxUpdate>;
export type MailboxCampaignRow = {
    campaignId: string;
    mailboxId: string;
    sellerPersonaId: string;
    isMultipleMailbox: boolean;
    sellerPersonaCompanyName: string;
    campaignName: string;
};

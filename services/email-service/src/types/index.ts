import { MailboxRow } from "@instasdr/db";

export type ParsedMailWithSource = { source: string; messageId: string };

export type EmailResult = {
    mailbox: MailboxRow;
    emails: ParsedMailWithSource[];
};

import { mailboxProvider } from "@instasdr/db";
import { MailboxRow } from "@instasdr/db";

export function isMailboxSupportedForWarmup(
    mailbox: Pick<MailboxRow, "provider">,
) {
    return (
        mailbox.provider === mailboxProvider.Values.custom ||
        mailbox.provider === mailboxProvider.Values.gmail
    );
}

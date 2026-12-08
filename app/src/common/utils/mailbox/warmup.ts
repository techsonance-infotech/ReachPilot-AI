import { mailboxProvider } from "@reachpilot-ai/db";
import { MailboxRow } from "@reachpilot-ai/db";

export function isMailboxSupportedForWarmup(
    mailbox: Pick<MailboxRow, "provider">,
) {
    return (
        mailbox.provider === mailboxProvider.Values.custom ||
        mailbox.provider === mailboxProvider.Values.gmail
    );
}

import { MailboxRow } from "@reachpilot-ai/db";

export function calculateMailboxStats(
    mailboxes: MailboxRow[],
    emails: { mailbox_id: string }[],
    perMailboxLimit: number,
    domainLimit?: number,
): Record<string, number> {
    const usagePerMailbox: Record<string, number> = {};
    emails.forEach((e) => {
        usagePerMailbox[e.mailbox_id] =
            (usagePerMailbox[e.mailbox_id] || 0) + 1;
    });
    const remainingPerMailbox: Record<string, number> = {};
    mailboxes.forEach((m) => {
        const used = usagePerMailbox[m.id] || 0;
        const remaining = perMailboxLimit - used;
        remainingPerMailbox[m.id] = remaining > 0 ? remaining : 0;
    });
    if (domainLimit === undefined) {
        return { ...remainingPerMailbox };
    }
    const mailboxesByDomain: Record<string, MailboxRow[]> = {};
    mailboxes.forEach((m) => {
        const domain = m.email.split("@")[1];
        if (!mailboxesByDomain[domain]) {
            mailboxesByDomain[domain] = [];
        }
        mailboxesByDomain[domain].push(m);
    });
    const domainUsage: Record<string, number> = {};
    emails.forEach((e) => {
        const mb = mailboxes.find((m) => m.id === e.mailbox_id);
        if (!mb) {
            return;
        }
        const domain = mb.email.split("@")[1];
        domainUsage[domain] = (domainUsage[domain] || 0) + 1;
    });
    const stats: Record<string, number> = {};
    mailboxes.forEach((m) => {
        stats[m.id] = 0;
    });
    Object.entries(mailboxesByDomain).forEach(([domain, mbs]) => {
        let remainingDomain = domainLimit - (domainUsage[domain] || 0);
        if (remainingDomain <= 0) {
            return;
        }
        const mailInfos = mbs.map((mb) => ({
            id: mb.id,
            used: usagePerMailbox[mb.id] || 0,
            cap: remainingPerMailbox[mb.id],
        }));
        while (remainingDomain > 0) {
            const minUsed = Math.min(
                ...mailInfos.map((info) => info.used + stats[info.id]),
            );
            const candidates = mailInfos.filter(
                (info) =>
                    info.used + stats[info.id] === minUsed &&
                    stats[info.id] < info.cap,
            );
            if (candidates.length === 0) {
                break;
            }
            for (const info of candidates) {
                if (remainingDomain === 0) {
                    break;
                }
                if (stats[info.id] < info.cap) {
                    stats[info.id] += 1;
                    remainingDomain -= 1;
                }
            }
        }
    });
    return stats;
}

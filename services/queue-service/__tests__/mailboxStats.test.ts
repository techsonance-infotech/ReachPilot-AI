import { describe, it, expect } from "vitest";
import { calculateMailboxStats } from "../src/tasks/generateEmails/mailboxStats";
import { MailboxRow } from "@reachpilot-ai/db";

const mkMailbox = (id: string, email: string): MailboxRow =>
    ({ id, email, workspace_id: "ws" }) as unknown as MailboxRow;

describe("calculateMailboxStats", () => {
    const perMailboxLimit = 30;
    const domainLimit = 75;

    it("gives two empty mailboxes full capacity", () => {
        const m1 = mkMailbox("m1", "a@acme.com");
        const m2 = mkMailbox("m2", "b@acme.com");
        const res = calculateMailboxStats(
            [m1, m2],
            [],
            perMailboxLimit,
            domainLimit,
        );
        expect(res).toEqual({ m1: 30, m2: 30 });
    });

    it("respects domain cap with four mailboxes", () => {
        const mailboxes = [
            mkMailbox("m1", "a@acme.com"),
            mkMailbox("m2", "b@acme.com"),
            mkMailbox("m3", "c@acme.com"),
            mkMailbox("m4", "d@acme.com"),
        ];
        const res = calculateMailboxStats(
            mailboxes,
            [],
            perMailboxLimit,
            domainLimit,
        );
        expect(res).toEqual({ m1: 19, m2: 19, m3: 19, m4: 18 });
    });

    it("subtracts already-used spots", () => {
        const m1 = mkMailbox("m1", "a@acme.com");
        const m2 = mkMailbox("m2", "b@acme.com");
        const emails = [{ mailbox_id: "m1" }, { mailbox_id: "m1" }];
        const res = calculateMailboxStats(
            [m1, m2],
            emails,
            perMailboxLimit,
            domainLimit,
        );
        expect(res).toEqual({ m1: 28, m2: 30 });
    });

    it("redistributes remaining capacity when each mailbox already has limited spots", () => {
        const m1 = mkMailbox("m1", "x@domain.com");
        const m2 = mkMailbox("m2", "y@domain.com");
        const m3 = mkMailbox("m3", "z@domain.com");

        const makeEmails = (mailboxId: string, count: number) =>
            Array.from({ length: count }, () => ({ mailbox_id: mailboxId }));

        // 22 emails used per mailbox -> 8 remaining each before domain distribution
        const emails = [
            ...makeEmails("m1", 22),
            ...makeEmails("m2", 22),
            ...makeEmails("m3", 22),
        ];

        const res = calculateMailboxStats(
            [m1, m2, m3],
            emails,
            perMailboxLimit,
            domainLimit,
        );

        // domain remaining capacity = 75 - 66 = 9, evenly 3 each
        expect(res).toEqual({ m1: 3, m2: 3, m3: 3 });
    });

    it("distributes evenly across 18 mailboxes in three domains with no prior usage", () => {
        const mailboxes = [
            mkMailbox("m1", "u1@a.com"),
            mkMailbox("m2", "u2@a.com"),
            mkMailbox("m3", "u3@a.com"),
            mkMailbox("m4", "u1@b.com"),
            mkMailbox("m5", "u2@b.com"),
            mkMailbox("m6", "u3@b.com"),
            mkMailbox("m7", "u1@c.com"),
            mkMailbox("m8", "u2@c.com"),
            mkMailbox("m9", "u3@c.com"),
            mkMailbox("m10", "u4@a.com"),
            mkMailbox("m11", "u5@a.com"),
            mkMailbox("m12", "u6@a.com"),
            mkMailbox("m13", "u4@b.com"),
            mkMailbox("m14", "u5@b.com"),
            mkMailbox("m15", "u6@b.com"),
            mkMailbox("m16", "u4@c.com"),
            mkMailbox("m17", "u5@c.com"),
            mkMailbox("m18", "u6@c.com"),
        ];

        const expected = {
            m1: 13,
            m2: 13,
            m3: 13,
            m4: 13,
            m5: 13,
            m6: 13,
            m7: 13,
            m8: 13,
            m9: 13,
            m10: 12,
            m11: 12,
            m12: 12,
            m13: 12,
            m14: 12,
            m15: 12,
            m16: 12,
            m17: 12,
            m18: 12,
        } as Record<string, number>;

        const result = calculateMailboxStats(
            mailboxes,
            [],
            perMailboxLimit,
            domainLimit,
        );
        expect(result).toEqual(expected);
    });

    it("caps to zero when each mailbox already sent 20-25 emails", () => {
        const mailboxes = [
            mkMailbox("m1", "u1@a.com"),
            mkMailbox("m2", "u2@a.com"),
            mkMailbox("m3", "u3@a.com"),
            mkMailbox("m4", "u1@b.com"),
            mkMailbox("m5", "u2@b.com"),
            mkMailbox("m6", "u3@b.com"),
            mkMailbox("m7", "u1@c.com"),
            mkMailbox("m8", "u2@c.com"),
            mkMailbox("m9", "u3@c.com"),
            mkMailbox("m10", "u4@a.com"),
            mkMailbox("m11", "u5@a.com"),
            mkMailbox("m12", "u6@a.com"),
            mkMailbox("m13", "u4@b.com"),
            mkMailbox("m14", "u5@b.com"),
            mkMailbox("m15", "u6@b.com"),
            mkMailbox("m16", "u4@c.com"),
            mkMailbox("m17", "u5@c.com"),
            mkMailbox("m18", "u6@c.com"),
        ];

        const usedCounts = [
            20, 21, 22, 23, 24, 25, 20, 21, 22, 23, 24, 25, 20, 21, 22, 23, 24,
            25,
        ];

        const emails: { mailbox_id: string }[] = [];
        mailboxes.forEach((mb, idx) => {
            emails.push(
                ...Array.from({ length: usedCounts[idx] }, () => ({
                    mailbox_id: mb.id,
                })),
            );
        });

        const expected = mailboxes.reduce(
            (acc, mb) => {
                acc[mb.id] = 0;
                return acc;
            },
            {} as Record<string, number>,
        );

        const result = calculateMailboxStats(
            mailboxes,
            emails,
            perMailboxLimit,
            domainLimit,
        );
        expect(result).toEqual(expected);
    });

    it("matches complex 18 mailbox scenario", () => {
        const mailboxes = [
            mkMailbox("m1", "user0@domain1.com"),
            mkMailbox("m2", "user1@domain1.com"),
            mkMailbox("m3", "user2@domain1.com"),
            mkMailbox("m4", "user3@domain2.com"),
            mkMailbox("m5", "user4@domain2.com"),
            mkMailbox("m6", "user5@domain2.com"),
            mkMailbox("m7", "user6@domain3.com"),
            mkMailbox("m8", "user7@domain3.com"),
            mkMailbox("m9", "user8@domain3.com"),
            mkMailbox("m10", "user9@domain4.com"),
            mkMailbox("m11", "user10@domain4.com"),
            mkMailbox("m12", "user11@domain4.com"),
            mkMailbox("m13", "user12@domain5.com"),
            mkMailbox("m14", "user13@domain5.com"),
            mkMailbox("m15", "user14@domain5.com"),
            mkMailbox("m16", "user15@domain6.com"),
            mkMailbox("m17", "user16@domain6.com"),
            mkMailbox("m18", "user17@domain6.com"),
            mkMailbox("m19", "user18@domain7.com"),
            mkMailbox("m20", "user19@domain7.com"),
            mkMailbox("m21", "user20@domain7.com"),
        ];

        const usedOnMailboxes = [
            25,
            24,
            24, // 73 (2 left)
            25,
            25,
            17, // 67 (8 left)
            25,
            25,
            13, // 63 (12 left)
            25,
            13,
            25, // 63 (12 left)
            25,
            25,
            25, // 75 (0 left)
            25,
            25,
            10, // 60 (15 left)
            8,
            14,
            1, // 23 (52 left)
        ];

        const emails: { mailbox_id: string }[] = [];
        mailboxes.forEach((mb, i) => {
            const used = usedOnMailboxes[i];
            emails.push(
                ...Array.from({ length: used }, () => ({ mailbox_id: mb.id })),
            );
        });

        const expected = {
            m1: 0,
            m2: 1,
            m3: 1,

            m4: 0,
            m5: 0,
            m6: 8,

            m7: 0,
            m8: 0,
            m9: 12,

            m10: 0,
            m11: 12,
            m12: 0,

            m13: 0,
            m14: 0,
            m15: 0,

            m16: 0,
            m17: 0,
            m18: 15,

            m19: 17,
            m20: 11,
            m21: 24,
        } as Record<string, number>;

        const result = calculateMailboxStats(
            mailboxes,
            emails,
            perMailboxLimit,
            domainLimit,
        );
        expect(result).toEqual(expected);
    });
});

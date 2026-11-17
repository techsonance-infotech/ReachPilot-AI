import { z } from "zod";

export const mailboxStatsBody = z.object({
    start_time: z.string().datetime(),
    end_time: z.string().datetime(),
});

export type MailboxStatsBody = z.infer<typeof mailboxStatsBody>;

export const mailboxStatsResponse = z.object({
    data: z.record(
        z.string(),
        z.object({
            emails_sent: z.number(),
        }),
    ),
});

export type MailboxStatsResponse = z.infer<typeof mailboxStatsResponse>;

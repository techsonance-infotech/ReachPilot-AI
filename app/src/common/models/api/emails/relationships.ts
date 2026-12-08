import { emailRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const emailSentStatusParam = z.object({
    status: z.string().nullable(),
    sentiments: z.array(z.string()).optional(),
    page: z.string(),
    page_size: z.string(),
    prompt_id: z.string().optional(),
    sequence: z.string().optional(),
    sent_from: z.string().optional(),
    sent_to: z.string().optional(),
    received_from: z.string().optional(),
    received_to: z.string().optional(),
    search: z.string().optional(),
});

export const emailsWithCount = z.object({
    emails: z.array(emailRow),
    count: z.number(),
    totalCount: z.number().optional(),
});

export type EmailsWithCount = z.infer<typeof emailsWithCount>;

export type EmailSentStatusParam = z.infer<typeof emailSentStatusParam>;

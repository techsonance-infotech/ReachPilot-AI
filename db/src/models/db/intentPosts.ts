import { z } from "zod";
import { intentPostStatus } from "./enums";

export const intentPostRow = z.object({
    id: z.string().uuid(),
    campaign_id: z.string().uuid(),
    post_url: z.string().min(1),
    post_urn: z.string().nullable(),
    post_text: z.string(),
    posted_at_raw: z.string(),
    posted_at_est: z.string(),
    author_url: z.string().min(1),
    author_name: z.string().nullable(),
    author_headline: z.string().nullable(),
    found_by_keyword: z.string(),
    status: intentPostStatus.default("NEW"),
    reject_reason: z.string().nullable(),
    created_at: z.string(),
});

export const intentPostInsert = intentPostRow.partial({
    id: true,
    post_urn: true,
    author_name: true,
    author_headline: true,
    status: true,
    reject_reason: true,
    created_at: true,
});

export const intentPostUpdate = intentPostRow.partial();

export type IntentPostRow = z.infer<typeof intentPostRow>;
export type IntentPostInsert = z.infer<typeof intentPostInsert>;
export type IntentPostUpdate = z.infer<typeof intentPostUpdate>;

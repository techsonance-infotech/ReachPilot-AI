import { z } from "zod";

export const emailResponseRow = z.object({
    created_at: z.string(),
    date: z.string().nullable(),
    id: z.string(),
    mailbox_id: z.string(),
    message_id: z.string(),
    processed_at: z.string().nullable(),
    source: z.string(),
    updated_at: z.string(),
    workspace_id: z.string(),
});

export const emailResponseInsert = emailResponseRow.partial({
    id: true,
    created_at: true,
    date: true,
    processed_at: true,
    updated_at: true,
});

export const emailResponseUpdate = emailResponseRow.partial();

export type EmailResponseRow = z.infer<typeof emailResponseRow>;
export type EmailResponseInsert = z.infer<typeof emailResponseInsert>;
export type EmailResponseUpdate = z.infer<typeof emailResponseUpdate>;

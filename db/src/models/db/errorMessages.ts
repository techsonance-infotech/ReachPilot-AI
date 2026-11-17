import { z } from "zod";

export const errorMessageRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    created_at: z.string(),
    error_message: z.string(),
    feature: z.string(),
    is_resolved: z.boolean().nullable(),
    last_refreshed_at: z.string(),
    updated_at: z.string(),
});

export const errorMessageInsert = errorMessageRow.partial({
    id: true,
    created_at: true,
    is_resolved: true,
    last_refreshed_at: true,
    updated_at: true,
});

export const errorMessageUpdate = errorMessageRow.partial();

export type ErrorMessageRow = z.infer<typeof errorMessageRow>;
export type ErrorMessageInsert = z.infer<typeof errorMessageInsert>;
export type ErrorMessageUpdate = z.infer<typeof errorMessageUpdate>;

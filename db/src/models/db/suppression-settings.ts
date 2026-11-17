import { z } from "zod";

export const suppressionSettingsRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    campaign_id: z.string().nullable(),
    is_workspace_level: z.boolean(),
    suppressed_lists: z.array(z.string()),
    created_at: z.string(),
    updated_at: z.string(),
});

export const suppressionSettingsInsert = suppressionSettingsRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
});

export const suppressionSettingsUpdate = suppressionSettingsRow.partial();

export type SuppressionSettingsRow = z.infer<typeof suppressionSettingsRow>;
export type SuppressionSettingsInsert = z.infer<
    typeof suppressionSettingsInsert
>;
export type SuppressionSettingsUpdate = z.infer<
    typeof suppressionSettingsUpdate
>;

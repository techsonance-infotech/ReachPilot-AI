import { z } from "zod";

export const salesforceCampaignRow = z.object({
    campaign_id: z.string(),
    created_at: z.string(),
    description: z.string().nullable(),
    id: z.string(),
    is_active: z.boolean().nullable(),
    is_deleted: z.boolean().nullable(),
    last_refreshed_at: z.string(),
    name: z.string(),
    status: z.string().nullable(),
    updated_at: z.string(),
    workspace_id: z.string(),
});

export const salesforceCampaignInsert = salesforceCampaignRow.partial({
    created_at: true,
    description: true,
    id: true,
    is_active: true,
    is_deleted: true,
    last_refreshed_at: true,
    status: true,
    updated_at: true,
});

export const salesforceCampaignUpdate = salesforceCampaignRow.partial();

export type SalesforceCampaignRow = z.infer<typeof salesforceCampaignRow>;
export type SalesforceCampaignInsert = z.infer<typeof salesforceCampaignInsert>;
export type SalesforceCampaignUpdate = z.infer<typeof salesforceCampaignUpdate>;

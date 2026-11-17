import { z } from "zod";

export const salesforceCampaignMemberRow = z.object({
    account_id: z.string().nullable(),
    campaign_id: z.string(),
    campaign_member_id: z.string(),
    contact_id: z.string().nullable(),
    created_at: z.string(),
    description: z.string().nullable(),
    email: z.string().nullable(),
    id: z.string(),
    is_deleted: z.boolean().nullable(),
    last_refreshed_at: z.string(),
    lead_id: z.string().nullable(),
    linkedin_url: z.string().nullable(),
    name: z.string().nullable(),
    status: z.string().nullable(),
    title: z.string().nullable(),
    type: z.string().nullable(),
    updated_at: z.string(),
    workspace_id: z.string(),
});

export const salesforceCampaignMemberInsert =
    salesforceCampaignMemberRow.partial({
        account_id: true,
        contact_id: true,
        created_at: true,
        description: true,
        email: true,
        id: true,
        is_deleted: true,
        last_refreshed_at: true,
        lead_id: true,
        linkedin_url: true,
        name: true,
        status: true,
        title: true,
        type: true,
        updated_at: true,
    });

export const salesforceCampaignMemberUpdate =
    salesforceCampaignMemberRow.partial();

export type SalesforceCampaignMemberRow = z.infer<
    typeof salesforceCampaignMemberRow
>;
export type SalesforceCampaignMemberInsert = z.infer<
    typeof salesforceCampaignMemberInsert
>;
export type SalesforceCampaignMemberUpdate = z.infer<
    typeof salesforceCampaignMemberUpdate
>;

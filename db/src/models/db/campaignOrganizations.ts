import { z } from "zod";

export const campaignOrganizationRow = z.object({
    id: z.string().uuid(),
    campaign_id: z.string().uuid(),
    name: z.string(),
    website_url: z.string().nullable(),
    linkedin_url: z.string().nullable(),
    description: z.string().nullable(),
    matching_criteria: z.array(z.string()).nullable(),
    primary_industry: z.string().nullable(),
    match_percentage: z.number().int().nullable(),
    created_at: z.string(),
});

export const campaignOrganizationInsert = campaignOrganizationRow.partial({
    id: true,
    created_at: true,
    website_url: true,
    linkedin_url: true,
    description: true,
    matching_criteria: true,
    primary_industry: true,
    match_percentage: true,
});

export const campaignOrganizationUpdate = campaignOrganizationRow.partial();

export type CampaignOrganizationRow = z.infer<typeof campaignOrganizationRow>;
export type CampaignOrganizationInsert = z.infer<
    typeof campaignOrganizationInsert
>;
export type CampaignOrganizationUpdate = z.infer<
    typeof campaignOrganizationUpdate
>;

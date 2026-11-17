import { z } from "zod";

export const campaignSellerPersonaRow = z.object({
    campaign_id: z
        .string()
        .describe("The campaign that uses this sender persona"),
    seller_persona_id: z
        .string()
        .describe("The sender persona for this campaign"),
    created_at: z.string(),
    campaigns: z
        .object({
            id: z.string(),
            name: z.string(),
            status: z.string(),
        })
        .optional(),
});

export const campaignSellerPersonaInsert = campaignSellerPersonaRow.partial({
    created_at: true,
});

export const campaignSellerPersonaUpdate = campaignSellerPersonaRow.partial();

export type CampaignSellerPersonaRow = z.infer<typeof campaignSellerPersonaRow>;
export type CampaignSellerPersonaInsert = z.infer<
    typeof campaignSellerPersonaInsert
>;
export type CampaignSellerPersonaUpdate = z.infer<
    typeof campaignSellerPersonaUpdate
>;

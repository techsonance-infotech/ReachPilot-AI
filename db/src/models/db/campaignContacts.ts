import { z } from "zod";
import { contactNextAction } from "./enums";
import { campaignOffer } from "./campaigns";

export const campaignContactRow = z.object({
    campaign_id: z.string(),
    contact_id: z.string(),
    created_at: z.string(),
    company_fit_score: z
        .number()
        .min(0)
        .max(1)
        .nullable()
        .describe(
            "A score determined by the company fit filters for this campaign. Float from 0 to 1 (Percentage)",
        ),
    updated_at: z.string(),
    workspace_id: z.string(),
    unsubscribed_at: z.string().nullable(),
    buyer_persona: campaignOffer.shape.buyer_personas.element.nullable(),
    next_action_at: z.string().nullable(),
    next_action_status: contactNextAction.nullable(),
    error: z.string().nullable(),
});

export const campaignContactInsert = campaignContactRow.partial({
    company_fit_score: true,
    created_at: true,
    updated_at: true,
    buyer_persona: true,
    unsubscribed_at: true,
    next_action_at: true,
    next_action_status: true,
    error: true,
});

export const campaignContactUpdate = campaignContactRow.partial();

export type CampaignContactRow = z.infer<typeof campaignContactRow>;
export type CampaignContactInsert = z.infer<typeof campaignContactInsert>;
export type CampaignContactUpdate = z.infer<typeof campaignContactUpdate>;

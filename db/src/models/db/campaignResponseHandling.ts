import { z } from "zod";
import { responseType, responseMode } from "./enums";

export const responseHandlingRule = z.object({
    id: z.string().optional(),
    response_type: responseType,
    response_mode: responseMode,
    actions: z.object({
        stop_campaign: z.boolean().optional(),
        unsubscribe: z.boolean().optional(),
        cc_owner: z.boolean().optional(),
        update_crm: z.boolean().optional(),
    }),
    question_pattern: z.string().optional(),
    custom_message: z.string().optional(),
    cta_url: z.string().optional(),
    research_website: z.string().optional(),
    is_enabled: z.boolean().default(true),
    priority: z.number(),
});

export const campaignResponseHandling = z.object({
    id: z.string(),
    campaign_id: z.string(),
    workspace_id: z.string(),
    response_type: responseType,
    response_mode: responseMode.default("pattern_match"),
    question_pattern: z.string().nullable(),
    custom_message: z.string().nullable(),
    cta_url: z.string().nullable(),
    research_website: z.string().nullable(),
    stop_campaign: z.boolean().default(false),
    unsubscribe: z.boolean().default(false),
    cc_owner: z.boolean().default(false),
    priority: z.number().default(0),
    is_active: z.boolean().default(true),
    created_at: z.string(),
    updated_at: z.string(),
});

export const campaignResponseHandlingInsert = campaignResponseHandling.partial({
    id: true,
    created_at: true,
    updated_at: true,
});

export const campaignResponseHandlingUpdate =
    campaignResponseHandling.partial();

export type ResponseHandlingRule = z.infer<typeof responseHandlingRule>;
export type CampaignResponseHandling = z.infer<typeof campaignResponseHandling>;
export type CampaignResponseHandlingInsert = z.infer<
    typeof campaignResponseHandlingInsert
>;
export type CampaignResponseHandlingUpdate = z.infer<
    typeof campaignResponseHandlingUpdate
>;

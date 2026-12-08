import { z } from "zod";
import {
    campaignCompanyRow,
    campaignRow,
    campaignType,
    contactRow,
    emailRow,
} from "@reachpilot-ai/db";
import { sellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";

export const campaignRowWithRelationships = campaignRow.extend({
    campaign_company: campaignCompanyRow,
    seller_personas: z.array(sellerPersonaRowWithMailboxes),
});

export type CampaignRowWithRelationships = z.infer<
    typeof campaignRowWithRelationships
>;

export const campaignRowWithContacts = z.object({
    contacts: z.array(contactRow.partial()),
    count: z.number(),
});

export type CampaignRowWithContacts = z.infer<typeof campaignRowWithContacts>;

export const campaignsWithEmails = campaignRow.extend({
    emails: z.array(emailRow),
});

export type CampaignsWithEmails = z.infer<typeof campaignsWithEmails>;

// Schema definitions
export const handleLinkedInAIResponseBody = z.object({
    prospect_linkedin_url: z.string(),
    prospect_latest_message: z.string(),
    all_messages: z.array(
        z.object({
            from: z.string(),
            to: z.string(),
            type: z.enum(["message_to_prospect", "response_from_prospect"]),
            message: z.string(),
            time: z.string(),
            sentiment: z
                .enum(["positive", "neutral", "negative", "unknown"])
                .optional(),
        }),
    ),
    workspace_id: z.string(),
});
export const campaignTypeBody = z.object({
    type: campaignType.optional(),
});
export type CampaignTypeBody = z.infer<typeof campaignTypeBody>;

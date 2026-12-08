import { campaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import { csvHeader, csvRow } from "@/common/models/api/lists";
import {
    campaignStatus,
    campaignType,
    intentConfigSchema,
} from "@reachpilot-ai/db";
import { z } from "zod";

export const createIntentCampaignBody = z.object({
    name: z.string().trim().min(1).max(200).optional(),
    type: z.literal(campaignType.Values.LINKEDIN_INTENT_SEARCH),
    intent_config: intentConfigSchema,
    seller_persona_id: z.string().uuid().optional(),
    status: z
        .enum([campaignStatus.Values.Draft, campaignStatus.Values.Running])
        .optional()
        .default(campaignStatus.Values.Draft),
});
export type CreateIntentCampaignBody = z.infer<
    typeof createIntentCampaignBody
>;

export const updateCampaignSellerPersonas = z.array(
    z.object({
        seller_persona_id: z.string(),
    }),
);

export type UpdateCampaignSellerPersonas = z.infer<
    typeof updateCampaignSellerPersonas
>;

export const cloneCampaignResponse = campaignRowWithRelationships;

export type CloneCampaignResponse = z.infer<typeof cloneCampaignResponse>;

export const updateCampaignMetadataFieldBody = z.object({
    field: z.string(),
    value: z.unknown(),
});
export type UpdateCampaignMetadataFieldBody = z.infer<
    typeof updateCampaignMetadataFieldBody
>;

export const linkedInStatusUpdateBody = z.object({
    status: z
        .enum(["Paused", "Running"])
        .describe("The new status for the LinkedIn campaign"),
});

export const unsubscribeEmailFromCampaignBody = z.object({
    email: z.string(),
});
export type UnsubscribeEmailFromCampaignBody = z.infer<
    typeof unsubscribeEmailFromCampaignBody
>;

export const addLeadsToCampaignSources = z.union([
    z.literal("CSV"),
    z.literal("ABM"),
]);
export type AddLeadsToCampaignSources = z.infer<
    typeof addLeadsToCampaignSources
>;

export const addLeadsToCampaignBody = z.union([
    z.object({
        leadSource: z.literal("CSV"),
        data: z.array(csvRow),
        headers: z.array(csvHeader),
        listName: z.string(),
        shouldResumeCampaign: z.boolean().optional(),
    }),
    z.object({
        leadSource: z.literal("ABM"),
        includeData: z.array(csvRow),
        includeHeaders: z.array(csvHeader),
        excludeData: z.array(csvRow).optional(),
        excludeHeaders: z.array(csvHeader).optional(),
        listName: z.string(),
        shouldResumeCampaign: z.boolean().optional(),
    }),
]);
export type AddLeadsToCampaignBody = z.infer<typeof addLeadsToCampaignBody>;

export const addLeadsToCampaignResponse = z.object({
    message: z.string(),
    newLeadsCount: z.number().optional(),
});
export type AddLeadsToCampaignResponse = z.infer<
    typeof addLeadsToCampaignResponse
>;
export const triggerCampaignBody = z
    .object({
        campaignId: z.string(),
        contacts: z.array(
            z.object({
                first_name: z.string().optional(),
                last_name: z.string().optional(),
                email: z.string().email(),
                linkedin_url: z.string().url().optional(),
                job_title: z.string().optional(),
                company_name: z.string().optional(),
            }),
        ),
        relativeDelay: z
            .number()
            .min(0, "Relative delay must be a positive number or zero")
            .optional(), // Delay in hours from current time
        absoluteDelay: z.string().optional(), // UTC string for absolute time
    })
    .refine(
        (data) => {
            // User can only provide one of relativeDelay or absoluteDelay, not both
            const hasRelativeDelay = data.relativeDelay !== undefined;
            const hasAbsoluteDelay = data.absoluteDelay !== undefined;
            return (
                (hasRelativeDelay && !hasAbsoluteDelay) ||
                (!hasRelativeDelay && hasAbsoluteDelay) ||
                (!hasRelativeDelay && !hasAbsoluteDelay)
            );
        },
        {
            message:
                "You can only provide either relativeDelay or absoluteDelay, not both",
        },
    )
    .refine(
        (data) => {
            // Validate that absoluteDelay is not in the past
            if (data.absoluteDelay !== undefined) {
                const absoluteDate = new Date(data.absoluteDelay);
                const now = new Date();

                // Check if the date is valid
                if (isNaN(absoluteDate.getTime())) {
                    return false;
                }

                // Check if the date is in the future
                return absoluteDate > now;
            }

            return true;
        },
        {
            message: "Absolute delay must be a valid future timestamp",
        },
    );
export type TriggerCampaignBody = z.infer<typeof triggerCampaignBody>;

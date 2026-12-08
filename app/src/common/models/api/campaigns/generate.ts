import { z } from "zod";
import { campaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
    emailSequenceWithQualityScoreFromLLM,
    phoneTranscriptFromLLM,
} from "@/common/models/llm";
import {
    campaignLeadListType,
    buyerPersona,
    campaignRow,
    campaignCompanyRow,
    companySizes,
    sellerPersonaRow,
    campaignType,
    emailPromptsRow,
    companyDetailsRow,
    campaignAccountFitAnalysis,
    genericStatus,
} from "@reachpilot-ai/db";

export const generateDemoCampaignBody = z.object({
    url: z
        .string()
        .nullish()
        .describe("The URL of the company creating the campaign"),
    companyOverview: z
        .string()
        .nullish()
        .describe(
            "The raw company information, could be the crawled URL or manual input",
        ),
    options: z
        .object({
            pitch_video_url: z
                .string()
                .optional()
                .describe(
                    "The URL of the pitch video to generate a video for the emails",
                ),
            intro_video_url: z
                .string()
                .optional()
                .describe(
                    "The URL of the intro video to generate a video for the emails",
                ),
            emails: z
                .object({
                    sellerPersonaId: z.string().nullish(),
                })
                .optional()
                .describe(
                    "Options for generating email sequences. If not provided, no email sequences will be generated",
                ),
            existingLeadInfo: z
                .object({
                    sourceType: campaignLeadListType.describe(
                        "Where should we find the emails",
                    ),
                    listId: z
                        .string()
                        .describe("The key for the list based on the type"),
                })
                .optional()
                .describe(
                    "If defined, the leads from the provided list will be used",
                ),
        })
        .optional()
        .describe("Options for additional functionality"),
});
export type GenerateDemoCampaignBody = z.infer<typeof generateDemoCampaignBody>;

export const regenerateDemoCampaignBody = z.object({
    url: z
        .string()
        .nullish()
        .describe("The URL of the company creating the campaign"),
    companyOverview: z
        .string()
        .nullish()
        .describe(
            "The raw company information, could be the crawled URL or manual input",
        ),
    options: z
        .object({
            emails: z
                .object({
                    sellerPersonaId: z.string().nullish(),
                })
                .optional()
                .describe(
                    "Options for generating email sequences. If not provided, no email sequences will be generated",
                ),
            existingLeadInfo: z
                .object({
                    sourceType: campaignLeadListType,
                    listId: z.string(),
                })
                .optional()
                .describe(
                    "Options for generating email sequences. If not provided, no email sequences will be generated",
                ),
        })
        .optional()
        .describe("Options for additional functionality"),
});
export type RegenerateDemoCampaignBody = z.infer<
    typeof regenerateDemoCampaignBody
>;

export const regenerateDemoCampaignResponse = z.object({
    campaign: campaignRowWithRelationships,
    emailSequences: z
        .array(
            z.object({
                persona: buyerPersona.describe(
                    "The persona the email sequence is for",
                ),
                emails: emailSequenceWithQualityScoreFromLLM.describe(
                    "The generated emails",
                ),
            }),
        )
        .describe("The generated email sequences for each persona")
        .optional(),
    phoneCallTranscriptSequences: z
        .array(z.array(phoneTranscriptFromLLM))
        .describe("The generated phone call transcript sequences")
        .optional(),
});
export type RegenerateDemoCampaignResponse = z.infer<
    typeof regenerateDemoCampaignResponse
>;

export const generateDemoCampaignResponse = z.object({
    campaign: campaignRowWithRelationships,
    emailSequences: z
        .array(
            z.object({
                persona: buyerPersona.describe(
                    "The persona the email sequence is for",
                ),
                emails: emailSequenceWithQualityScoreFromLLM.describe(
                    "The generated emails",
                ),
            }),
        )
        .describe("The generated email sequences for each persona")
        .optional(),
    phoneCallTranscriptSequences: z
        .array(z.array(phoneTranscriptFromLLM))
        .describe("The generated phone call transcript sequences")
        .optional(),
});
export type GenerateDemoCampaignResponse = z.infer<
    typeof generateDemoCampaignResponse
>;

export const generateCampaignBody = z.object({
    url: z
        .string()
        .nullish()
        .describe("The URL of the company creating the campaign"),
    companyOverview: z
        .string()
        .nullish()
        .describe(
            "The raw company information, could be the crawled URL or manual input",
        ),
    type: campaignType.describe("Describes the campaign Type"),
    options: z
        .object({
            existingLeadInfo: z
                .object({
                    sourceType: campaignLeadListType.describe(
                        "Where should we find the emails",
                    ),
                    listId: z
                        .string()
                        .describe("The key for the list based on the type"),
                })
                .optional()
                .describe(
                    "If defined, the leads from the provided list will be used",
                ),
            leadInfo: z
                .object({
                    include: z
                        .object({
                            domains: z
                                .object({
                                    type: campaignLeadListType.describe(
                                        "The type of list to include",
                                    ),
                                    listId: z
                                        .string()
                                        .describe(
                                            "The key for the list based on the type",
                                        ),
                                })
                                .optional()
                                .describe(
                                    "The list of domains to include in the campaign",
                                ),
                        })
                        .optional(),
                    exclude: z
                        .object({
                            domains: z
                                .object({
                                    type: campaignLeadListType.describe(
                                        "The type of list to exclude",
                                    ),
                                    listId: z
                                        .string()
                                        .describe(
                                            "The key for the list based on the type",
                                        ),
                                })
                                .optional()
                                .describe(
                                    "The list of domains to exclude from the campaign",
                                ),
                        })
                        .optional(),
                })
                .optional(),
            freeformData: z
                .object({
                    campaignContext: z
                        .string()
                        .describe("Campaign context/purpose"),
                    targetAudience: z
                        .string()
                        .describe("Target audience description"),
                    sampleSubject: z.string().describe("Sample email subject"),
                    sampleBody: z.string().describe("Sample email body"),
                    ctaText: z
                        .string()
                        .optional()
                        .describe("Call to action text"),
                    ctaUrl: z
                        .string()
                        .optional()
                        .describe("Call to action URL"),
                    embedImageUrl: z
                        .string()
                        .optional()
                        .describe("Embedded image URL"),
                    attachFileUrl: z
                        .string()
                        .optional()
                        .describe("Attachment file URL"),
                    isFreeformSelected: z
                        .boolean()
                        .optional()
                        .describe(
                            "Explicitly indicates freeform option was selected",
                        ),
                })
                .optional()
                .describe("Freeform campaign data for custom outreach"),
        })
        .optional()
        .describe("Options for additional functionality"),
});
export type GenerateCampaignBody = z.infer<typeof generateCampaignBody>;

export const generateCampaignResponse = campaignRowWithRelationships;
export type GenerateCampaignResponse = z.infer<typeof generateCampaignResponse>;

export const generateTestEmailBody = z.object({
    testPromptId: z.string(),
    job_title: z.string(),
    emailType: z.string(),
    modelName: z.string().optional(),
    enhanceWithPerplexity: z.boolean().optional().default(false),
});
export type GenerateTestEmailBody = z.infer<typeof generateTestEmailBody>;

export const generateEmailSequenceOptions = z.object({
    campaign: campaignRow,
    campaignCompany: campaignCompanyRow,
    lead: z.any().describe("The lead to send the emails to"),
    buyerPersona: buyerPersona.describe(
        "The persona to target with the campaign",
    ),
    sellerPersona: sellerPersonaRow.describe(
        "The persona to send the emails from",
    ),
    companyDetail: companyDetailsRow.nullable(),
    additional_context: z
        .string()
        .array()
        .optional()
        .describe("Additional context to include while querying the LLM"),
    emailTestPrompts: z
        .tuple([
            emailPromptsRow,
            emailPromptsRow,
            emailPromptsRow,
            emailPromptsRow,
        ])
        .describe("The email test prompts"),
});
export type GenerateEmailSequenceOptions = z.infer<
    typeof generateEmailSequenceOptions
>;

export const regenerateCampaignEmailsResponse = campaignRow;
export type RegenerateCampaignEmailsResponse = z.infer<
    typeof regenerateCampaignEmailsResponse
>;

export const generateVideoPreviewBody = z.object({
    intro_video_url: z.string(),
    pitch_video_url: z.string(),
    video_landing_page_id: z.string(),
    add_video_to_emails: z.tuple([
        z.boolean(),
        z.boolean(),
        z.boolean(),
        z.boolean(),
    ]),
});
export type GenerateVideoPreviewBody = z.infer<typeof generateVideoPreviewBody>;

export const generateVideoPreviewResponse = campaignRow;
export type GenerateVideoPreviewResponse = z.infer<
    typeof generateVideoPreviewResponse
>;

export const generateBuyerPersonasBody = z.object({
    jobTitles: z.preprocess(
        (val) => (Array.isArray(val) ? val.slice(0, 6) : val),
        z.array(z.string()).min(1).max(6),
    ),
    companySizes: z.array(companySizes).optional(),
    personLocations: z.array(z.string()).optional(),
    organizationLocations: z.array(z.string()).optional(),
    leadLimit: z.number().min(1).max(100).optional(),
    includeLeadsOnlyFromAccountFits: z.boolean().optional(),
    includeSimilarTitles: z.boolean().optional(),
    jobSeniorities: z.array(z.string()).optional(),
    existingUserAddedPersonas: z.array(buyerPersona).optional(),
});
export type GenerateBuyerPersonasBody = z.infer<
    typeof generateBuyerPersonasBody
>;

export const generateBuyerPersonasResponse = campaignRow;
export type GenerateBuyerPersonasResponse = z.infer<
    typeof generateBuyerPersonasResponse
>;

export const videoUploadBody = z.object({
    file: z.custom<File>(
        (val) => {
            return (
                val !== null &&
                typeof val === "object" &&
                "size" in val &&
                "type" in val &&
                "name" in val
            );
        },
        {
            message:
                "Expected a file-like object with size, type, and name properties",
        },
    ),
    videoType: z.enum(["intro_video_url", "pitch_video_url"]),
    campaignId: z.string(),
});

export const videoFormData = z.object({
    file: z.custom<File>(
        (val) => {
            return (
                val !== null &&
                typeof val === "object" &&
                "size" in val &&
                typeof val.size === "number" &&
                val.size > 0 &&
                "type" in val &&
                typeof val.type === "string" &&
                val.type.startsWith("video/")
            );
        },
        {
            message: "Expected a valid video file",
        },
    ),
    videoType: z.enum(["intro_video_url", "pitch_video_url"]),
});

export type VideoFormData = z.infer<typeof videoFormData>;

export type VideoUploadBody = z.infer<typeof videoUploadBody>;

export const videoUploadResponse = z.object({
    success: z.boolean(),
    videoType: z.string(),
    videoUrl: z.string(),
});

export type VideoUploadResponse = z.infer<typeof videoUploadResponse>;

export const uploadImageBody = z.object({
    file: z.custom<File>(
        (val) => {
            return (
                val !== null &&
                typeof val === "object" &&
                "size" in val &&
                "type" in val &&
                "name" in val
            );
        },
        {
            message:
                "Expected a file-like object with size, type, and name properties",
        },
    ),
});

export type UploadImageBody = z.infer<typeof uploadImageBody>;

export const imageUploadResponse = z.object({
    url: z.string(),
});

export type ImageUploadResponse = z.infer<typeof imageUploadResponse>;

export const generateAccountFitAnalysisBody = campaignAccountFitAnalysis;

export type GenerateAccountFitAnalysisBody = z.infer<
    typeof generateAccountFitAnalysisBody
>;

export const leadFitAnalysisSchema = z.object({
    signals: z.array(z.string()),
    leadsCount: z.string().default("50"),
    leads: z
        .array(
            z.object({
                id: z.string(),
                name: z.string(),
                email: z.string().optional(),
                country: z.string().optional(),
                company_size: z.string().optional(),
                title: z.string().optional(),
                company_name: z.string().optional(),
                photo_url: z.string().optional(),
                lead_fit_analysis: z
                    .object({
                        status: genericStatus,
                        score: z.number().optional(),
                        description: z.string().optional(),
                        signals_matched: z.array(z.string()).optional(),
                    })
                    .optional(),
            }),
        )
        .optional(),
});

export const generateLeadFitAnalysisBody = leadFitAnalysisSchema;

export type GenerateLeadFitAnalysisBody = z.infer<
    typeof generateLeadFitAnalysisBody
>;

export const deletePersonaFromOfferSchema = z.object({
    index: z.number(),
    currentOfferIndex: z.number(),
    isForAllEmail: z.boolean(),
});

export const deletePersonaFromOfferBody = deletePersonaFromOfferSchema;

export type DeletePersonaFromOfferBody = z.infer<
    typeof deletePersonaFromOfferBody
>;

export const stopSequenceForLeadBody = z.object({
    leadEmails: z.string().email().array(),
});

export type StopSequenceForLeadBody = z.infer<typeof stopSequenceForLeadBody>;

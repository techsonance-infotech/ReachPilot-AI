import { z } from "zod";
import {
    campaignRecipientTimezoneSetting,
    campaignStatus,
    CampaignType,
    campaignType,
    companySizes,
    emailPsychology,
    genericStatus,
    unsubscribeType,
    videoJobStatus,
    weekday,
} from "./enums";
import { sellerPersonaRow } from "./sellerPersonas";
import { buyerPersona } from "./campaignCompanies";
import { responseHandlingRule } from "./campaignResponseHandling";

const sessionWindowRegex =
    /^([01]\d|2[0-3]):[0-5]\d-([01]\d|2[0-3]):[0-5]\d$/;

export const intentServiceType = z.enum(["app", "web", "ai", "automation"]);
export type IntentServiceType = z.infer<typeof intentServiceType>;

export const intentStageType = z.enum([
    "idea",
    "pre-dev",
    "mvp",
    "scaling",
    "unknown",
]);
export type IntentStageType = z.infer<typeof intentStageType>;

export const intentRestDay = z.enum([
    "MON",
    "TUE",
    "WED",
    "THU",
    "FRI",
    "SAT",
    "SUN",
]);
export type IntentRestDay = z.infer<typeof intentRestDay>;

export const intentConfigSchema = z.object({
    keywords: z
        .array(z.string().trim().min(1))
        .min(1, "At least one keyword is required"),
    negative_keywords: z
        .array(z.string().trim().min(1))
        .default(["hiring", "we are hiring", "vacancy"]),
    max_post_age_hours: z.number().int().min(1).max(24).default(24),
    target_countries: z
        .array(z.string().trim().min(2))
        .min(1)
        .default(["US", "UK", "DE", "AE"]),
    services: z
        .array(intentServiceType)
        .min(1)
        .default(["app", "web", "ai", "automation"]),
    allowed_stages: z
        .array(intentStageType)
        .min(1)
        .default(["idea", "pre-dev", "mvp"]),
    min_confidence: z.number().int().min(0).max(100).default(75),
    daily_search_cap: z.number().int().min(1).max(100).default(10),
    daily_profile_view_cap: z.number().int().min(1).max(100).default(20),
    daily_connect_cap: z.number().int().min(1).max(100).default(15),
    daily_comment_cap: z.number().int().min(1).max(100).default(10),
    daily_like_cap: z.number().int().min(1).max(100).default(20),
    session_windows: z
        .array(
            z
                .string()
                .regex(
                    sessionWindowRegex,
                    "Session window must match HH:MM-HH:MM",
                )
                .refine((w) => {
                    const [start, end] = w.split("-");
                    return start < end;
                }, "Session window start must be before end"),
        )
        .min(1, "At least one session window is required")
        .default(["10:00-11:00", "15:00-16:00"]),
    timezone: z.string().trim().min(1).default("Asia/Kolkata"),
    rest_days: z
        .array(intentRestDay)
        .max(6, "At least one active day is required")
        .default(["SUN"]),
    auto_approve: z.boolean().default(false),
    email_enabled: z.boolean().default(true),
    email_delay_hours: z
        .tuple([
            z.number().int().min(0).max(168),
            z.number().int().min(0).max(168),
        ])
        .refine(
            ([min, max]) => min <= max,
            "Min email delay must be <= max email delay",
        )
        .default([24, 48]),
    engage_probability: z.number().min(0).max(1).default(0.3),
    dry_run: z.boolean().default(true),
});

export type IntentConfig = z.infer<typeof intentConfigSchema>;

export const campaignLeadsType = z
    .enum(["New", "Existing"])
    .describe(
        "New means we get external leads, existing means we use an existing list of emails/domains",
    );
export type CampaignLeadsType = z.infer<typeof campaignLeadsType>;

export const campaignLeadListType = z.enum(["CSV", "Salesforce", "Hubspot"]);
export type CampaignLeadListType = z.infer<typeof campaignLeadListType>;

export const campaignLeadDomainList = z.object({
    type: campaignLeadListType.describe("Where should we find the domains"),
    domains: z
        .array(z.string())
        .nullish()
        .describe("Populated if this is a manual import"),
    listId: z
        .string()
        .nullish()
        .describe("The key for the list based on the type"),
});
export type CampaignLeadDomainList = z.infer<typeof campaignLeadDomainList>;

export const campaignLeadEmailList = z.object({
    type: campaignLeadListType.describe("Where should we find the emails"),
    emails: z
        .array(z.string())
        .nullish()
        .describe("Populated if this is a manual import"),
    listId: z
        .string()
        .nullish()
        .describe("The key for the list based on the type"),
    listName: z
        .string()
        .nullish()
        .describe("The human-readable name of the list"),
});
export type CampaignLeadEmailList = z.infer<typeof campaignLeadEmailList>;

export const campaignLeadsIncludeExclude = z.object({
    domains: campaignLeadDomainList.nullish(),
    emailList: campaignLeadEmailList.nullish(),
});
export type CampaignLeadsIncludeExclude = z.infer<
    typeof campaignLeadsIncludeExclude
>;

export const campaignLeadInfo = z
    .object({
        type: campaignLeadsType
            .default("New")
            .describe(
                "Tells us whether to use existing imported leads or get new leads",
            ),
        include: campaignLeadsIncludeExclude
            .nullish()
            .describe(
                "Information about domains and emails to include in the campaign",
            ),
        exclude: campaignLeadsIncludeExclude
            .nullish()
            .describe(
                "Information about domains and emails to exclude from the campaign",
            ),
        additionalTestingLeads: campaignLeadEmailList
            .nullish()
            .describe(
                "Additional testing leads to be sent first, regardless of campaign type",
            ),
    })
    .default({ type: "New" });

export type CampaignLeadInfo = z.infer<typeof campaignLeadInfo>;

export const campaignOffer = z.object({
    details: z.string().describe("The main offer text"),
    cta_text: z.string().nullish().describe("The call to action text"),
    cta_url: z.string().nullish().describe("The call to action URL"),
    benefits: z.string().nullish().describe("The benefits of the offer"),
    social_proof: z.string().nullish().describe("Social proof for the offer"),
    speaker_information: z.string().nullish().describe("Speaker information"),
    event_location_and_timing: z
        .string()
        .nullish()
        .describe("Event location and time"),
    event_information: z
        .string()
        .nullish()
        .describe(
            "Comprehensive details about the event including agenda, speakers, and other relevant information",
        ),
    embed_image_url: z.string().nullish().describe("URL of an embedded image"),
    attach_file_url: z.string().nullish().describe("URL of an attached file"),
    buyer_personas: z
        .array(
            z.object({
                persona_name: z
                    .string()
                    .describe(
                        "The name of the persona category (e.g., 'executive', 'engineering')",
                    ),
                job_titles: z
                    .array(z.string())
                    .describe(
                        "Array of job titles that fall under this persona category",
                    ),
                challenges: z
                    .array(z.string())
                    .describe(
                        "Research-backed challenges faced by this persona. Each challenge must be 2-3 lines long and include: specific industry statistics or survey data (e.g., '73% of CTOs report...'), concrete financial impact or time costs (e.g., 'costing companies an average of $2.4M annually'), industry-specific technical details or process inefficiencies, references to recent trends or regulatory changes, and real-world examples where possible. NEVER use generic phrases like 'ensuring security' - always provide specific, measurable challenges with supporting data.",
                    ),
                solutions: z
                    .array(z.string())
                    .describe(
                        "Research-backed solutions that address the challenges faced by this persona. Each solution must be 2-3 lines long and include: specific features or capabilities of the company's product/service, quantified benefits (e.g., '30% reduction in processing time', '99.9% uptime guarantee'), ROI projections or cost savings with specific numbers, technical specifications or integration capabilities, and customer success metrics or benchmark comparisons. NEVER use generic phrases like 'enterprise-grade features' - always provide specific, quantifiable solutions with concrete benefits.",
                    ),
                tantalizing_offers: z
                    .array(z.string())
                    .describe(
                        "Compelling offers specifically targeting this persona. Each offer must be 2-3 lines long and include: specific value propositions with concrete numbers (e.g., 'Free security audit worth $5,000'), time-sensitive elements with specific deadlines or limited availability, exclusive access to tools, reports, or consultations not publicly available, personalized assessments or benchmarking against industry standards, and free trials, pilots, or proof-of-concept projects with specific scope. NEVER use generic phrases like 'exclusive access to latest features' - always provide specific, valuable offers with clear monetary or time value.",
                    ),
            }),
        )
        .describe(
            "Buyer personas with their persona names, job titles, research-backed challenges, quantified solutions, and valuable tantalizing offers",
        ),
    social_proof_points: z
        .array(z.string())
        .nullish()
        .describe(
            "Research-backed social proof points supporting the campaign's credibility. Each social proof point must be 2-3 lines long and include: specific customer names or recognizable company logos/brands, quantified results or metrics (e.g., '40% increase in revenue', '2,000+ customers'), industry awards, certifications, or recognition with specific details, customer testimonials with specific outcomes and attribution, and market positioning or competitive advantages with supporting data. NEVER use generic phrases like 'trusted by thousands of organizations' - always provide specific, verifiable social proof with concrete details.",
        ),
    description: z
        .string()
        .nullish()
        .describe(
            "A research-backed, compelling 1-2 sentence description explaining why this campaign matters now, based on current industry trends, market conditions, or recent company developments",
        ),
});

export type CampaignOffer = z.infer<typeof campaignOffer>;

export const campaignAccountFitAnalysis = z.object({
    lookAlikeCompanies: z
        .array(z.string())
        .default([])
        .describe("List of companies to find similar companies to"),
    companiesToAnalyze: z
        .number()
        .min(1)
        .default(50)
        .describe("Number of companies to analyze during the campaign"),
    company_profile: z.object({
        locations: z.array(z.string()).optional(),
        industries: z.array(z.string()).optional(),
        sizes: z.array(companySizes).optional(),
        revenueRange: z
            .object({
                min: z.number(),
                max: z.number(),
            })
            .optional(),
        per_page: z
            .number()
            .describe("The number of results per page")
            .default(10),
        technologies: z
            .array(z.string())
            .optional()
            .describe("Technologies used by the company"),
        employee_count: z
            .object({
                min: z.number(),
                max: z.number(),
            })
            .optional(),
    }),
    signals: z.array(z.string()).default([]),
});

export type CampaignAccountFitAnalysis = z.infer<
    typeof campaignAccountFitAnalysis
>;

export const emailWithQualityScore = z.object({
    subject: z.string().describe("The subject of the email"),
    body_text: z.string().describe("The body of the email in text format"),
    body_html: z.string().describe("The body of the email in HTML format"),
    psychology: emailPsychology.describe(
        "The psychology angle chosen for the email",
    ),
    subject_length: z.number().nullish(),
    word_count: z.number().nullish(),
    question_count: z.number().nullish(),
    reading_level: z.number().nullish(),
    positivity: z.number().nullish(),
    spam_word_count: z.number().nullish(),
    job_title: z.string().nullish(),
    email_test_prompt_name: z.string(),
    status: genericStatus
        .describe("The status of the email")
        .default(genericStatus.Values.Success),
    recipient: z
        .object({
            name: z.string(),
            title: z.string(),
            company: z.string().optional(),
            headline: z.string().optional(),
        })
        .optional(),
    // Research insights from Perplexity
    research_insights: z
        .object({
            best_insight: z.string().optional(),
            insight_type: z
                .enum([
                    "person_achievement",
                    "company_news",
                    "timing_opportunity",
                    "hiring_growth",
                    "media_coverage",
                    "none_found",
                ])
                .optional(),
            email_opener: z.string().optional(),
            confidence_level: z.enum(["high", "medium", "low"]).optional(),
            citations: z.array(z.string()).optional(),
        })
        .optional(),
    video: z
        .discriminatedUnion("status", [
            z.object({
                status: videoJobStatus.exclude([videoJobStatus.Values.SUCCESS]),
                campaign_video_id: z.string(),
            }),
            z.object({
                status: z.literal(videoJobStatus.Values.SUCCESS),
                campaign_video_id: z.string(),
                gif_url: z.string(),
                landing_page_url: z.string(),
            }),
        ])
        .optional(),
});

export const campaignEmailSequence = z.object({
    contact_id: z.string(),
    persona: buyerPersona,
    emails: z.array(emailWithQualityScore),
});

export type CampaignEmailSequence = z.infer<typeof campaignEmailSequence>;

export const organization = z.object({
    id: z.string(),
    name: z.string(),
    website_url: z.string().nullish(),
    blog_url: z.string().nullish(),
    angellist_url: z.string().nullish(),
    linkedin_url: z.string().nullish(),
    twitter_url: z.string().nullish(),
    facebook_url: z.string().nullish(),
    primary_phone: z
        .object({
            number: z.string().nullish(),
            source: z.string().nullish(),
            sanitized_number: z.string().nullish(),
        })
        .nullish(),
    languages: z.array(z.string()).nullish(),
    alexa_ranking: z.number().nullish(),
    phone: z.string().nullish(),
    linkedin_uid: z.string().nullish(),
    founded_year: z.number().nullish(),
    publicly_traded_symbol: z.string().nullish(),
    publicly_traded_exchange: z.string().nullish(),
    logo_url: z.string().nullish(),
    crunchbase_url: z.string().nullish(),
    primary_domain: z.string().nullish(),
    sanitized_phone: z.string().nullish(),
    owned_by_organization_id: z.string().nullish(),
    intent_strength: z.number().nullish(),
    show_intent: z.boolean().nullish(),
    has_intent_signal_account: z.boolean().nullish(),
    intent_signal_account: z.any().nullish(),
});

export type Organization = z.infer<typeof organization>;

export const organizationWithAccountFitAnalysis = organization.extend({
    account_fit_analysis: z
        .union([
            z.object({
                status: z
                    .literal(genericStatus.Values.Loading)
                    .or(z.literal(genericStatus.Values.Error)),
                error_message: z.string().optional(),
            }),
            z.object({
                status: z.literal(genericStatus.Values.Success),
                score: z
                    .number()
                    .describe(
                        "The score of the account fit analysis. From 0 to 100",
                    ),
                description: z
                    .string()
                    .describe(
                        "The description of why this company is a good match",
                    ),
                signals_matched: z
                    .array(z.string())
                    .describe("The criteria that were matched"),
                reason: z.string().optional().describe("Reason for the match"),
                approved: z
                    .boolean()
                    .optional()
                    .describe("Whether the company was approved"),
            }),
        ])
        .optional(),
});

export type OrganizationWithAccountFitAnalysis = z.infer<
    typeof organizationWithAccountFitAnalysis
>;

export const enableEmailPromptIds = z.object({
    initial_email: z.array(z.string()).optional(),
    first_follow_up: z.array(z.string()).optional(),
    second_follow_up: z.array(z.string()).optional(),
    good_bye_email: z.array(z.string()).optional(),
});
export type EnabledEmailPromptIds = z.infer<typeof enableEmailPromptIds>;

export const campaignMetadata = z.object({
    feedback: z
        .array(
            z.object({
                feedback: z.string(),
                emails: z.array(campaignEmailSequence),
            }),
        )
        .optional(),
    personaCountTracker: z.record(z.string(), z.number()).optional(),
    organizationQueryCount: z
        .array(z.record(z.string(), z.number()))
        .optional(),
    account_organization_offset: z
        .number()
        .nullable()
        .optional()
        .describe(
            "Offset for campaign_organizations table tracking which orgs have been used",
        ),
    queuedUntil: z.string().nullish(),
    queuedMessageId: z.string().nullish(),
    wizard: z.object({
        visitedSteps: z.array(z.string()).default([]),
        lastVisitedStep: z.string().default("intro"),
        reviewNoteShown: z.boolean().optional(),
        steps: z.object({
            emails: z.object({
                status: genericStatus.describe(
                    "Are the emails in the from generating or not",
                ),
                emailSequences: z.array(campaignEmailSequence),
                progress: z
                    .object({
                        current: z.number(),
                        total: z.number(),
                        lastUpdated: z.string(),
                        currentPersona: z.number().optional(),
                        totalPersonas: z.number().optional(),
                    })
                    .optional(),
            }),
            leadFitAnalysis: z.object({
                status: genericStatus.describe(
                    "Are the account fit analysis in the from generating or not",
                ),
                leads: z.array(
                    z.object({
                        id: z.string(),
                        name: z.string(),
                        email: z.string().nullable().optional(),
                        country: z.string().nullable().optional(),
                        company_size: z.string().nullable().optional(),
                        title: z.string().nullable().optional(),
                        company_name: z.string().optional(),
                        lead_fit_analysis: z
                            .object({
                                status: genericStatus,
                                score: z.number().optional(),
                                description: z.string().optional(),
                                signals_matched: z.array(z.string()).optional(),
                            })
                            .optional(),
                    }),
                ),
                signals: z.array(z.string()),
                leadsCount: z
                    .string()
                    .default("50")
                    .describe("Number of leads to analyze"),
            }),
            accountFitAnalysis: z.object({
                status: genericStatus.describe(
                    "Are the account fit analysis in the from generating or not",
                ),
                companies: z.array(organizationWithAccountFitAnalysis),
            }),
            buyerPersonas: z.object({
                status: genericStatus,
            }),
            video: z.object({
                preview: z.union([
                    z.object({
                        status: z.literal(genericStatus.Values.Loading),
                        campaignVideoId: z.string(),
                    }),
                    z.object({
                        status: z
                            .literal(genericStatus.Values.Error)
                            .or(z.literal(genericStatus.Values.Ready)),
                    }),
                    z.object({
                        status: z.literal(genericStatus.Values.Success),
                        campaignVideoId: z.string(),
                        landingPageUrl: z.string(),
                    }),
                ]),
            }),
            abTesting: z.object({
                preview: z.record(
                    z.string().describe("The id of the test prompt"),
                    z.union([
                        z.object({
                            status: z.literal(genericStatus.Values.Loading),
                            email: emailWithQualityScore,
                        }),
                        z.object({
                            status: genericStatus.exclude([
                                genericStatus.Values.Success,
                                genericStatus.Values.Loading,
                            ]),
                        }),
                        z.object({
                            status: z.literal(genericStatus.Values.Success),
                            email: emailWithQualityScore,
                        }),
                        z.record(
                            z.string().describe("The job title"),
                            z.union([
                                z.object({
                                    status: z.literal(
                                        genericStatus.Values.Loading,
                                    ),
                                    email: emailWithQualityScore,
                                }),
                                z.object({
                                    status: genericStatus.exclude([
                                        genericStatus.Values.Success,
                                        genericStatus.Values.Loading,
                                    ]),
                                }),
                                z.object({
                                    status: z.literal(
                                        genericStatus.Values.Success,
                                    ),
                                    email: emailWithQualityScore,
                                }),
                            ]),
                        ),
                    ]),
                ),
            }),
            responseHandling: z
                .object({
                    rules: z.array(responseHandlingRule).optional(),
                    enableResponseHandling: z.boolean().optional(),
                })
                .optional(),
            linkedinsequence: z
                .object({
                    workflowId: z.string().optional(),
                })
                .optional(),
        }),
    }),
});

export type CampaignMetadata = z.infer<typeof campaignMetadata>;

export const campaignRow = z.object({
    id: z.string().describe("The ID of the campaign"),
    workspace_id: z.string().describe("The workspace ID of the campaign owner"),
    created_at: z
        .string()
        .describe("The date and time the campaign was created"),
    name: z.string().describe("The name of the campaign"),
    offer: z
        .tuple([campaignOffer, campaignOffer, campaignOffer, campaignOffer])
        .transform((offer) => {
            if (offer.length !== 4) {
                const emptyOffer = {
                    details: "",
                    cta_text: null,
                    cta_url: null,
                } as CampaignOffer;

                return Array(4)
                    .fill(0)
                    .map((_, i) => {
                        if (offer[i]) {
                            const offerItem = offer[i] as CampaignOffer;
                            return {
                                details: offerItem.details || "",
                                cta_text: offerItem.cta_text || null,
                                cta_url: offerItem.cta_url || null,
                                benefits: offerItem.benefits || null,
                                social_proof: offerItem.social_proof || null,
                                speaker_information:
                                    offerItem.speaker_information || null,
                                event_location_and_timing:
                                    offerItem.event_location_and_timing || null,
                                event_information:
                                    offerItem.event_information || null,
                                embed_image_url:
                                    offerItem.embed_image_url || null,
                                attach_file_url:
                                    offerItem.attach_file_url || null,
                                buyer_personas: offerItem.buyer_personas || [],
                                social_proof_points:
                                    offerItem.social_proof_points || null,
                                description: offerItem.description || null,
                            };
                        }
                        return emptyOffer;
                    });
            }
            return offer;
        })
        .describe("Array of 4 campaign offers"),
    account_fit_analysis: campaignAccountFitAnalysis.nullable(),
    pitch_video_url: z
        .string()
        .nullable()
        .describe("The url of the pitch video"),
    intro_video_url: z
        .string()
        .nullable()
        .describe("The url of the intro video"),
    video_landing_page_id: z
        .string()
        .nullable()
        .describe("The id of the video landing page"),
    add_video_to_emails: z
        .tuple([z.boolean(), z.boolean(), z.boolean(), z.boolean()])
        .nullable()
        .describe("Which emails to add the video to"),
    status: campaignStatus.describe("The status of the campaign"),
    metadata: campaignMetadata.describe(
        "The metadata of the campaign. Usually used for keeping the state of the form",
    ),
    updated_at: z
        .string()
        .describe("The date and time the campaign was last updated"),
    url_submitted: z
        .string()
        .nullable()
        .describe("The original URL submitted to generate the campaign"),
    recipient_timezone: campaignRecipientTimezoneSetting.describe(
        "The timezone settings that will be used to decide when to send emails",
    ),
    type: campaignType.describe("Describes the campaign Type"),
    exclude_leads_from_campaign_ids: z
        .array(z.string())
        .nullable()
        .describe(
            "These people will be excluded when getting leads for this campaign",
        ),
    campaign_owners: z
        .array(z.string())
        .describe(
            "Describe these people will be notified of any positive response",
        ),
    started_at: z
        .string()
        .nullable()
        .describe("Date of launching the campaign"),
    ended_at: z.string().nullable().describe("Date of completing the campaign"),
    sending_schedule: z
        .array(weekday)
        .describe("The days of the week to send emails"),
    enabled_prompt_ids: enableEmailPromptIds
        .nullable()
        .describe(
            "Object with prompt categories as keys and array of prompt IDs as values",
        ),
    lead_info: campaignLeadInfo,
    lead_count: z
        .number()
        .describe("The number of leads to use for the campaign"),
    auto_purchase_bundle_credit: z
        .boolean()
        .describe(
            "If marked true, bundle credits will be auto purchased if any of the credit goes below 10%.",
        ),
    credit_limit: z
        .number()
        .nullable()
        .default(40)
        .transform((val) => (val === null ? 40 : val))
        .describe("The number of credits to use for the campaign"),
    auto_purchased_credits: z
        .number()
        .default(0)
        .describe(
            "The number of credits already auto-purchased for this campaign",
        ),
    account_quantity: z
        .number()
        .nullable()
        .describe("The number of account to use for the campaign"),
    performance_tracking_enabled: z
        .boolean()
        .default(true)
        .describe("Whether performance tracking is enabled for this campaign"),
    unsubscribe_type: unsubscribeType.describe(
        "The type of unsubscribe mechanism to use",
    ),
    deep_research_enabled: z.boolean().default(true),
    freeform_target_audience: z
        .string()
        .nullable()
        .describe("Target audience for freeform campaigns"),
    freeform_sample_subject: z
        .string()
        .nullable()
        .describe("Sample email subject for freeform campaigns"),
    freeform_sample_body: z
        .string()
        .nullable()
        .describe("Sample email body for freeform campaigns"),
    freeform_context_description: z
        .string()
        .nullable()
        .describe("Context description for freeform campaigns"),
    is_freeform_campaign: z
        .boolean()
        .default(false)
        .describe("Whether this is a freeform campaign"),
    pause_reason: z
        .string()
        .nullable()
        .describe("Reason why the campaign was paused"),
    custom_signature: z
        .string()
        .nullable()
        .describe("Custom signature for the campaign"),
    email_count_per_lead: z
        .number()
        .default(4)
        .describe("Number of emails to send per lead"),
    day_count_between_emails: z
        .number()
        .default(2)
        .describe("Days to wait between emails in sequence"),
    enable_email_ramp_up: z
        .boolean()
        .default(true)
        .describe("Whether to enable email ramp-up for this campaign"),
    intent_config: intentConfigSchema
        .nullable()
        .optional()
        .describe("Configuration for LINKEDIN_INTENT_SEARCH campaigns"),
    safety_paused_until: z
        .string()
        .nullable()
        .optional()
        .describe("Timestamp until which a safety pause remains active"),
});

export const campaignInsert = campaignRow.partial({
    id: true,
    created_at: true,
    lead_count: true,
    recipient_timezone: true,
    status: true,
    updated_at: true,
    intro_video_url: true,
    pitch_video_url: true,
    url_submitted: true,
    type: true,
    campaign_owners: true,
    exclude_leads_from_campaign_ids: true,
    video_landing_page_id: true,
    started_at: true,
    ended_at: true,
    enabled_prompt_ids: true,
    account_fit_analysis: true,
    auto_purchase_bundle_credit: true,
    credit_limit: true,
    auto_purchased_credits: true,
    performance_tracking_enabled: true,
    unsubscribe_type: true,
    deep_research_enabled: true,
    freeform_target_audience: true,
    freeform_sample_subject: true,
    freeform_sample_body: true,
    freeform_context_description: true,
    is_freeform_campaign: true,
    pause_reason: true,
    email_count_per_lead: true,
    day_count_between_emails: true,
    enable_email_ramp_up: true,
    intent_config: true,
    safety_paused_until: true,
});

export const campaignUpdate = campaignRow.partial();

export type CampaignRow = z.infer<typeof campaignRow>;
export type CampaignInsert = z.infer<typeof campaignInsert>;
export type CampaignUpdate = z.infer<typeof campaignUpdate>;

export const campaignRowWithSellerPersonas = campaignRow
    .omit({
        metadata: true,
    })
    .extend({
        seller_personas: z.array(sellerPersonaRow.pick({ id: true })),
        metadata: z.object({
            wizard: campaignMetadata.shape.wizard,
        }),
    });

export type CampaignRowWithSellerPersonas = z.infer<
    typeof campaignRowWithSellerPersonas
>;

export const campaignRowLightweight = campaignRow
    .pick({
        id: true,
        workspace_id: true,
        name: true,
        status: true,
        type: true,
        created_at: true,
        updated_at: true,
        lead_count: true,
        started_at: true,
        ended_at: true,
        sending_schedule: true,
        pause_reason: true,
        performance_tracking_enabled: true,
        metadata: true,
        intent_config: true,
        safety_paused_until: true,
    })
    .extend({
        seller_personas: z.array(sellerPersonaRow.pick({ id: true })),
        metadata: z.object({
            wizard: campaignMetadata.shape.wizard,
        }),
    });

export type CampaignRowLightweight = z.infer<typeof campaignRowLightweight>;

export const campaignWithStats = z.object({
    campaign_id: z.string().describe("The id of the campaign"),
    emails_sent: z
        .number()
        .describe("The number of emails sent in the campaign"),
    planned_emails: z
        .number()
        .describe("The number of emails left to send in the campaign"),
    opens: z.number().describe("The number of emails opened in the campaign"),
    open_rate: z.number().describe("The email open rate in the campaign"),
    replies: z.number().describe("The number of replies in the campaign"),
    reply_rate: z.number().describe("The reply rate in the campaign"),
    warm_replies: z
        .number()
        .describe("The number of positively responded emails in the campaign"),
    warm_reply_rate: z
        .number()
        .describe("The positive response rate in the campaign"),
    link_clicks: z
        .number()
        .describe("The number of link clicks in the campaign"),
    click_rate: z.number().describe("The click rate in the campaign"),
    unsubscribes: z
        .number()
        .describe("The number of unsubscribed emails in the campaign"),
    unsubscribe_rate: z
        .number()
        .describe("The unsubscribe rate in the campaign"),
    bounces: z.number().describe("The number of email bounces in the campaign"),
    bounce_rate: z.number().describe("The email bounce rate in the campaign"),
    video_emails_sent: z
        .number()
        .describe("The number of video emails sent in the campaign"),
    videos_clicked: z
        .number()
        .describe("The number of videos clicked in the campaign"),
    video_click_rate: z
        .number()
        .describe("The rate of video clicks as a percentage"),
    videos_watched: z
        .number()
        .describe("The number of videos watched in the campaign"),
    video_watch_rate: z
        .number()
        .describe("The rate of video watches as a percentage"),
    video_clicked_to_watched_rate: z
        .number()
        .describe("The ratio of clicks to watches"),
});

export type CampaignWithStats = z.infer<typeof campaignWithStats>;

export const enhancedCampaignWithStats = campaignWithStats.extend({
    // Enhanced contact statistics
    total_leads: z
        .number()
        .describe(
            "Total leads we are reaching out to as part of this campaign",
        ),
    leads_yet_to_enrich: z
        .number()
        .describe("Number of leads for whom we are yet to enrich"),
    leads_already_enriched: z
        .number()
        .describe("Number of leads we have already enriched"),
    risky_email_enrichments: z
        .number()
        .describe("Total risky email enrichments so far (no send)"),
    normal_email_enrichments: z
        .number()
        .describe("Total normal email enrichments so far (will be sent)"),
    leads_got_first_email: z
        .number()
        .describe("Number of leads who got first email"),
    leads_got_second_email: z
        .number()
        .describe("Number of leads who got second email"),
    leads_got_third_email: z
        .number()
        .describe("Number of leads who got third email"),
    leads_got_fourth_email: z
        .number()
        .describe("Number of leads who got fourth email"),
    leads_stopped_campaigns: z
        .number()
        .describe("Number of leads who completed the full campaign sequence"),
    leads_skipped: z
        .number()
        .describe(
            "Number of leads that are skipped due to no email, error or risky email",
        ),
    // Account-based metrics
    account_quantity: z
        .number()
        .describe("Target number of accounts for this campaign"),
    total_accounts_reached: z
        .number()
        .describe(
            "Total accounts reached (distinct domains that have received at least one email)",
        ),
    accounts_with_1_email: z
        .number()
        .describe("Number of accounts that received exactly 1 email"),
    accounts_with_2_emails: z
        .number()
        .describe("Number of accounts that received exactly 2 emails"),
    accounts_with_3_emails: z
        .number()
        .describe("Number of accounts that received exactly 3 emails"),
    accounts_with_4_emails: z
        .number()
        .describe("Number of accounts that received 4 or more emails"),
    accounts_with_opens: z
        .number()
        .describe("Number of accounts with at least one open event"),
    accounts_with_clicks: z
        .number()
        .describe("Number of accounts with at least one click event"),
    accounts_with_replies: z
        .number()
        .describe("Number of accounts with at least one reply event"),
    accounts_with_warm_replies: z
        .number()
        .describe(
            "Number of accounts with at least one warm (positive) reply event",
        ),
    accounts_with_cold_replies: z
        .number()
        .describe(
            "Number of accounts with at least one cold (negative) reply event",
        ),
    accounts_with_bounces: z
        .number()
        .describe("Number of accounts with at least one bounce event"),
    accounts_with_unsubscribes: z
        .number()
        .describe("Number of accounts with at least one unsubscribe event"),
    accounts_in_progress: z
        .number()
        .describe(
            "Number of accounts with at least one lead in progress (not all completed/skipped/not started)",
        ),
    accounts_completed: z
        .number()
        .describe(
            "Number of accounts where all leads have completed the campaign",
        ),
    accounts_skipped: z
        .number()
        .describe(
            "Number of accounts where all leads have been skipped (error/risky/etc.)",
        ),
    accounts_not_started: z
        .number()
        .describe(
            "Number of accounts where leads have not started the campaign",
        ),
    accounts_with_leads_already_enriched: z
        .number()
        .describe(
            "Number of accounts that have at least one lead that has been enriched",
        ),
    accounts_with_leads_skipped: z
        .number()
        .describe(
            "Number of accounts that have at least one lead that has been skipped",
        ),
    leads_discovered: z
        .number()
        .describe("Number of leads that have been discovered"),
    accounts_with_leads_in_progress: z
        .number()
        .describe(
            "Number of accounts that have at least one lead that is in progress",
        ),
    accounts_with_leads_completed: z
        .number()
        .describe(
            "Number of accounts that have at least one lead that has been completed",
        ),
    accounts_with_leads_discovered: z
        .number()
        .describe(
            "Number of accounts that have at least one lead that has been discovered",
        ),
});

export type EnhancedCampaignWithStats = z.infer<
    typeof enhancedCampaignWithStats
>;

const LINKEDIN_CAMPAIGN_TYPES: Set<CampaignType> = new Set([
    campaignType.Values["LinkedIn"],
    campaignType.Values["LinkedIn Basic Search"],
    campaignType.Values["LinkedIn Sales Navigator"],
    campaignType.Values["LinkedIn CSV Upload"],
    campaignType.Values["LinkedIn Post Engagement"],
]);

export function isLinkedInCampaignType(type: CampaignType): boolean {
    return LINKEDIN_CAMPAIGN_TYPES.has(type);
}

export function isIntentCampaign(type: CampaignType): boolean {
    return type === campaignType.Values.LINKEDIN_INTENT_SEARCH;
}

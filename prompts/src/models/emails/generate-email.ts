import {
    campaignOffer,
    campaignType,
    companyDetailsRow,
    contactRow,
    sellerPersonaRow,
} from "@reachpilot-ai/db";
import { z } from "zod";

export const ChannelType = {
    EMAIL: "email",
    LINKEDIN: "linkedin",
} as const;

export const LLMType = {
    OPENAI: "openai",
    GEMINI: "gemini",
    PERPLEXITY: "perplexity",
} as const;
export type ChannelType = (typeof ChannelType)[keyof typeof ChannelType];
export type LLMType = (typeof LLMType)[keyof typeof LLMType];

export const generateEmailOptions = z.object({
    campaign_type: campaignType.describe("The type of campaign"),
    company: z.object({
        company_name: z.string().nullable().describe("The name of the company"),
        company_url: z
            .string()
            .nullable()
            .describe("The URL of the company's website"),
        campaign_offer: z.object({
            description: z
                .string()
                .nullish()
                .describe(
                    "A brief description of the reason for this campaign",
                ),
            social_proof_points: z
                .array(z.string())
                .nullish()
                .describe(
                    "Up to 3 social proof points supporting the campaign's credibility",
                ),
            offer: z
                .string()
                .describe(
                    "4 to 5 sentences of text that clearly succinctly describes the offer, the pain point the offer solves for the users, what they'll miss out if they don't take the offer without being pushy or salesy",
                ),
            benefits: z
                .string()
                .nullish()
                .describe("The benefits of the campaign's offer to others"),
            social_proof: z
                .string()
                .nullish()
                .describe("The social proof of the campaign's offer"),
            cta_text: z
                .string()
                .nullish()
                .describe("The call to action text for the company"),
            cta_url: z
                .string()
                .nullish()
                .describe("The call to action URL for the company"),
        }),
    }),
    lead: contactRow.describe("The lead to send the emails to"),
    buyer_persona: campaignOffer.shape.buyer_personas.element.describe(
        "The persona to target with the campaign",
    ),
    seller_persona: sellerPersonaRow,
    companyDetail: companyDetailsRow.nullish(),
    subject_prompt: z
        .string()
        .describe(
            "The subject prompt to use for generating the email that will be used for the feedback loop",
        ),
    body_prompt: z
        .string()
        .describe(
            "The body prompt to use for generating the email that will be used for the feedback loop",
        ),
    add_cta: z
        .boolean()
        .optional()
        .describe(
            "Whether to add a call to action link with its text to the email",
        ),
    has_personalized_video: z
        .boolean()
        .describe(
            "If true, the prompt should naturally mention the attached personalized video",
        ),
    recipient_traits: z
        .object({
            challenges: z
                .array(z.string())
                .describe(
                    "Research-backed challenges of the recipient's role. Each challenge must be 2-3 lines long and include: specific industry statistics or survey data (e.g., '73% of CTOs report...'), concrete financial impact or time costs (e.g., 'costing companies an average of $2.4M annually'), industry-specific technical details or process inefficiencies, references to recent trends or regulatory changes, and real-world examples where possible. NEVER use generic phrases like 'ensuring security' - always provide specific, measurable challenges with supporting data.",
                ),
            solutions: z
                .array(z.string())
                .describe(
                    "Research-backed solutions to the recipient's role challenges. Each solution must be 2-3 lines long and include: specific features or capabilities of the company's product/service, quantified benefits (e.g., '30% reduction in processing time', '99.9% uptime guarantee'), ROI projections or cost savings with specific numbers, technical specifications or integration capabilities, and customer success metrics or benchmark comparisons. NEVER use generic phrases like 'enterprise-grade features' - always provide specific, quantifiable solutions with concrete benefits.",
                ),
            tantalizing_offers: z
                .array(z.string())
                .describe(
                    "Compelling offers targeting the recipient's role. Each offer must be 2-3 lines long and include: specific value propositions with concrete numbers (e.g., 'Free security audit worth $5,000'), time-sensitive elements with specific deadlines or limited availability, exclusive access to tools, reports, or consultations not publicly available, personalized assessments or benchmarking against industry standards, and free trials, pilots, or proof-of-concept projects with specific scope. NEVER use generic phrases like 'exclusive access to latest features' - always provide specific, valuable offers with clear monetary or time value.",
                ),
        })
        .optional(),
    email_number: z
        .number()
        .optional()
        .default(1)
        .describe(
            "The position of the email in the sequence (1=initial, 2=first follow-up, 3=second follow-up, 4=final email)",
        ),
    channel_type: z
        .enum([ChannelType.EMAIL, ChannelType.LINKEDIN])
        .describe(
            "The type of channel to generate content for - email or LinkedIn message",
        ),
    use_literal_template: z
        .boolean()
        .optional()
        .default(false)
        .describe(
            "When true, output the body_prompt template exactly as written, only replacing variables like {{first_name}} with actual recipient data",
        ),
});

export type GenerateEmailOptions = z.infer<typeof generateEmailOptions>;

export const generateEmailSchema = {
    input: z.object({
        offer_description: z.string(),
        offer_benefits: z.string(),
        offer_social_proofs: z.string(),

        recipient_first_name: z.string(),
        recipient_title: z.string(),
        recipient_company: z.string(),
        recipient_headline: z.string(),

        sender_company: z.string(),
        sender_name: z.string(),
        sender_title: z.string(),

        solutions: z.string(),
        tantalizing_offers: z.string(),
        challenges: z.string(),

        cta_text: z.string(),
        cta_url: z.string(),

        subject_prompt: z.string(),
        body_prompt: z.string(),

        spam_words: z.string(),

        // Research insights from Perplexity
        research_insight: z.string(),
        research_opener: z.string(),
        research_confidence: z.string(),
    }),
    output: z.object({
        subject: z.string().describe("The email subject line"),
        body_text: z.string().describe("The email body in plain text format"),
        body_html: z.string().describe("The email body in HTML format"),
        message_text: z
            .string()
            .describe("The LinkedIn message text (for LinkedIn messages)"),
    }),
};

export type GenerateEmailInput = z.infer<typeof generateEmailSchema.input>;
export type GenerateEmailOutput = z.infer<typeof generateEmailSchema.output>;

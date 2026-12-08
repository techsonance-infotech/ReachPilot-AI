import { z } from "zod";
import { emailPsychology, responseType } from "@reachpilot-ai/db";
import { emailQualityScore } from "./email";

export const sellerPersonaFromLLM = z.object({
    title: z.string().describe("The job title of the persona"),
    name: z.string().describe("The name of the persona"),
    company_name: z
        .string()
        .describe("The example company name of the persona"),
    responsibilities: z
        .array(z.string())
        .describe(
            "The responsibilities of the persona, i.e. what they do in their job day-to-day",
        ),
    goals: z
        .array(z.string())
        .describe("The goals of the persona in their job"),
    signature_text: z
        .string()
        .nullable()
        .describe(
            "The email signature for the seller, in text format. Do not include the email address of the persona.",
        ),
    signature_html: z
        .string()
        .describe(
            "The email signature for the seller, in HTML format. Do not include the email address of the persona.",
        ),
    email_psychology: z
        .array(emailPsychology)
        .nullable()
        .describe("The psychology traits this seller uses in emails"),
});
export type SellerPersonaFromLLM = z.infer<typeof sellerPersonaFromLLM>;

export const sellerPersonaForLLM = z.object({
    title: z.string().nullable().describe("The job title of the persona"),
    name: z.string().nullable().describe("The name of the persona"),
    photo_url: z.string().nullable().describe("The photo url of the persona"),
    company_url: z.string().nullable().describe("The url of company website"),
    company_phone_number: z
        .string()
        .nullable()
        .describe("The phone number of company"),
    tone: z.string().nullable().describe("The tone of the persona"),
    product_description: z
        .string()
        .nullable()
        .describe("The description of the company product"),
    meeting_url: z.string().nullable().describe("The meeting url"),
    linkedin_url: z
        .string()
        .nullable()
        .describe("The linkedin url of the persona")
        .optional(),
    company_name: z
        .string()
        .nullable()
        .describe("The example company name of the persona"),
    responsibilities: z
        .array(z.string())
        .nullable()
        .describe(
            "The responsibilities of the persona, i.e. what they do in their job day-to-day",
        ),
    goals: z
        .array(z.string())
        .nullable()
        .describe("The goals of the persona in their job"),
    signature_text: z
        .string()
        .describe(
            "The email signature for the seller, in text format. Do not include the email address of the persona.",
        ),
    signature_html: z
        .string()
        .describe(
            "The email signature for the seller, in HTML format. Do not include the email address of the persona.",
        ),
    email_psychology: z
        .array(emailPsychology)
        .nullable()
        .describe("The psychology traits this seller uses in emails"),
});
export type SellerPersonaForLLM = z.infer<typeof sellerPersonaForLLM>;

export const buyerPersonaFromLLM = z.object({
    title: z.string().describe("The job title of the persona"),
    name: z.string().describe("The name of the persona"),
    company_name: z
        .string()
        .describe("The example company name of the persona"),
    challenges: z
        .array(z.string())
        .describe("The challenges faced by the persona in their job"),
});
export type BuyerPersonaFromLLM = z.infer<typeof buyerPersonaFromLLM>;

export const buyerPersonaForLLM = z.object({
    title: z.string().nullable().describe("The job title of the persona"),
    name: z.string().nullable().describe("The name of the persona"),
    challenges: z
        .array(z.string())
        .nullable()
        .describe("The challenges faced by the persona in their job"),
    company_name: z
        .string()
        .nullable()
        .describe("The example company name of the persona"),
});
export type BuyerPersonaForLLM = z.infer<typeof buyerPersonaForLLM>;

export const companyFromLLM = z.object({
    company_name: z.string().describe("The name of the company"),
    company_url: z.string().describe("The URL of the company's website"),
    seller_personas: z
        .array(sellerPersonaFromLLM)
        .describe(
            "A list of the seller personas for the company. You will have to make up the names, but make sure their traits such as title, responsibilities, etc. relate to the company.",
        ),
    campaign_offer: z.object({
        offer: z
            .string()
            .describe(
                "4 to 5 sentences of text that clearly succinctly describes the offer, the pain point the offer solves for the users, what they'll miss out if they don't take the offer without being pushy or salesy",
            ),
        benefits: z
            .string()
            .describe("The benefits of the campaign's offer to others"),
        social_proof: z
            .string()
            .describe("The social proof of the campaign's offer"),
        cta_text: z
            .string()
            .describe("The call to action text for the company"),
        cta_url: z.string().describe("The call to action URL for the company"),
        description: z
            .string()
            .nullable()
            .describe(
                "A research-backed, compelling 1-2 sentence description explaining why this campaign matters now, based on current industry trends, market conditions, or recent company developments",
            ),
        buyer_personas: z
            .array(
                z.object({
                    job_title: z
                        .string()
                        .describe("The job title of the buyer persona"),
                    challenges: z
                        .array(z.string())
                        .describe(
                            "Research-backed challenges faced by this persona. Each challenge must be 2-3 lines long and include: specific industry statistics or survey data (e.g., '73% of CTOs report...'), concrete financial impact or time costs (e.g., 'costing companies an average of $2.4M annually'), industry-specific technical details or process inefficiencies, references to recent trends or regulatory changes, and real-world examples where possible. NEVER use generic phrases like 'ensuring security' - always provide specific, measurable challenges with supporting data.",
                        ),
                    solutions: z
                        .array(z.string())
                        .describe(
                            "Research-backed solutions that address the challenges. Each solution must be 2-3 lines long and include: specific features or capabilities of the company's product/service, quantified benefits (e.g., '30% reduction in processing time', '99.9% uptime guarantee'), ROI projections or cost savings with specific numbers, technical specifications or integration capabilities, and customer success metrics or benchmark comparisons. NEVER use generic phrases like 'enterprise-grade features' - always provide specific, quantifiable solutions with concrete benefits.",
                        ),
                    tantalizing_offers: z
                        .array(z.string())
                        .describe(
                            "Compelling offers targeting this persona. Each offer must be 2-3 lines long and include: specific value propositions with concrete numbers (e.g., 'Free security audit worth $5,000'), time-sensitive elements with specific deadlines or limited availability, exclusive access to tools, reports, or consultations not publicly available, personalized assessments or benchmarking against industry standards, and free trials, pilots, or proof-of-concept projects with specific scope. NEVER use generic phrases like 'exclusive access to latest features' - always provide specific, valuable offers with clear monetary or time value.",
                        ),
                }),
            )
            .nullable()
            .describe(
                "Buyer personas with their job titles, research-backed challenges, quantified solutions, and valuable offers",
            ),
        social_proof_points: z
            .array(z.string())
            .nullable()
            .describe(
                "Research-backed social proof points supporting the campaign's credibility. Each social proof point must be 2-3 lines long and include: specific customer names or recognizable company logos/brands, quantified results or metrics (e.g., '40% increase in revenue', '2,000+ customers'), industry awards, certifications, or recognition with specific details, customer testimonials with specific outcomes and attribution, and market positioning or competitive advantages with supporting data. NEVER use generic phrases like 'trusted by thousands of organizations' - always provide specific, verifiable social proof with concrete details.",
            ),
    }),
});

export type CompanyFromLLM = z.infer<typeof companyFromLLM>;

export const companyForLLM = z.object({
    company_name: z.string().nullable().describe("The name of the company"),
    company_url: z
        .string()
        .nullable()
        .describe("The URL of the company's website"),
    campaign_offer: z.object({
        offer: z
            .string()
            .nullable()
            .describe(
                "4 to 5 sentences of text that clearly succinctly describes the offer, the pain point the offer solves for the users, what they'll miss out if they don't take the offer without being pushy or salesy",
            ),
        benefits: z
            .string()
            .nullable()
            .describe("The benefits of the campaign's offer to others"),
        social_proof: z
            .string()
            .nullable()
            .describe("The social proof of the campaign's offer"),
        cta_text: z
            .string()
            .nullable()
            .describe("The call to action text for the company"),
        cta_url: z
            .string()
            .nullable()
            .describe("The call to action URL for the company"),
        description: z
            .string()
            .nullable()
            .describe("A brief description of the reason for this campaign"),
        buyer_personas: z
            .array(
                z.object({
                    job_title: z
                        .string()
                        .describe("The job title of the buyer persona"),
                    challenges: z
                        .array(z.string())
                        .describe("Challenges faced by this persona"),
                    solutions: z
                        .array(z.string())
                        .describe("Solutions that address the challenges"),
                    tantalizing_offers: z
                        .array(z.string())
                        .describe("Compelling offers targeting this persona"),
                }),
            )
            .nullable()
            .describe(
                "Buyer personas with their job titles, challenges, solutions, and offers",
            ),
        social_proof_points: z
            .array(z.string())
            .nullable()
            .describe(
                "Social proof points supporting the campaign's credibility",
            ),
    }),
});

export type CompanyForLLM = z.infer<typeof companyForLLM>;

export const leadForLLM = z.object({
    name: z.string().nullable(),
    title: z.string().nullable(),
    company_name: z.string().nullable(),
    company_website_url: z.string().nullable(),
    headline: z.string().nullable(),
    departments: z.array(z.string()).nullable(),
    subdepartments: z.array(z.string()).nullable(),
    seniority: z.string().nullable(),
    functions: z.array(z.string()).nullable(),
    city: z.string().nullable(),
    state: z.string().nullable(),
    country: z.string().nullable(),
});
export type LeadForLLM = z.infer<typeof leadForLLM>;

export const generateEmailSequenceForLLM = z.object({
    company: companyForLLM,
    lead: leadForLLM.describe("The lead to send the emails to"),
    buyer_persona: buyerPersonaForLLM.describe(
        "The persona to target with the campaign",
    ),
    seller_persona: sellerPersonaForLLM,
    additional_context: z
        .array(z.string())
        .optional()
        .describe("Additional context to include in the email sequence"),
});
export type GenerateEmailSequenceForLLM = z.infer<
    typeof generateEmailSequenceForLLM
>;

export const emailFromLLM = z.object({
    subject: z.string().describe("The subject of the email"),
    body_text: z.string().describe("The body of the email in text format"),
    body_html: z.string().describe("The body of the email in HTML format"),
    psychology: emailPsychology.describe(
        "The psychology angle chosen for the email",
    ),
});
export type EmailFromLLM = z.infer<typeof emailFromLLM>;

export const emailSequenceFromLLM = z.object({
    emails: z
        .array(emailFromLLM)
        .describe("An array of emails to send to leads"),
});
export type EmailSequenceFromLLM = z.infer<typeof emailSequenceFromLLM>;

export const emailSequenceWithQualityScoreFromLLM = z
    .array(emailFromLLM.merge(emailQualityScore))
    .describe("An array of emails to send to leads");
export type EmailSequenceWithQualityScoreFromLLM = z.infer<
    typeof emailSequenceWithQualityScoreFromLLM
>;

export const followUpEmailFromLLM = z.object({
    subject: z.string().describe("The subject of the follow-up email."),
    body_text: z
        .string()
        .describe("The body of the follow-up email in text format."),
    body_html: z
        .string()
        .describe("The body of the follow-up email in HTML format."),
});
export type FollowUpEmailFromLLM = z.infer<typeof followUpEmailFromLLM>;

export const followUpEmailWithQualityScoreFromLLM =
    followUpEmailFromLLM.merge(emailQualityScore);
export type FollowUpEmailQualityScoreFromLLM = z.infer<
    typeof followUpEmailWithQualityScoreFromLLM
>;

export const emailSentimentFromLLM = z.object({
    email_sentiment: responseType,
    out_of_office_until: z
        .string()
        .nullable()
        .describe(
            "If the email is an out of office response and a return date is provided, set this value to that date. Make sure it is in ISO string format.",
        ),
    matched_pattern: z
        .string()
        .nullable()
        .describe(
            "The pattern in the email that was matched from the provided list of patterns",
        ),
    is_repetitive: z
        .boolean()
        .describe(
            "True if this email appears to be a repetitive or duplicate response based on thread context. This includes identical messages, very similar acknowledgments, or repeated auto-replies.",
        ),
});

export type EmailSentimentFromLLM = z.infer<typeof emailSentimentFromLLM>;

export const removeEmailSignatureLLM = {
    input: z.object({
        body_text: z.string().describe("The email in text format"),
        body_html: z.string().describe("The email in HTML format"),
    }),
    output: z.object({
        body_text: z.string().describe("The email in text format"),
        body_html: z.string().describe("The email in HTML format"),
    }),
};
export type RemoveEmailSignatureLLMInput = z.infer<
    (typeof removeEmailSignatureLLM)["input"]
>;
export type RemoveEmailSignatureLLMOutput = z.infer<
    (typeof removeEmailSignatureLLM)["output"]
>;

export const modifyEmailCtaLinkOptions = {
    input: z.object({
        bodyText: z.string().describe("The email in text format"),
        bodyHtml: z.string().describe("The email in HTML format"),
        ctaText: z.string().describe("The call to action text"),
        ctaUrl: z.string().describe("The call to action URL"),
    }),
    output: z.object({
        bodyText: z.string().describe("The email in text format"),
        bodyHtml: z.string().describe("The email in HTML format"),
    }),
};
export type ModifyEmailCtaLinkInput = z.infer<
    typeof modifyEmailCtaLinkOptions.input
>;
export type ModifyEmailCtaLinkOutput = z.infer<
    typeof modifyEmailCtaLinkOptions.output
>;

// New schemas for two-step FAQ process
export const faqSelectionFromLLM = z.object({
    selected_faq_id: z
        .string()
        .nullable()
        .describe(
            "The ID of the FAQ rule that best matches the prospect's question. Return null if no FAQ is a good match.",
        ),
    confidence_score: z
        .number()
        .min(0)
        .max(100)
        .describe(
            "Confidence score (0-100) indicating how well the selected FAQ matches the question. Use 0 if no FAQ selected.",
        ),
    reasoning: z
        .string()
        .describe(
            "Brief explanation of why this FAQ was selected or why no FAQ was a good match. Include priority considerations.",
        ),
    question_category: z
        .string()
        .describe(
            "Category of the prospect's question (e.g., 'pricing', 'technical', 'competitive', 'partnership', 'timing', 'unsubscribe')",
        ),
});

export type FAQSelectionFromLLM = z.infer<typeof faqSelectionFromLLM>;

export const faqBasedResponseFromLLM = z.object({
    subject: z.string().describe("The subject line for the response email"),
    body_text: z
        .string()
        .describe(
            "Natural, conversational response in text format that incorporates the FAQ content while addressing the specific question",
        ),
    body_html: z
        .string()
        .describe(
            "Natural, conversational response in HTML format that incorporates the FAQ content while addressing the specific question",
        ),
    personalization_elements: z
        .array(z.string())
        .describe(
            "List of personalization elements used in the response (e.g., prospect name, company, specific question context)",
        ),
    tone: z
        .string()
        .describe(
            "The tone used in the response (e.g., 'professional and helpful', 'enthusiastic', 'consultative')",
        ),
});

export type FAQBasedResponseFromLLM = z.infer<typeof faqBasedResponseFromLLM>;

import { ChatPromptTemplate } from "@langchain/core/prompts";
import {
    ChannelType,
    GenerateEmailOptions,
    GenerateEmailOutput,
    generateEmailSchema,
    LLMType,
} from "../../models/emails/generate-email";
import { generateEmailPrompt } from "../../prompts/email-generation/generate-email";
import { generateGeminiEmailPrompt } from "../../prompts/email-generation/gemini/generate-email";
import modelGemini, {
    callGemini,
    withStructuredOutputGemini,
} from "../../services/gemini";
import model, { call, withStructuredOutput } from "../../services/llm";
import perplexityPrompt from "../../services/perplexity";
import { normalizeText } from "../../utils/text-sanitizer";
import { researchRecipientAndCompany } from "./enhance-email";

// Centralized configuration for LLM provider and model used in email generation
/**
 * Provider Precedence:
 * LLM_PROVIDER takes strict precedence over EMAIL_GENERATION_LLM_PROVIDER.
 * When LLM_PROVIDER is unset, it defaults to LLMType.GEMINI ("gemini").
 */
const activeLlmProviderEnv = process.env.LLM_PROVIDER
    ? process.env.LLM_PROVIDER.toLowerCase() === "openai"
        ? LLMType.OPENAI
        : LLMType.GEMINI
    : (process.env.EMAIL_GENERATION_LLM_PROVIDER as LLMType);

export const DEFAULT_LLM_PROVIDER: LLMType =
    activeLlmProviderEnv || LLMType.GEMINI;

// Dynamic model names per provider
const DEFAULT_MODEL_BY_PROVIDER: Record<LLMType, string> = {
    [LLMType.PERPLEXITY]: "sonar",
    [LLMType.GEMINI]: process.env.GEMINI_MODEL || "gemini-3.5-flash-lite",
    [LLMType.OPENAI]: process.env.OPENAI_MODEL || "gpt-4o-mini",
};

export const DEFAULT_LLM_MODEL: string =
    process.env.GEMINI_MODEL ||
    process.env.EMAIL_GENERATION_LLM_MODEL ||
    DEFAULT_MODEL_BY_PROVIDER[DEFAULT_LLM_PROVIDER];

export function toName({
    name,
    first_name,
    last_name,
}: {
    name?: string | null;
    first_name?: string | null;
    last_name?: string | null;
} = {}) {
    if (typeof name === "string") {
        return name;
    }

    const haveFirst = typeof first_name === "string";
    const haveLast = typeof last_name === "string";

    if (haveFirst && haveLast) {
        return `${first_name} ${last_name}`;
    } else if (haveFirst) {
        return first_name;
    }

    return "";
}

export async function generateEmail(
    options: GenerateEmailOptions,
    temperature?: number,
    enhanceWithPerplexity?: boolean,
    llmType: LLMType = DEFAULT_LLM_PROVIDER,
    modelName: string = DEFAULT_LLM_MODEL,
): Promise<GenerateEmailOutput & { research_insights?: any }> {
    // Amendment 10: Disable Perplexity deep research when LLM_PROVIDER is gemini
    const effectiveProvider = (
        process.env.LLM_PROVIDER || DEFAULT_LLM_PROVIDER
    ).toLowerCase();
    if (
        effectiveProvider === "gemini" ||
        effectiveProvider === LLMType.GEMINI
    ) {
        enhanceWithPerplexity = false;
    }

    // Step 1: Research recipient and company if enhancement is requested
    let researchData = null;
    if (enhanceWithPerplexity) {
        try {
            researchData = await researchRecipientAndCompany({
                context: options,
                campaignId: (options as any).campaignId, // Pass campaign ID for caching
            });
        } catch (researchError) {
            // Research failed, proceeding without insights
        }
    }

    const getCompanyName = () => {
        const directCompanyName = options.lead.company_name;
        const orgName = options.lead.organization?.name;
        const employmentCompany =
            options.lead.employment_history?.[0]?.organization_name;

        const companyName =
            directCompanyName || orgName || employmentCompany || "";

        // Debug logging for the specific issue
        if (!companyName && options.email_number && options.email_number > 1) {
            console.warn(
                `Missing company name for follow-up email ${options.email_number}:`,
                {
                    leadId: options.lead.id,
                    directCompanyName,
                    orgName,
                    employmentCompany,
                    emailNumber: options.email_number,
                },
            );
        }

        return companyName;
    };

    // Step 2: Prepare data for the new prompt structure
    const data = {
        // Recipient information
        recipient_first_name: options.lead.first_name || "",
        recipient_title: options.lead.title || "",
        recipient_company: getCompanyName(),
        recipient_headline: options.lead.headline || "",

        // Sender information
        sender_name: options.seller_persona.name,
        sender_title: options.seller_persona.title,
        sender_company: options.seller_persona.company_name,

        // Buyer/Recipient persona
        persona_title: options.lead.title || "",
        persona_challenges:
            options?.recipient_traits?.challenges
                ?.map(
                    (challenge, index) =>
                        `challenge ${index + 1}: ${challenge}`,
                )
                .join("\n") || "",
        persona_solutions:
            options?.recipient_traits?.solutions
                ?.map((solution, index) => `solution ${index + 1}: ${solution}`)
                .join("\n") || "",
        persona_offers:
            options?.recipient_traits?.tantalizing_offers
                ?.map((offer, index) => `offer ${index + 1}: ${offer}`)
                .join("\n") || "",

        // Seller context
        offer_details: JSON.stringify({
            description: options.company.campaign_offer.description,
            benefits: options.company.campaign_offer.benefits,
            social_proof: options.company.campaign_offer.social_proof_points,
            cta_text: options.add_cta
                ? options.company.campaign_offer.cta_text
                : "",
            cta_url: options.add_cta
                ? options.company.campaign_offer.cta_url
                : "",
        }),

        // Prompts
        subject_prompt: options.subject_prompt,
        body_prompt: options.body_prompt,
        // Add research insights to the data
        research_insight: researchData?.best_insight || "",
        research_opener: researchData?.email_opener || "",
        research_confidence: researchData?.confidence_level || "low",
    };

    const channelType = options.channel_type;
    const promptTemplate =
        llmType === LLMType.GEMINI
            ? generateGeminiEmailPrompt(
                  channelType,
                  options.has_personalized_video,
                  options.email_number,
                  options.use_literal_template,
              )
            : generateEmailPrompt(
                  channelType,
                  options.has_personalized_video,
                  options.email_number,
                  options.use_literal_template,
              );
    const prompt = ChatPromptTemplate.fromMessages(promptTemplate);

    try {
        let result;
        if (llmType === LLMType.PERPLEXITY) {
            // Use Perplexity directly
            const perplexityResult = await perplexityPrompt({
                promptTemplate: prompt,
                data: data as Record<string, string>,
                schema: generateEmailSchema.output,
                options: {
                    temperature: temperature ?? 0.3,
                    max_tokens: 1000,
                    return_citations: false,
                },
                modelName: modelName,
            });
            result = perplexityResult.data;
        } else if (llmType === LLMType.GEMINI) {
            // Use Gemini
            const llm = withStructuredOutputGemini({
                chat: modelGemini(temperature ?? 0.3, modelName),
                schema: generateEmailSchema.output,
                name:
                    channelType === ChannelType.LINKEDIN
                        ? "linkedin_message"
                        : "email",
            });
            result = await callGemini(prompt, llm, data);
        } else {
            // Use OpenAI
            const llm = withStructuredOutput({
                chat: model(temperature ?? 0.3, modelName),
                schema: generateEmailSchema.output,
                name:
                    channelType === ChannelType.LINKEDIN
                        ? "linkedin_message"
                        : "email",
            });
            result = await call(prompt, llm, data);
        }

        // Logs for email generation prompt and response
        // Remove the below comment to debug email generation prompt and response
        // {
        //     // Log the prompt that will be sent to LLM
        //     console.log(
        //         "===================== START OF EMAIL GENERATION =====================",
        //     );
        //     console.log("LLM ===> ", llmType);
        //     console.log("MODEL ===> ", modelName);
        //     const promptRequest = await prompt.formatMessages(
        //         data as Record<string, string>,
        //     );
        //     const promptLogData = {
        //         recipientEmail: options.lead.email,
        //         prompt: promptRequest.map((msg) => ({
        //             role: msg.getType(),
        //             content: msg.content,
        //         })),
        //     };

        //     console.log(
        //         "\n\n  EMAIL GENERATION PROMPT ===> ",
        //         JSON.stringify(promptLogData, null, 2),
        //     );

        //     // Log the response from LLM
        //     const responseLogData = {
        //         llmProvider: llmType,
        //         modelName: modelName,
        //         recipientEmail: options.lead.email,
        //         response: result,
        //     };

        //     console.log(
        //         "\n\n EMAIL GENERATION LLM RESPONSE ===> ",
        //         JSON.stringify(responseLogData, null, 2),
        //     );
        //     console.log(
        //         "===================== END OF EMAIL GENERATION =====================",
        //     );
        // }

        // Handle LinkedIn message output differently
        if (channelType === ChannelType.LINKEDIN) {
            const linkedinOutput = {
                subject: normalizeText(result.subject || "LinkedIn Message"), // Provide a default subject for LinkedIn
                body_text: normalizeText(
                    result.message_text || result.body_text || "",
                    false,
                ), // Use message_text as body_text
                body_html: normalizeText(
                    result.message_text || result.body_text || "",
                ),
                message_text: normalizeText(
                    result.message_text || result.body_text || "",
                    false,
                ), // Keep message_text for LinkedIn
            };

            return {
                ...linkedinOutput,
                research_insights: researchData
                    ? {
                          best_insight: researchData.best_insight,
                          insight_type: researchData.insight_type,
                          email_opener: researchData.email_opener,
                          confidence_level: researchData.confidence_level,
                          citations: researchData.citations || [],
                      }
                    : undefined,
            };
        }

        // Handle regular email output
        // Return both the email content and research insights
        return {
            body_text: normalizeText(result.body_text || ""),
            body_html: normalizeText(result.body_html || ""),
            subject: normalizeText(result.subject || ""),
            message_text: result.message_text || result.body_text || "", // Ensure message_text is always present
            research_insights: researchData
                ? {
                      best_insight: researchData.best_insight,
                      insight_type: researchData.insight_type,
                      email_opener: researchData.email_opener,
                      confidence_level: researchData.confidence_level,
                      citations: researchData.citations || [],
                  }
                : undefined,
        };
    } catch (error) {
        throw error;
    }
}

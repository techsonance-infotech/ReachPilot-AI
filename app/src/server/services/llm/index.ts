import { ChatPromptTemplate } from "@langchain/core/prompts";
import model, { call, withStructuredOutput } from "./openai/api";
import { crawl } from "@/server/services/crawler";
import log from "@/server/utils/log";
import {
    CompanyDetailsForLLM,
    companyFromLLM,
    CompanyFromLLM,
    emailSentimentFromLLM,
    EmailSentimentFromLLM,
    ModifyEmailCtaLinkLLMInput,
    removeEmailSignatureLLM,
    RemoveEmailSignatureLLMInput,
    SellerPersonaForLLM,
    sellerPersonaFromLLM,
    FAQSelectionFromLLM,
    faqSelectionFromLLM,
    FAQBasedResponseFromLLM,
    faqBasedResponseFromLLM,
} from "@/common/models/llm";
import {
    appendHTMLUnsubscribeTextToEmail,
    appendTextCompanyAddressToEmail,
    appendTextUnsubscribeTextToEmail,
    getCampaignVideoHTML,
    getCampaignVideoText,
    appendHTMLCompanyAddressToEmail,
    appendHtmlEmbedImageToEmail,
    appendTextEmbedImageToEmail,
} from "@/server/utils/emails";
import { generateCompanyDetailsFromLLM } from "@/common/models/llm/company-details";
import {
    SellerPersonaTraitsFromLLM,
    sellerPersonaTraitsFromLLM,
} from "@/common/models/llm/seller-persona";
import { prepareInputForLLM } from "@/common/utils/convert";
import { GenerateSellerPersonaBody } from "@/common/models/api/sellerPersonas/generate";
import {
    campaignType as campaignTypeEnum,
    CampaignType,
    CompanyDetailRow,
    emailPsychology,
    UnsubscribeType,
    CustomDomainRow,
} from "@reachpilot-ai/db";
import {
    removeSignatureFromEmailPrompt,
    generateSellerPersonaPrompt,
    generateSellerPersonaTraitsPrompt,
    generateCompanyDetailsPrompt,
    CompanyAndOfferPromptInput,
    CompanyAndOfferWithJobTitlesPromptInput,
    GenerateSellerPersonaPromptInput,
    GenerateSellerPersonaTraitsPromptInput,
    eventCompanyAndOfferPrompt,
    freeformCompanyAndOfferPrompt,
    FreeformCompanyAndOfferPromptInput,
    generateVideoBannerMessagePrompt,
    GenerateVideoBannerMessagePromptInput,
    GenerateVideoBannerMessageInput,
    generateVideoBannerMessage as generateVideoBannerMessageSchema,
    getLeadFitAnalysisForLead as getLeadFitAnalysisForLeadSchema,
    getLeadFitAnalysisForLeadPrompt,
    GetLeadFitAnalysisForLeadInput,
    getEmailSentimentPrompt,
    GetEmailSentimentPromptInput,
    selectBestFAQPrompt,
    SelectBestFAQPromptInput,
    generateFAQResponsePrompt,
    GenerateFAQResponsePromptInput,
    generateLinkedInFAQResponsePrompt,
    generateCompanyAndOfferPrompt,
    getCompanyAndOfferPrompt,
    getEventCompanyAndOfferPrompt,
    getFreeformCompanyAndOfferPrompt,
    getCompanyDetailsPrompt,
    getFAQResponsePrompt,
    normalizeMessagesForGemini,
} from "@reachpilot-ai/prompts";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import {
    appendHtmlSignatureToEmail,
    appendTextSignatureToEmail,
    convertEmailLinksToHtmlLinks,
} from "@/common/utils/emails/convert";
import logger from "@/server/utils/log";
import { getDomainFromUrl } from "@/common/utils/string";
import { createOpenAI } from "@ai-sdk/openai";
import config from "@/server/config";
import { generateText } from "ai";
import { deductCredits } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";

// Pre-create the OpenAI client and a typed web search tool to avoid `any`.
type TextTool = NonNullable<
    Parameters<typeof generateText>[0]["tools"]
>[string];
const openaiClient = createOpenAI({ apiKey: config.openai.API_KEY });
const webSearchTool = openaiClient.tools.webSearch({
    searchContextSize: "low",
}) as unknown as TextTool;

export interface GetCompanyInformationOptions {
    url?: string | null;
    companyOverview?: string | null;
    companyDetail?: CompanyDetailRow;
    campaignType?: CampaignType;
    timeoutInSeconds?: number;
    retryIfEmptyCampaignOffer?: boolean;
    jobTitles?: string[];
    options?: {
        freeformData?: {
            campaignContext?: string;
            targetAudience?: string;
            sampleSubject?: string;
            sampleBody?: string;
        };
    };
}

// Get event information from url using web search preview tool
const getEventInformationFromUrl = async (url: string) => {
    const openai = createOpenAI({ apiKey: config.openai.API_KEY });
    const result = await generateText({
        model: openai(config.openai.CHAT_MODEL),
        prompt: `Can you get the detailed content of web page 
        
        URL: ${url}

        IMPORTANT:
        - Analyze this specific url and return the detailed content of the web page.
        - Do not return informaiton from any other url.
        - This is a URL for an event, so the content should be related to the event and you must not return results from any other url.
        `,
        tools: {
            web_search: webSearchTool,
        },
        toolChoice: { type: "tool", toolName: "web_search" },
    });

    deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 1 / 3,
        description: "Event info extraction",
    });

    return result.text;
};

export async function getCompanyWithCampaignOffer({
    url,
    companyOverview,
    companyDetail,
    campaignType,
    timeoutInSeconds = 120,
    retryIfEmptyCampaignOffer = false,
    options,
    jobTitles,
}: GetCompanyInformationOptions): Promise<CompanyFromLLM> {
    if (!companyOverview && !url && !options?.freeformData) {
        throw new ApiError({
            status: 400,
            message:
                "Either company overview, url, or freeform data must be provided",
        });
    }

    let overview = companyOverview || "";

    if (url && !overview) {
        try {
            overview = await crawl({ url, timeoutInSeconds });
        } catch (e) {
            logger.debug(`Error crawling site ${url}`, { error: e });
        }
    }

    let eventInformation = "";

    const activeProvider = (
        process.env.LLM_PROVIDER || "gemini"
    ).toLowerCase();

    if (campaignType === campaignTypeEnum.Values.Event && url) {
        if (activeProvider === "openai") {
            eventInformation = await getEventInformationFromUrl(url);
        } else {
            // Under Gemini: fallback to crawled overview and skip 1/3 credit deduction
            eventInformation = overview;
        }
    }

    const doesCompanyDetailMatchUrl =
        companyDetail?.company_website &&
        url &&
        getDomainFromUrl(companyDetail?.company_website) ===
            getDomainFromUrl(url);

    let prompt;
    let data:
        | CompanyAndOfferPromptInput
        | CompanyAndOfferWithJobTitlesPromptInput
        | FreeformCompanyAndOfferPromptInput;

    if (options?.freeformData) {
        prompt = ChatPromptTemplate.fromMessages(
            getFreeformCompanyAndOfferPrompt(),
        );
        data = {
            campaignContext: options.freeformData.campaignContext || "",
            targetAudience: options.freeformData.targetAudience || "",
            sampleSubject: options.freeformData.sampleSubject || "",
            sampleBody: options.freeformData.sampleBody || "",
        };
    } else if (campaignType === campaignTypeEnum.Values.Event) {
        prompt = ChatPromptTemplate.fromMessages(
            getEventCompanyAndOfferPrompt(),
        );
        data = prepareInputForLLM(
            {
                overview: overview || eventInformation,
                url,
                companyDetail: doesCompanyDetailMatchUrl
                    ? companyDetail
                    : undefined,
            },
            { additionalKeysToOmit: ["use_in_campaigns"] as const },
        );
    } else {
        const companyAndOfferPrompt = getCompanyAndOfferPrompt(
            Boolean(jobTitles && jobTitles.length > 0),
        );
        prompt = ChatPromptTemplate.fromMessages(companyAndOfferPrompt);
        data = prepareInputForLLM(
            {
                overview: overview || eventInformation,
                url,
                companyDetail: doesCompanyDetailMatchUrl
                    ? companyDetail
                    : undefined,
                ...(jobTitles && jobTitles.length > 0
                    ? { job_titles: jobTitles }
                    : {}),
            },
            { additionalKeysToOmit: ["use_in_campaigns"] as const },
        );
    }

    logger.debug("Calling GPT with crawled content", {
        schemaName: "companyFromLLM",
        url,
        isFreeform: !!options?.freeformData,
        hasOverview: !!overview,
    });

    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: companyFromLLM,
        name: "company_with_campaign_offer",
    });

    const result = await call(prompt, llm, data);

    if (!result.campaign_offer) {
        result.campaign_offer = {
            offer: "",
            benefits: "",
            social_proof: "",
            description: "",
            cta_text: "",
            cta_url: "",
            social_proof_points: [],
            buyer_personas: [],
            speaker_information: "",
            event_location_and_timing: "",
            event_information: "",
        };
    }

    if (campaignType === campaignTypeEnum.Values.Event && eventInformation) {
        result.campaign_offer.event_information = eventInformation;
    }

    if (result.campaign_offer.offer === "" && retryIfEmptyCampaignOffer) {
        logger.warn(`Got empty campaign offer for ${url}. Retrying...`, {
            url,
            company: result,
        });
        return getCompanyWithCampaignOffer({
            url,
            companyDetail,
            timeoutInSeconds,
            companyOverview: overview,
            retryIfEmptyCampaignOffer: false,
            options,
            jobTitles,
        });
    }

    return {
        ...result,
    };
}

export async function generateSellerPersona(options: SellerPersonaForLLM) {
    const { company_name, ...sellerPersona } = options;

    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: sellerPersonaFromLLM,
        name: "seller_persona",
    });
    const prompt = ChatPromptTemplate.fromMessages(generateSellerPersonaPrompt);

    const data: GenerateSellerPersonaPromptInput = prepareInputForLLM({
        companyName: company_name,
        sellerPersona,
        emailPsychology: Object.values(emailPsychology.Values),
    });

    const result = await call(prompt, llm, data);

    log.debug(`Generated seller persona for ${options.company_name}`, {
        persona: result,
    });

    return result;
}

export async function generateSellerPersonaTraits(
    options: GenerateSellerPersonaBody,
): Promise<SellerPersonaTraitsFromLLM> {
    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: sellerPersonaTraitsFromLLM,
        name: "seller_persona_traits",
    });
    const prompt = ChatPromptTemplate.fromMessages(
        generateSellerPersonaTraitsPrompt,
    );

    const data: GenerateSellerPersonaTraitsPromptInput = prepareInputForLLM({
        name: options.name,
        senderPersonaInfo: options,
        companyName: options.company_name,
        companyUrl: options.company_url,
        title: options.title,
        linkedin_url: options.linkedin_url,
        phone: options.company_phone_number,
        meetingUrl: options.meeting_url,
        emailPsychology: Object.values(emailPsychology.Values),
    });

    const result = await call(prompt, llm, data);

    log.info(`Generated seller persona traits for ${options.company_name}`, {
        persona: result,
    });

    return result;
}

export async function generateCompanyDetails(options: CompanyDetailsForLLM) {
    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: generateCompanyDetailsFromLLM,
        name: "company_details",
    });

    let overview = "";

    if (options.company_website && options.company_website.length > 0) {
        try {
            const crawledText = await crawl({ url: options.company_website });

            overview = crawledText;
        } catch (e) {
            // If crawling fails, use the provided company_overview as fallback
            overview = options.company_overview ?? "";

            if (!overview) {
                throw new ApiError({
                    status: HTTP_CODES.HTTP_CLIENT_ERROR,
                    message: `Error crawling site ${options.company_website}, please fill in Company Overview`,
                });
            }

            log.debug(`Error crawling site ${options.company_website}`, {
                ...options,
                error: e,
            });
        }
    } else {
        // If no website provided, use the company_overview field
        overview = options.company_overview ?? "";
    }

    const prompt = ChatPromptTemplate.fromMessages(
        getCompanyDetailsPrompt(),
    );

    const company = await call(prompt, llm, {
        companyName: options.company_name,
        companyWebsiteUrl: options.company_website,
        overview,
    });

    log.debug(
        `Got company information for ${options.company_name} for a set of leads`,
        {
            company,
        },
    );

    return {
        company_overview: overview,
        ...company,
    };
}

async function removeEmailSignature({
    body_html,
    body_text,
}: {
    body_html: string;
    body_text: string;
}) {
    const chat = model(0);

    const llm = withStructuredOutput({
        chat,
        schema: removeEmailSignatureLLM.output,
        name: "email_without_signature",
    });

    const prompt = ChatPromptTemplate.fromMessages(
        removeSignatureFromEmailPrompt,
    );

    const data: RemoveEmailSignatureLLMInput = {
        body_html,
        body_text,
    };

    const result = await call(prompt, llm, data);

    return result;
}

export function modifyEmailCtaLink({
    bodyText,
    bodyHtml,
    ctaText,
    ctaUrl,
}: ModifyEmailCtaLinkLLMInput) {
    return {
        bodyText: `${bodyText}\n${ctaText}: ${ctaUrl}`,
        bodyHtml: `${bodyHtml}<br><div><a href="${ctaUrl}">${ctaText}</a></div>`,
    };
}

export async function generateVideoBannerMessage(
    options: GenerateVideoBannerMessageInput,
) {
    const chat = model(0);
    const llm = withStructuredOutput({
        chat,
        schema: generateVideoBannerMessageSchema.output,
        name: "banner_message",
    });

    const prompt = ChatPromptTemplate.fromMessages(
        generateVideoBannerMessagePrompt,
    );

    const data: GenerateVideoBannerMessagePromptInput = prepareInputForLLM({
        companyName: options.companyName,
        productDescription: options.productDescription,
        lead: {
            name: options.lead.name,
            title: options.lead.title,
            headline: options.lead.headline,
            employment_history: options.lead.employment_history?.slice(0, 2),
            company_name:
                options.lead.organization?.name ??
                options.lead.company_name ??
                options.lead.employment_history?.[0]?.organization_name,
            departments: options.lead.departments,
            challenges: options.lead.challenges,
        },
        uniqueValueProposition: options.uniqueValueProposition,
        keyBenefit: options.keyBenefit,
        tone: options.tone,
        maxLength: options.maxLength,
    });

    const result = await call(prompt, llm, data);

    log.debug("Generated personalized banner message from LLM", {
        options: data,
        result,
    });

    return {
        message: result.message,
        characterCount: result.message ? result.message.length : 0,
        landingPageTitle: result.landingPageTitle,
    };
}

export async function getLeadFitAnalysisForLead(
    options: GetLeadFitAnalysisForLeadInput,
) {
    const prompt = ChatPromptTemplate.fromMessages(
        getLeadFitAnalysisForLeadPrompt,
    );

    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: getLeadFitAnalysisForLeadSchema.output,
        name: "lead_fit_analysis",
    });

    const result = await call(prompt, llm, prepareInputForLLM(options));

    return { data: result };
}

export type ModifyEmailInput = {
    ctaText?: string;
    ctaUrl?: string;
    campaignPitchVideoUrl?: string;
    campaignGifVideoUrl?: string;
    embedImageUrl?: string;
    companyAddress?: string;
    signatureHtml: string;
    signatureText: string;
    unsubscribeType?: UnsubscribeType;
    customDomain?: CustomDomainRow | null;
    campaignId: string;
    customSignature: string | null;
};

export async function modifyEmail(
    options: ModifyEmailInput,
    email: {
        body_html: string;
        body_text: string;
        subject: string;
    },
) {
    const result = await removeEmailSignature({
        body_html: email.body_html,
        body_text: email.body_text,
    });

    let body_html = result.body_html;
    let body_text = result.body_text;

    if (options.ctaUrl) {
        const modifyEmailCtaLinkResult = modifyEmailCtaLink({
            bodyText: body_text,
            bodyHtml: body_html,
            ctaText: options.ctaText || options.ctaUrl,
            ctaUrl: options.ctaUrl,
        });

        body_html = modifyEmailCtaLinkResult.bodyHtml;
        body_text = modifyEmailCtaLinkResult.bodyText;
    }

    if (options.campaignPitchVideoUrl && options.campaignGifVideoUrl) {
        const video_html = getCampaignVideoHTML(
            options.campaignGifVideoUrl,
            options.campaignPitchVideoUrl,
        );
        if (video_html) {
            body_html = body_html + video_html;
        }

        const video_text = getCampaignVideoText(options.campaignPitchVideoUrl);
        if (video_text) {
            body_text = body_text + video_text;
        }
    }

    if (options.embedImageUrl) {
        body_html = appendHtmlEmbedImageToEmail(
            body_html,
            options.embedImageUrl,
        );

        body_text = appendTextEmbedImageToEmail(
            body_text,
            options.embedImageUrl,
        );
    }

    body_html = appendHtmlSignatureToEmail(body_html, options.signatureHtml);
    body_html = convertEmailLinksToHtmlLinks(body_html);
    if (options.companyAddress) {
        body_html = appendHTMLCompanyAddressToEmail(
            body_html,
            options.companyAddress,
        );
    }

    body_text = appendTextSignatureToEmail(body_text, options.signatureText);
    if (options.companyAddress) {
        body_text = appendTextCompanyAddressToEmail(
            body_text,
            options.companyAddress,
        );
    }
    if (options.unsubscribeType) {
        body_html = appendHTMLUnsubscribeTextToEmail(
            body_html,
            options.unsubscribeType,
            options.campaignId,
            options.customSignature,
            options.customDomain,
        );
        body_text = appendTextUnsubscribeTextToEmail(
            body_text,
            options.unsubscribeType,
            options.campaignId,
            options.customSignature,
            options.customDomain,
        );
    }

    return {
        body_html,
        body_text,
        subject: email.subject,
    };
}

export interface GetEmailSentimentOptions {
    email: {
        body_text: string;
    };
    patterns_to_match?: string[];
    thread_context?: Array<{
        role: "initial_message" | "follow_up";
        sender: "company" | "prospect";
        content: string;
        timestamp: Date;
        is_current_email: boolean;
    }>;
    workspaceId?: string;
    campaignId?: string;
}

export async function getEmailSentiment({
    email,
    patterns_to_match,
    thread_context,
}: GetEmailSentimentOptions): Promise<EmailSentimentFromLLM> {
    const prompt = ChatPromptTemplate.fromMessages(getEmailSentimentPrompt);

    const chat = model(0);
    const llm = withStructuredOutput({
        chat,
        schema: emailSentimentFromLLM,
        name: "email_sentiment",
    });

    if (email.body_text.trim() === "") {
        return {
            email_sentiment: "negative_not_interested",
            out_of_office_until: null,
            matched_pattern: null,
            is_repetitive: false,
        };
    }

    if (email.body_text.toLowerCase().includes("no dice")) {
        return {
            email_sentiment: "unsubscribe",
            out_of_office_until: null,
            matched_pattern: null,
            is_repetitive: false,
        };
    }

    // Format thread context for LLM clarity
    const formattedThreadContext =
        thread_context && thread_context.length > 0
            ? thread_context
                  .map((msg, index) => {
                      const timestampStr = msg.timestamp.toISOString();
                      const marker = msg.is_current_email
                          ? " ⭐ [CURRENT EMAIL TO ANALYZE]"
                          : "";
                      return `${index + 1}. ${msg.role.toUpperCase()} (${msg.sender.toUpperCase()}) - ${timestampStr}${marker}\n   Content: ${msg.content.substring(0, 200)}${msg.content.length > 200 ? "..." : ""}`;
                  })
                  .join("\n\n")
            : "";

    const data: GetEmailSentimentPromptInput = {
        body_text: email.body_text,
        current_date: new Date().toDateString(),
        patterns_to_match: patterns_to_match?.join("\n") ?? "",
        thread_context: formattedThreadContext,
    };

    logger.debug("Getting email sentiment", {
        originalEmail: email.body_text,
        prompt: await prompt.format(data),
    });

    const sentiment = await prompt.pipe(llm).invoke(data);

    logger.debug("Retrieved email sentiment from LLM", {
        email,
        result: sentiment,
    });

    return {
        ...sentiment,
        is_repetitive: sentiment.is_repetitive ?? false,
    };
}

export async function selectBestFAQForQuestion(options: {
    prospectQuestion: string;
    availableFAQs: Array<{
        id: string;
        name: string;
        priority: number;
        patterns: string[];
        auto_response_text: string | null;
        enabled: boolean;
    }>;
}): Promise<FAQSelectionFromLLM> {
    const prompt = ChatPromptTemplate.fromMessages(selectBestFAQPrompt);

    const chat = model(0);
    const llm = withStructuredOutput({
        chat,
        schema: faqSelectionFromLLM,
        name: "faq_selection",
    });

    // Filter to only enabled FAQs with auto_response_text
    const enabledFAQs = options.availableFAQs.filter(
        (faq) => faq.enabled && faq.auto_response_text,
    );

    const data: SelectBestFAQPromptInput = {
        prospect_question: options.prospectQuestion,
        available_faqs: JSON.stringify(enabledFAQs, null, 2),
        current_date: new Date().toDateString(),
    };

    logger.debug("Selecting best FAQ for question", {
        prospectQuestion: options.prospectQuestion,
        availableFAQCount: enabledFAQs.length,
        prompt: await prompt.format(data),
    });

    const selection = await prompt.pipe(llm).invoke(data);

    // Deduct credits for LLM call (0.33 credits per call)
    deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 1 / 3,
        description: "FAQ selection analysis",
    });

    logger.debug("Selected FAQ for question", {
        prospectQuestion: options.prospectQuestion,
        result: selection,
    });

    return selection;
}

export async function generateFAQBasedResponse(options: {
    prospectQuestion: string;
    prospectName: string;
    prospectCompany: string;
    selectedFAQContent: string;
    sellerName: string;
    sellerTitle: string;
    companyContext: string;
    ctaUrl?: string;
    channel?: string; // Add optional channel parameter
}): Promise<FAQBasedResponseFromLLM> {
    // Use channel-specific prompt
    const promptTemplate = getFAQResponsePrompt(options.channel);

    const prompt = ChatPromptTemplate.fromMessages(promptTemplate);

    const chat = model(0);
    const llm = withStructuredOutput({
        chat,
        schema: faqBasedResponseFromLLM,
        name: "faq_response",
    });

    const data: GenerateFAQResponsePromptInput = {
        prospect_question: options.prospectQuestion,
        prospect_name: options.prospectName,
        prospect_company: options.prospectCompany,
        selected_faq_content: options.selectedFAQContent,
        seller_name: options.sellerName,
        seller_title: options.sellerTitle,
        company_context: options.companyContext,
        current_date: new Date().toDateString(),
        cta_url: options.ctaUrl || "",
    };

    logger.debug("Generating FAQ-based response", {
        prospectQuestion: options.prospectQuestion,
        prospectName: options.prospectName,
        prospectCompany: options.prospectCompany,
        sellerName: options.sellerName,
        channel: options.channel,
        prompt: await prompt.format(data),
    });

    const activeProvider = (
        process.env.LLM_PROVIDER || "gemini"
    ).toLowerCase();
    let response: FAQBasedResponseFromLLM;
    if (activeProvider === "gemini") {
        const formattedMessages = await prompt.formatMessages(data);
        const normalizedMessages =
            normalizeMessagesForGemini(formattedMessages);
        response = (await llm.invoke(
            normalizedMessages,
        )) as FAQBasedResponseFromLLM;
    } else {
        response = await prompt.pipe(llm).invoke(data);
    }

    // Deduct credits for LLM call (0.33 credits per call)
    deductCredits({
        creditType: CreditType.AiResearchCredits,
        amount: 1 / 3,
        description: "FAQ-based response generation",
    });

    logger.debug("Generated FAQ-based response", {
        prospectQuestion: options.prospectQuestion,
        channel: options.channel,
        result: response,
    });

    return response;
}

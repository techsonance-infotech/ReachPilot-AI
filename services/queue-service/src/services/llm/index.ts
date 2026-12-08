import { ChatPromptTemplate } from "@langchain/core/prompts";
import logger from "@/utils/log";
import model, { call, withStructuredOutput } from "./openai";
import { deductCredits } from "@/components/subscriptions/credit-manager";
import { CreditType } from "../../../../../db/src/types/knex";
import { getActiveSubscriptionForWorkspace } from "@/components/subscriptions/controller";
import {
    emailSentimentFromLLM,
    FollowUpEmailQualityScoreFromLLM,
    followUpEmailFromLLM,
    EmailSentimentFromLLM,
    removeEmailSignatureLLM,
    RemoveEmailSignatureLLMInput,
    ModifyEmailCtaLinkInput,
    FAQSelectionFromLLM,
    faqSelectionFromLLM,
    FAQBasedResponseFromLLM,
    faqBasedResponseFromLLM,
} from "@/models/llm";
import {
    appendHTMLCompanyAddressToEmail,
    appendHTMLUnsubscribeTextToEmail,
    appendTextCompanyAddressToEmail,
    appendTextUnsubscribeTextToEmail,
    calculateEmailQuality,
    appendHtmlSignatureToEmail,
    appendTextSignatureToEmail,
    appendHtmlEmbedImageToEmail,
    appendTextEmbedImageToEmail,
    getCampaignVideoHTML,
    getCampaignVideoText,
    convertEmailLinksToHtmlLinks,
} from "@/utils/email";
import {
    generateOOOFollowupEmailPrompt,
    getEmailSentimentPrompt,
    removeSignatureFromEmailPrompt,
    generateVideoBannerMessagePrompt,
    GetEmailSentimentPromptInput,
    GenerateOOOFollowupEmailPromptInput,
    GenerateVideoBannerMessagePromptInput,
    getCompanyFitForCampaign,
    GetCompanyFitForCampaignInput,
    getCompanyFitForCampaignPrompt,
    GenerateVideoBannerMessageInput,
    generateVideoBannerMessage as generateVideoBannerMessageSchema,
    selectBestFAQPrompt,
    SelectBestFAQPromptInput,
    generateFAQResponsePrompt,
    GenerateFAQResponsePromptInput,
    generateLinkedInFAQResponsePrompt,
    getFAQResponsePrompt,
    normalizeMessagesForGemini,
} from "@reachpilot-ai/prompts";
import EmailReplyParser from "email-reply-parser";
import { prepareInputForLLM } from "@/utils/convert";
import perplexityPrompt from "@/services/llm/perplexity";
import { CampaignRow, CustomDomainRow, UnsubscribeType } from "@reachpilot-ai/db";
import config from "@/config";

/**
 * Safely deduct credits without throwing errors that would break LLM functionality
 */
async function safelyDeductCredits(
    workspaceId: string,
    creditType: CreditType,
    amount: number,
    description: string,
    campaignId?: string,
): Promise<void> {
    try {
        const subscription =
            await getActiveSubscriptionForWorkspace(workspaceId);
        if (!subscription) {
            logger.warn("No active subscription found for workspace", {
                workspaceId,
            });
            return;
        }

        await deductCredits(subscription, {
            creditType,
            amount,
            description,
            campaignId,
        });

        logger.info("Successfully deducted credits", {
            amount,
            creditType: creditType.toString(),
            description,
            workspaceId,
            campaignId,
        });
    } catch (error) {
        // Log the error but don't throw it - LLM functionality should continue
        logger.warn("Failed to deduct credits - LLM functionality continues", {
            error: error instanceof Error ? error.message : String(error),
            amount,
            creditType: creditType.toString(),
            description,
            workspaceId,
            campaignId,
        });
    }
}

export async function generateVideoBannerMessage(
    options: GenerateVideoBannerMessageInput,
    workspaceId?: string,
    campaignId?: string,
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

    try {
        const result = await prompt.pipe(llm).invoke(data);

        // Deduct credits for LLM call (0.33 credits per call)
        if (workspaceId) {
            await safelyDeductCredits(
                workspaceId,
                CreditType.AiResearchCredits,
                1 / 3,
                "Video banner generation",
                campaignId,
            );
        }

        logger.debug("Generated personalized banner message from LLM", {
            options: data,
            result,
        });

        return {
            message: result.message || "",
            characterCount: result.message ? result.message.length : 0,
            landingPageTitle: result.landingPageTitle || "",
        };
    } catch (error) {
        logger.error("Failed to generate banner message", { error });
        return {
            message: "",
            characterCount: 0,
            landingPageTitle: "",
        };
    }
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
    workspaceId,
    campaignId,
}: GetEmailSentimentOptions): Promise<EmailSentimentFromLLM> {
    const prompt = ChatPromptTemplate.fromMessages(getEmailSentimentPrompt);

    const emailReplyParser = new EmailReplyParser();
    const emailReplyText = emailReplyParser
        .read(email.body_text)
        .getVisibleText();

    const chat = model(0);
    const llm = withStructuredOutput({
        chat,
        schema: emailSentimentFromLLM,
        name: "email_sentiment",
    });

    if (emailReplyText.trim() === "") {
        return {
            email_sentiment: "negative_not_interested",
            out_of_office_until: null,
            matched_pattern: null,
            is_repetitive: false,
        };
    }

    if (emailReplyText.toLowerCase().includes("no dice")) {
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
                  .map((email, index) => {
                      const timestampStr = email.timestamp.toISOString();
                      const marker = email.is_current_email
                          ? " ⭐ [CURRENT EMAIL TO ANALYZE]"
                          : "";
                      return `${index + 1}. ${email.role.toUpperCase()} (${email.sender.toUpperCase()}) - ${timestampStr}${marker}\n   Content: ${email.content.substring(0, 200)}${email.content.length > 200 ? "..." : ""}`;
                  })
                  .join("\n\n")
            : "";

    const data: GetEmailSentimentPromptInput = {
        body_text: emailReplyText,
        current_date: new Date().toDateString(),
        patterns_to_match: patterns_to_match?.join("\n") ?? "",
        thread_context: formattedThreadContext,
    };

    logger.debug("Getting email sentiment", {
        originalEmail: email.body_text,
        replyEmail: emailReplyText,
        prompt: await prompt.format(data),
        campaignId,
    });

    const sentiment = await prompt.pipe(llm).invoke(data);

    // Deduct credits for LLM call (0.33 credits per call)
    if (workspaceId) {
        await safelyDeductCredits(
            workspaceId,
            CreditType.AiResearchCredits,
            1 / 3,
            "Email sentiment analysis",
            campaignId,
        );
    }

    logger.debug("Retrieved email sentiment from LLM", {
        email,
        result: sentiment,
    });

    return sentiment;
}

export interface FollowUpEmailOptions {
    reply: {
        id: string;
        subject: string;
        body_text: string;
        body_html: string;
    };
    original: {
        id: string;
        subject: string;
        body_text: string;
        body_html: string;
    };
    sellerPersona: {
        signatureHtml: string;
        signatureText: string;
    };
    companyDetail: {
        companyAddress: string;
    };
    recipientEmail: string;
    customDomain: CustomDomainRow | null;
    campaign: CampaignRow;
}

export async function generateOOOFollowUpEmail({
    original,
    reply,
    sellerPersona,
    companyDetail,
    recipientEmail,
    customDomain,
    campaign,
}: FollowUpEmailOptions): Promise<FollowUpEmailQualityScoreFromLLM> {
    const chat = model();
    const llm = withStructuredOutput({
        chat,
        schema: followUpEmailFromLLM,
        name: "email",
    });

    logger.info("Generating OOO follow-up email", {
        emailId: reply.id,
        original: {
            subject: original.subject,
            body_text: original.body_text,
            body_html: original.body_html,
        },
        reply: {
            subject: reply.subject,
            body_text: reply.body_text,
            body_html: reply.body_html,
        },
    });

    const prompt = ChatPromptTemplate.fromMessages(
        generateOOOFollowupEmailPrompt,
    );

    const data: GenerateOOOFollowupEmailPromptInput = {
        originalSubject: original.subject,
        originalBodyText: original.body_text,
        originalBodyHtml: original.body_html,
        replySubject: reply.subject,
        replyBodyText: reply.body_text,
    };

    const email = await prompt.pipe(llm).invoke(data);

    logger.debug("Generated OOO follow-up email", {
        email,
        emailId: reply.id,
    });

    const emailWithoutSignature = await removeEmailSignature({
        body_html: email.body_html,
        body_text: email.body_text,
    });

    email.body_html = emailWithoutSignature.body_html;
    email.body_text = emailWithoutSignature.body_text;

    email.body_html = appendHtmlSignatureToEmail(
        email.body_html,
        sellerPersona.signatureHtml,
    );
    email.body_html = convertEmailLinksToHtmlLinks(email.body_html);
    if (companyDetail?.companyAddress) {
        email.body_html = appendHTMLCompanyAddressToEmail(
            email.body_html,
            companyDetail.companyAddress,
        );
    }

    email.body_text = appendTextSignatureToEmail(
        email.body_text,
        sellerPersona.signatureText,
    );
    if (companyDetail?.companyAddress) {
        email.body_text = appendTextCompanyAddressToEmail(
            email.body_text,
            companyDetail.companyAddress,
        );
    }
    email.body_html = appendHTMLUnsubscribeTextToEmail(
        email.body_html,
        campaign.unsubscribe_type,
        campaign.id,
        recipientEmail,
        campaign.custom_signature,
        customDomain,
    );
    email.body_text = appendTextUnsubscribeTextToEmail(
        email.body_text,
        campaign.unsubscribe_type,
        campaign.id,
        recipientEmail,
        campaign.custom_signature,
        customDomain,
    );

    return {
        ...email,
        ...calculateEmailQuality(email.subject, email.body_text),
    };
}

export async function removeEmailSignature(
    {
        body_html,
        body_text,
    }: {
        body_html: string;
        body_text: string;
    },
    workspaceId?: string,
    campaignId?: string,
) {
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

    const result: {
        subject?: string;
        body_html: string;
        body_text: string;
    } = await call(prompt, llm, data);

    // Deduct credits for LLM call (0.33 credits per call)
    if (workspaceId) {
        await safelyDeductCredits(
            workspaceId,
            CreditType.AiResearchCredits,
            1 / 3,
            "Email signature removal",
            campaignId,
        );
    }

    return result;
}

export function modifyEmailCtaLink({
    bodyText,
    bodyHtml,
    ctaText,
    ctaUrl,
}: ModifyEmailCtaLinkInput) {
    return {
        bodyText: `${bodyText}\n${ctaText}: ${ctaUrl}`,
        bodyHtml: `${bodyHtml}<br><div><a href="${ctaUrl}">${ctaText}</a></div>`,
    };
}

export async function getCompanyFitForContact(
    options: GetCompanyFitForCampaignInput,
    workspaceId?: string,
    campaignId?: string,
) {
    const prompt = ChatPromptTemplate.fromMessages(
        getCompanyFitForCampaignPrompt,
    );

    const result = await perplexityPrompt({
        promptTemplate: prompt,
        data: prepareInputForLLM(options),
        schema: getCompanyFitForCampaign.output,
    });

    // Deduct credits for Perplexity LLM call (0.33 credits per call)
    if (workspaceId) {
        await safelyDeductCredits(
            workspaceId,
            CreditType.AiResearchCredits,
            1 / 3,
            "Company fit analysis",
            campaignId,
        );
    }

    return result;
}

export type ModifyEmailInput = {
    ctaText?: string;
    ctaUrl?: string;
    campaignPitchVideoUrl?: string;
    campaignGifVideoUrl?: string;
    embedImageUrl?: string;
    companyAddress: string;
    signatureHtml: string;
    signatureText: string;
    unsubscribeType: UnsubscribeType;
    customDomain?: CustomDomainRow | null;
    campaignVideoId?: string;
    campaignId: string;
    recipientEmail: string;
    isVideoEnabledForEmail: boolean;
    customSignature: string | null;
};

export async function modifyEmail(
    options: ModifyEmailInput,
    email: {
        body_html: string;
        body_text: string;
        subject: string;
    },
    log = logger,
    workspaceId?: string,
) {
    const result = await removeEmailSignature(
        {
            body_html: email.body_html,
            body_text: email.body_text,
        },
        workspaceId,
        options.campaignId,
    );

    let body_html = result.body_html;
    let body_text = result.body_text;

    log.debug("Removed email signature", {
        body_html,
        body_text,
        subject: email.subject,
    });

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

    if (
        options.campaignPitchVideoUrl &&
        options.campaignGifVideoUrl &&
        options.campaignVideoId &&
        options.isVideoEnabledForEmail
    ) {
        const landingPageUrl = options.customDomain
            ? `https://v.${options.customDomain.domain}`
            : config.landingPageService.URL;
        const video_html = getCampaignVideoHTML(
            options.campaignGifVideoUrl,
            `${landingPageUrl}/${options.campaignVideoId}`,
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
    body_html = appendHTMLUnsubscribeTextToEmail(
        body_html,
        options.unsubscribeType,
        options.campaignId,
        options.recipientEmail,
        options.customSignature,
        options.customDomain,
    );
    body_text = appendTextUnsubscribeTextToEmail(
        body_text,
        options.unsubscribeType,
        options.campaignId,
        options.recipientEmail,
        options.customSignature,
        options.customDomain,
    );

    return {
        body_html,
        body_text,
        subject: email.subject,
    };
}

export async function selectBestFAQForQuestion(
    options: {
        prospectQuestion: string;
        availableFAQs: Array<{
            id: string;
            name: string;
            priority: number;
            patterns: string[];
            auto_response_text: string | null;
            enabled: boolean;
        }>;
    },
    workspaceId?: string,
    campaignId?: string,
): Promise<FAQSelectionFromLLM> {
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
    if (workspaceId) {
        await safelyDeductCredits(
            workspaceId,
            CreditType.AiResearchCredits,
            1 / 3,
            "FAQ selection analysis",
            campaignId,
        );
    }

    logger.debug("Selected FAQ for question", {
        prospectQuestion: options.prospectQuestion,
        result: selection,
    });

    return selection;
}

export async function generateFAQBasedResponse(
    options: {
        prospectQuestion: string;
        prospectName: string;
        prospectCompany: string;
        selectedFAQContent: string;
        sellerName: string;
        sellerTitle: string;
        companyContext: string;
        ctaUrl?: string;
        channel?: "linkedin" | "email";
    },
    workspaceId?: string,
    campaignId?: string,
): Promise<FAQBasedResponseFromLLM> {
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
    if (workspaceId) {
        await safelyDeductCredits(
            workspaceId,
            CreditType.AiResearchCredits,
            1 / 3,
            "FAQ-based response generation",
            campaignId,
        );
    }

    logger.debug("Generated FAQ-based response", {
        prospectQuestion: options.prospectQuestion,
        channel: options.channel,
        result: response,
    });

    return response;
}

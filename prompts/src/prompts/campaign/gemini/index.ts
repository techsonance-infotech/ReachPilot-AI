import { BaseMessageLike } from "@langchain/core/messages";
import { generateCompanyAndOfferPrompt } from "../company-and-offer";
import { eventCompanyAndOfferPrompt } from "../event/event-company-and-offer";
import { freeformCompanyAndOfferPrompt } from "../freeform-company-and-offer";
import { generateGeminiCompanyAndOfferPrompt } from "./standard";
import { geminiEventCompanyAndOfferPrompt } from "./event";
import { geminiFreeformCompanyAndOfferPrompt } from "./freeform";

export {
    generateGeminiCompanyAndOfferPrompt,
    geminiEventCompanyAndOfferPrompt,
    geminiFreeformCompanyAndOfferPrompt,
};

export const getCompanyAndOfferPrompt = (
    hasJobTitles: boolean,
    provider?: string,
): BaseMessageLike[] => {
    const activeProvider = (
        provider ||
        process.env.LLM_PROVIDER ||
        "gemini"
    ).toLowerCase();
    if (activeProvider === "openai") {
        return generateCompanyAndOfferPrompt(hasJobTitles);
    }
    return generateGeminiCompanyAndOfferPrompt(hasJobTitles);
};

export const getEventCompanyAndOfferPrompt = (
    provider?: string,
): BaseMessageLike[] => {
    const activeProvider = (
        provider ||
        process.env.LLM_PROVIDER ||
        "gemini"
    ).toLowerCase();
    if (activeProvider === "openai") {
        return eventCompanyAndOfferPrompt;
    }
    return geminiEventCompanyAndOfferPrompt;
};

export const getFreeformCompanyAndOfferPrompt = (
    provider?: string,
): BaseMessageLike[] => {
    const activeProvider = (
        provider ||
        process.env.LLM_PROVIDER ||
        "gemini"
    ).toLowerCase();
    if (activeProvider === "openai") {
        return freeformCompanyAndOfferPrompt;
    }
    return geminiFreeformCompanyAndOfferPrompt;
};

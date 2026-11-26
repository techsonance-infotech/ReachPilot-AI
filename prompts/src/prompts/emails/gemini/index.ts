import { BaseMessageLike } from "@langchain/core/messages";
import {
    generateFAQResponsePrompt,
    generateLinkedInFAQResponsePrompt,
} from "../generate-faq-response";
import {
    generateGeminiFAQResponsePrompt,
    generateGeminiLinkedInFAQResponsePrompt,
} from "./generate-faq-response";

export {
    generateGeminiFAQResponsePrompt,
    generateGeminiLinkedInFAQResponsePrompt,
};

export const getFAQResponsePrompt = (
    channel?: string,
    provider?: string,
): BaseMessageLike[] => {
    const activeProvider = (
        provider ||
        process.env.LLM_PROVIDER ||
        "gemini"
    ).toLowerCase();
    const isLinkedIn = channel === "linkedin";

    if (activeProvider === "openai") {
        return isLinkedIn
            ? generateLinkedInFAQResponsePrompt
            : generateFAQResponsePrompt;
    }

    return isLinkedIn
        ? generateGeminiLinkedInFAQResponsePrompt
        : generateGeminiFAQResponsePrompt;
};

import { BaseMessageLike } from "@langchain/core/messages";
import { generateCompanyDetailsPrompt } from "../generate-company-details";
import { generateGeminiCompanyDetailsPrompt } from "./generate-company-details";

export { generateGeminiCompanyDetailsPrompt };

export const getCompanyDetailsPrompt = (
    provider?: string,
): BaseMessageLike[] => {
    const activeProvider = (
        provider ||
        process.env.LLM_PROVIDER ||
        "gemini"
    ).toLowerCase();
    if (activeProvider === "openai") {
        return generateCompanyDetailsPrompt;
    }
    return generateGeminiCompanyDetailsPrompt;
};

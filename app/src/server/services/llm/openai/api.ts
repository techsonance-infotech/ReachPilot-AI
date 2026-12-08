import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Runnable, RunnableConfig } from "@langchain/core/runnables";
import { OutputParserException } from "@langchain/core/output_parsers";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import log from "@/server/utils/log";
import { z } from "zod";
import { wait } from "@/common/utils/promise";
import { deductCredits } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import {
    createChatModel,
    classifyLLMError,
    getNextMidnightLosAngeles,
    normalizeMessagesForGemini,
    UnifiedChatModel,
} from "@reachpilot-ai/prompts";

export default function chat(
    temperature = 0.7,
    modelName?: string,
): UnifiedChatModel {
    return createChatModel(temperature, modelName);
}

export type WithStructuredOutputOptions<
    RunOutput extends Record<string, unknown>,
> = {
    chat: UnifiedChatModel;
    schema: z.ZodType<RunOutput>;
    name: string;
};

export function withStructuredOutput<
    RunOutput extends Record<string, unknown>,
>({ chat, schema, name }: WithStructuredOutputOptions<RunOutput>) {
    return chat.withStructuredOutput(schema, { name });
}

export async function call<
    Input extends Record<string, unknown>,
    Output,
    P extends ChatPromptTemplate,
>(
    prompt: P,
    llm: Runnable<BaseLanguageModelInput, Output, RunnableConfig>,
    data: Input,
    retryIndex: number = 0,
): Promise<Output> {
    try {
        const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
        let result: Output;

        if (provider === "gemini") {
            const formattedMessages = await prompt.formatMessages(data);
            const normalizedMessages =
                normalizeMessagesForGemini(formattedMessages);
            result = (await llm.invoke(normalizedMessages)) as Output;
        } else {
            // OpenAI path: completely untouched
            result = await prompt.pipe(llm).invoke(data);
        }

        // Validation for empty or null response
        if (
            result === undefined ||
            result === null ||
            (typeof result === "string" && result.trim() === "")
        ) {
            throw new Error("Empty response received from LLM model");
        }

        // Deduct credits strictly AFTER verified successful LLM completion
        await deductCredits({
            creditType: CreditType.AiResearchCredits,
            amount: 1 / 3,
            description: "Content generation",
        }).catch((creditErr) => {
            log.warn("Credit deduction failed after successful generation", {
                creditErr,
            });
        });

        return result;
    } catch (error) {
        // One repair retry for invalid structured output
        if (error instanceof OutputParserException && retryIndex === 0) {
            log.warn(
                "Invalid structured output from LLM. Attempting 1 repair retry...",
                {
                    error: error.message,
                },
            );
            return call(prompt, llm, data, retryIndex + 1);
        }

        const classified = classifyLLMError(error);

        // Fatal daily quota limit reached: halt immediately, no retry
        if (classified.isRpdLimit) {
            const resetTime = getNextMidnightLosAngeles();
            log.error("AI Daily Quota Exhausted. Halting requests.", {
                error,
                resetTime,
            });
            throw new ApiError({
                status: HTTP_CODES.HTTP_TOO_MANY,
                message: `Daily AI generation quota reached. Quota resets at midnight Pacific Time (${resetTime}).`,
            });
        }

        // Rate limit per minute: retry with exponential backoff and jitter
        if (classified.isRpmLimit && retryIndex < 2) {
            const baseDelay = classified.retryAfterSeconds
                ? classified.retryAfterSeconds * 1000
                : (retryIndex + 1) * 6000;
            const jitter = Math.floor(Math.random() * 1000);
            const delay = baseDelay + jitter;

            log.warn(
                `Rate limit (RPM) reached. Retrying in ${delay}ms (attempt ${retryIndex + 1}/2)...`,
                {
                    retryAfterSeconds: classified.retryAfterSeconds,
                },
            );

            await wait(delay);
            return call(prompt, llm, data, retryIndex + 1);
        }

        // Authentication or configuration errors: map to 503 so client doesn't trigger /signin redirect
        if (classified.isAuthOrConfigError) {
            log.error("AI Service authentication or configuration error", {
                error,
            });
            throw new ApiError({
                status: HTTP_CODES.HTTP_SERVICE_UNAVAILABLE,
                message:
                    "AI service authentication error. Please verify API configuration.",
            });
        }

        // Content safety blocked
        if (classified.isSafetyBlocked) {
            log.warn("AI generation request blocked by safety filters", {
                error,
            });
            throw new ApiError({
                status: HTTP_CODES.HTTP_CLIENT_ERROR,
                message:
                    "AI generation request was blocked by content safety filters.",
            });
        }

        // Generic error: map to 503
        log.error("Error at LLM call. Giving up...", {
            error,
            attempt: retryIndex + 1,
        });

        throw new ApiError({
            status: HTTP_CODES.HTTP_SERVICE_UNAVAILABLE,
            message:
                "AI service is temporarily unavailable. Please try again shortly.",
        });
    }
}

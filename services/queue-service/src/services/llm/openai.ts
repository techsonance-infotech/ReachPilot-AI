import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Runnable, RunnableConfig } from "@langchain/core/runnables";
import { OutputParserException } from "@langchain/core/output_parsers";
import { BaseLanguageModelInput } from "@langchain/core/dist/language_models/base";
import log from "@/utils/log";
import { z } from "zod";
import { wait } from "@/utils/promise";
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

        if (
            result === undefined ||
            result === null ||
            (typeof result === "string" && result.trim() === "")
        ) {
            throw new Error("Empty response received from LLM model");
        }

        return result;
    } catch (error) {
        // One repair retry for invalid structured output
        if (error instanceof OutputParserException && retryIndex === 0) {
            log.warn(
                "Invalid structured output from LLM in queue task. Retrying once...",
                {
                    error: error.message,
                },
            );
            return call(prompt, llm, data, retryIndex + 1);
        }

        const classified = classifyLLMError(error);

        // Fatal daily quota limit reached: halt immediately, no useless retry
        if (classified.isRpdLimit) {
            const resetTime = getNextMidnightLosAngeles();
            log.error(
                "AI Daily Quota Exhausted in queue task. Halting retries.",
                {
                    error,
                    resetTime,
                },
            );
            throw new Error(
                `Daily AI generation quota reached. Quota resets at midnight Pacific Time (${resetTime}).`,
            );
        }

        // Rate limit per minute: retry with exponential backoff and jitter
        if (classified.isRpmLimit && retryIndex < 2) {
            const baseDelay = classified.retryAfterSeconds
                ? classified.retryAfterSeconds * 1000
                : (retryIndex + 1) * 6000;
            const jitter = Math.floor(Math.random() * 1000);
            const delay = baseDelay + jitter;

            log.warn(
                `AI Rate limit (RPM) reached in queue task. Retrying in ${delay}ms...`,
                {
                    retryAfterSeconds: classified.retryAfterSeconds,
                    attempt: retryIndex + 1,
                },
            );

            await wait(delay);
            return call(prompt, llm, data, retryIndex + 1);
        }

        log.error("Error at LLM in queue task. Giving up...", {
            error,
            attempt: retryIndex + 1,
            prompt,
        });
        throw error;
    }
}

import { ChatOpenAI, ChatOpenAICallOptions } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Runnable, RunnableConfig } from "@langchain/core/runnables";
import config from "@/server/config";
import log from "@/server/utils/log";
import { z } from "zod";
import { wait } from "@/common/utils/promise";
import { deductCredits } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@instasdr/db/src/types/knex";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";

export default function chat(temperature = 0.7) {
    return new ChatOpenAI({
        apiKey: config.openai.API_KEY,
        model: config.openai.CHAT_MODEL,
        temperature,
        timeout: 60_000,
        onFailedAttempt: (error) => {
            log.warn({
                message: "Error at LLM",
                error,
            });

            throw error;
        },
    });
}

export type WithStructuredOutputOptions<
    RunOutput extends Record<string, unknown>,
> = {
    chat: ChatOpenAI<ChatOpenAICallOptions>;
    schema: z.ZodType<RunOutput>;
    name: string;
};

export function withStructuredOutput<
    RunOutput extends Record<string, unknown>,
>({ chat, schema, name }: WithStructuredOutputOptions<RunOutput>) {
    return chat.withStructuredOutput(schema, {
        name,
        method: "json_schema",
        strict: true,
    });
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
        // Pre-check credits before calling OpenAI API
        await deductCredits({
            creditType: CreditType.AiResearchCredits,
            amount: 1 / 3,
            description: "OpenAI content generation",
        });

        const result = await prompt.pipe(llm).invoke(data);

        return result;
    } catch (error) {
        if (retryIndex > 2) {
            // Refund credits
            await deductCredits({
                creditType: CreditType.AiResearchCredits,
                amount: -(1 / 3),
                description: "Refund credits for OpenAI content generation",
            });

            log.error("Error at LLM. Giving up...", {
                error,
                attempt: retryIndex + 1,
                prompt,
            });
            throw error;
        }

        // @ts-expect-error
        if (error.message !== "Request timed out.") {
            log.warn("Failed attempt: Error at LLM. Retrying in 5 seconds...", {
                error,
                attempt: retryIndex + 1,
                prompt,
            });
            await wait(5_000);
        } else {
            log.warn("Failed attempt: Error at LLM. Retrying...", {
                error,
                attempt: retryIndex + 1,
                prompt,
            });
        }

        return call(prompt, llm, data, retryIndex + 1);
    }
}

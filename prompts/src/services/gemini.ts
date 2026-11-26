import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Runnable, RunnableConfig } from "@langchain/core/runnables";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { OutputParserException } from "@langchain/core/output_parsers";
import dotenv from "dotenv";
import { z } from "zod";

import { normalizeMessagesForGemini } from "./factory";

dotenv.config();

export default function modelGemini(temperature = 0.7, modelName?: string) {
    return new ChatGoogleGenerativeAI({
        apiKey: process.env.GEMINI_API_KEY,
        model: modelName ?? process.env.GEMINI_MODEL ?? "gemini-3.5-flash-lite",
        temperature,
    });
}

export async function callGemini<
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
        const formattedMessages = await prompt.formatMessages(data);
        const normalizedMessages =
            normalizeMessagesForGemini(formattedMessages);
        const result = (await llm.invoke(
            normalizedMessages,
        )) as Output;

        return result;
    } catch (error) {
        if (error instanceof OutputParserException) {
            if (retryIndex > 2) {
                console.error("Failed to parse LLM output. Giving up...");
                throw error;
            }

            console.warn("Failed to parse LLM output. Retrying...");
            return callGemini(prompt, llm, data, retryIndex + 1);
        }

        throw error;
    }
}

export type WithStructuredOutputGeminiOptions = {
    // Using Google Generative AI chat model
    chat: ChatGoogleGenerativeAI;
    schema: z.ZodTypeAny;
    name: string;
};

export function withStructuredOutputGemini({
    chat,
    schema,
    name,
}: WithStructuredOutputGeminiOptions) {
    // @ts-ignore
    return chat.withStructuredOutput(schema, {
        name,
        method: "json_schema",
        strict: true,
    });
}

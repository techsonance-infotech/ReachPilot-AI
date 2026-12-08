import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import chat, { call, withStructuredOutput } from "@/services/llm/openai";
import config from "@/config";

export async function runStructuredClassification<
    RunOutput extends Record<string, unknown>,
>(
    name: string,
    schema: z.ZodType<RunOutput>,
    systemPrompt: string,
    userPrompt: string,
): Promise<RunOutput> {
    const model = chat(0.1, config.gemini.MODEL);
    const structuredLlm = withStructuredOutput({
        chat: model,
        schema,
        name,
    });
    const prompt = ChatPromptTemplate.fromMessages([
        ["system", "{systemPrompt}"],
        ["user", "{userPrompt}"],
    ]);

    return call(prompt, structuredLlm, {
        systemPrompt,
        userPrompt,
    });
}

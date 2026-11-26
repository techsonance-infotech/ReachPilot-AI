import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { ChatOpenAI } from "@langchain/openai";
import { Runnable } from "@langchain/core/runnables";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { BaseMessage, SystemMessage } from "@langchain/core/messages";
import { z } from "zod";
import dotenv from "dotenv";

dotenv.config();

export type ChatModel = ChatGoogleGenerativeAI | ChatOpenAI;

export type UnifiedChatModel = (ChatGoogleGenerativeAI | ChatOpenAI) & {
    withStructuredOutput: <
        RunOutput extends Record<string, unknown> = Record<string, unknown>,
    >(
        schema: z.ZodType<RunOutput> | Record<string, unknown>,
        config?: Record<string, unknown>,
    ) => Runnable<BaseLanguageModelInput, RunOutput>;
};

/**
 * Normalizes messages for Google Generative AI:
 * Merges all system messages into a single SystemMessage at position 0.
 * Preserves the relative order of all other messages (human, ai, tool, etc.).
 * Only applied when LLM_PROVIDER is gemini.
 */
export function normalizeMessagesForGemini(
    messages: BaseMessage[],
): BaseMessage[] {
    const systemParts: string[] = [];
    const nonSystemMessages: BaseMessage[] = [];

    for (const msg of messages) {
        if (msg._getType() === "system") {
            const text =
                typeof msg.content === "string"
                    ? msg.content
                    : JSON.stringify(msg.content);
            if (text && text.trim()) {
                systemParts.push(text);
            }
        } else {
            nonSystemMessages.push(msg);
        }
    }

    if (systemParts.length === 0) {
        return nonSystemMessages;
    }

    const mergedSystemMessage = new SystemMessage(systemParts.join("\n\n"));
    return [mergedSystemMessage, ...nonSystemMessages];
}

/**
 * Creates an instantiated chat model based on the active provider.
 * LLM_PROVIDER defaults to "gemini".
 * If LLM_PROVIDER=gemini, GEMINI_API_KEY and GEMINI_MODEL are required.
 * If LLM_PROVIDER=openai, OPENAI_API_KEY is required.
 */
export function createChatModel(
    temperature = 0.7,
    modelName?: string,
): UnifiedChatModel {
    const provider = (process.env.LLM_PROVIDER || "gemini").toLowerCase();
    let model: ChatGoogleGenerativeAI | ChatOpenAI;

    if (provider === "openai") {
        const apiKey = process.env.OPENAI_API_KEY;
        const targetModel =
            modelName || process.env.OPENAI_MODEL || "gpt-4o-mini";

        if (!apiKey) {
            throw new Error(
                "Missing OPENAI_API_KEY in environment while LLM_PROVIDER is set to 'openai'",
            );
        }

        model = new ChatOpenAI({
            apiKey,
            model: targetModel,
            temperature,
            timeout: 60_000,
        });
    } else {
        // Default: Gemini
        const apiKey = process.env.GEMINI_API_KEY;
        const targetModel =
            modelName || process.env.GEMINI_MODEL || "gemini-3.5-flash-lite";

        if (!apiKey) {
            throw new Error(
                "Missing GEMINI_API_KEY in environment while LLM_PROVIDER is set to 'gemini'",
            );
        }

        model = new ChatGoogleGenerativeAI({
            apiKey,
            model: targetModel,
            temperature,
            maxRetries: 0,
        });
    }

    const unifiedModel = model as UnifiedChatModel;
    const origWithStructured = (model.withStructuredOutput as any).bind(model);
    unifiedModel.withStructuredOutput = function <
        RunOutput extends Record<string, unknown>,
    >(
        schema: z.ZodType<RunOutput> | Record<string, unknown>,
        config?: Record<string, unknown>,
    ) {
        if (model instanceof ChatGoogleGenerativeAI) {
            return origWithStructured(schema as any, {
                name: config?.name as string,
            });
        }
        return origWithStructured(schema as any, {
            name: config?.name as string,
            method: "json_schema",
            strict: true,
            ...config,
        });
    } as any;

    return unifiedModel;
}

export interface ClassifiedLLMError {
    isRpmLimit: boolean;
    isRpdLimit: boolean;
    isAuthOrConfigError: boolean;
    isSafetyBlocked: boolean;
    retryAfterSeconds?: number;
    rawMessage: string;
}

/**
 * Classifies an LLM error based on detailed quota identifiers and status codes.
 * Adheres to rule: classify RPM vs RPD from error details (per-day vs per-minute quota ID, retry delay), not the word "quota".
 */
export function classifyLLMError(error: unknown): ClassifiedLLMError {
    const err = error as Record<string, unknown> | null;
    const message =
        typeof err?.message === "string" ? err.message : String(error);
    const status = typeof err?.status === "number" ? err.status : undefined;
    const errorDetails = Array.isArray(err?.errorDetails)
        ? JSON.stringify(err.errorDetails)
        : "";
    const combined = (message + " " + errorDetails).toLowerCase();

    const is429 =
        status === 429 ||
        combined.includes("429") ||
        combined.includes("resource_exhausted");

    // RPD classification: check for daily quota ID or limit: 0 or PerDay
    const isRpdLimit =
        is429 &&
        (combined.includes("requestsperday") ||
            combined.includes("quota_limit_per_day") ||
            combined.includes("perday") ||
            combined.includes("daily quota") ||
            combined.includes("limit: 0"));

    // Extract retry delay if present
    let retryAfterSeconds: number | undefined;
    const retryMatch =
        message.match(/retry\s+after\s+(\d+)\s*(s|sec|seconds)?/i) ||
        message.match(/retrydelay["']?:\s*["']?(\d+)/i);
    if (retryMatch) {
        retryAfterSeconds = parseInt(retryMatch[1], 10);
    }

    const isRpmLimit = is429 && !isRpdLimit;

    // 401/403: auth or bad key
    const isAuthOrConfigError =
        status === 401 ||
        status === 403 ||
        combined.includes("api_key_invalid") ||
        combined.includes("api key not valid") ||
        combined.includes("permission_denied") ||
        combined.includes("unauthenticated");

    // Safety blocked
    const isSafetyBlocked =
        combined.includes("safety") ||
        combined.includes("blocked") ||
        combined.includes("harm_category");

    return {
        isRpmLimit,
        isRpdLimit,
        isAuthOrConfigError,
        isSafetyBlocked,
        retryAfterSeconds,
        rawMessage: message,
    };
}

/**
 * Computes the next midnight in America/Los_Angeles timezone.
 * Adheres to rule: Use America/Los_Angeles for quota reset logic. No hardcoded offsets or IST text.
 */
export function getNextMidnightLosAngeles(): string {
    const now = new Date();
    const laFormatter = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/Los_Angeles",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    });
    const parts = laFormatter.formatToParts(now);
    const year = parts.find((p) => p.type === "year")?.value;
    const month = parts.find((p) => p.type === "month")?.value;
    const day = parts.find((p) => p.type === "day")?.value;

    return `${year}-${month}-${day} 23:59:59 PT (America/Los_Angeles)`;
}

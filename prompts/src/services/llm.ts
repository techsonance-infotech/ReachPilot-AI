import { ChatOpenAI, ChatOpenAICallOptions } from "@langchain/openai";
import { ChatPromptTemplate } from "@langchain/core/prompts";
import { Runnable, RunnableConfig } from "@langchain/core/runnables";
import { BaseLanguageModelInput } from "@langchain/core/language_models/base";
import { OutputParserException } from "@langchain/core/output_parsers";
import dotenv from "dotenv";
import { z } from "zod";

dotenv.config();

export default function model(temperature = 0.7, modelName?: string) {
    const model = modelName || process.env.OPENAI_MODEL || "gpt-4o-mini";
    const isGPT5Model = model.toLowerCase().includes("gpt-5");

    return new ChatOpenAI({
        apiKey: process.env.OPENAI_API_KEY,
        model: model,
        ...(!isGPT5Model ? { temperature } : {}),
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
        const result = await prompt.pipe(llm).invoke(data);

        return result;
    } catch (error) {
        if (error instanceof OutputParserException) {
            if (retryIndex > 2) {
                console.error("Failed to parse LLM output. Giving up...");
                throw error;
            }

            console.warn("Failed to parse LLM output. Retrying...");
            return call(prompt, llm, data, retryIndex + 1);
        }

        throw error;
    }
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

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type OmitDistributive<T, K extends PropertyKey> = T extends any
    ? T extends object
        ? Id<OmitRecursively<T, K>>
        : T
    : never;
type Id<T> = {} & { [P in keyof T]: T[P] }; // Cosmetic use only makes the tooltips expad the type can be removed
type OmitRecursively<T, K extends PropertyKey> = Omit<
    { [P in keyof T]: OmitDistributive<T[P], K> },
    K
>;

export const keysToOmit = [
    "id",
    "_id",
    "apollo_id",
    "apolloId",
    "key",
    "startDate",
    "endDate",
    "start_date",
    "end_date",
    "createdAt",
    "updatedAt",
    "deletedAt",
    "created_at",
    "updated_at",
    "deleted_at",
    "organizationId",
    "organization_id",
    "twitter_url",
    "facebook_url",
    "github_url",
    "phone",
    "phone_number",
    "phone_numbers",
    "revealed_for_current_team",
    "show_intent",
    "is_likely_to_engage",
    "account_id",
    "workspace_id",
    "workspaceId",
] as const;

export function prepareInputForLLM<
    T extends Record<string, unknown>,
    K extends readonly string[] = never,
>(
    obj: T,
    options?: { additionalKeysToOmit?: K },
): Record<
    keyof OmitRecursively<
        T,
        ((K extends never ? readonly string[] : K) | typeof keysToOmit)[number]
    >,
    string
> {
    const { additionalKeysToOmit } = options ?? {};

    let returnObject = { ...obj };

    for (const key in returnObject) {
        if (
            typeof returnObject[key] === "object" &&
            returnObject[key] !== null &&
            returnObject[key] !== undefined
        ) {
            // @ts-expect-error
            returnObject[key] = removeNullishValues(returnObject[key]);
        }
    }

    // @ts-expect-error
    returnObject = omitKeys(returnObject, [
        ...keysToOmit,
        ...(additionalKeysToOmit ?? []),
    ]);

    // @ts-expect-error
    returnObject = stringifyValues(returnObject);

    // @ts-expect-error
    return returnObject;
}

export function removeNullishValues<
    T extends Record<string, unknown> | unknown[],
>(obj: T): Partial<T> {
    // @ts-expect-error
    const cleanedObj: Partial<T> = Array.isArray(obj) ? [] : {};

    if (Array.isArray(obj)) {
        // Handle the case where the input is an array
        for (const item of obj) {
            if (item && typeof item === "object") {
                const cleanedItem = removeNullishValues(
                    item as Record<string, unknown>,
                );
                if (Object.keys(cleanedItem).length > 0) {
                    // @ts-expect-error
                    cleanedObj.push(cleanedItem);
                }
            } else if (item !== null && item !== undefined && item !== "") {
                // @ts-expect-error
                cleanedObj.push(item);
            }
        }
    } else {
        for (const key in obj) {
            const value = obj[key];

            if (value !== null && value !== undefined && value !== "") {
                if (Array.isArray(value)) {
                    // Recursively remove nullish values from arrays
                    const cleanedArray = value
                        .map((item) => {
                            if (item && typeof item === "object") {
                                return removeNullishValues(
                                    item as Record<string, unknown>,
                                );
                            }
                            return item;
                        })
                        .filter(
                            (item) =>
                                item !== null &&
                                item !== undefined &&
                                item !== "",
                        );

                    if (cleanedArray.length > 0) {
                        // @ts-expect-error
                        cleanedObj[key] = cleanedArray;
                    }
                } else if (typeof value === "object") {
                    // Recursively remove nullish values from objects
                    const cleanedValue = removeNullishValues(
                        value as Record<string, unknown>,
                    );
                    if (Object.keys(cleanedValue).length > 0) {
                        // @ts-expect-error
                        cleanedObj[key] = cleanedValue;
                    }
                } else {
                    cleanedObj[key] = value;
                }
            }
        }
    }

    return cleanedObj;
}

export function omitKeys<
    T extends Record<string, unknown>,
    K extends readonly string[],
>(obj: T, keys: K): OmitRecursively<T, K[number]> {
    return (
        obj !== Object(obj)
            ? obj
            : Array.isArray(obj)
              ? obj.map((item) => omitKeys(item, keys))
              : Object.keys(obj)
                    .filter((k) => !keys.includes(k))
                    .reduce(
                        (acc, x) =>
                            // @ts-expect-error
                            Object.assign(acc, { [x]: omitKeys(obj[x], keys) }),
                        {},
                    )
    ) as OmitRecursively<T, K[number]>;
}

export function stringifyValues<T extends Record<string, unknown>>(
    obj: T,
): Record<string, unknown> {
    return Object.fromEntries(
        Object.entries(obj).map(([key, value]) => {
            if (typeof value === "object" && value !== null) {
                return [key, JSON.stringify(value)];
            } else if (
                typeof value === "object" &&
                (value === null || value === undefined)
            ) {
                return [key, "<No information provided>"];
            }
            return [key, value];
        }),
    );
}

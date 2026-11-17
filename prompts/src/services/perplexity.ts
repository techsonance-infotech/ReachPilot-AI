import { ChatPromptTemplate } from "@langchain/core/prompts";
import dotenv from "dotenv";
import { z } from "zod";
import axios, { AxiosError } from "axios";
import zodToJsonSchema from "zod-to-json-schema";

dotenv.config();

// Simple fallbacks for missing dependencies
const log = {
    debug: (...args: any[]) => console.log("[DEBUG]", ...args),
    error: (...args: any[]) => console.error("[ERROR]", ...args),
    warn: (...args: any[]) => console.warn("[WARN]", ...args),
};

const config = {
    perplexity: {
        CHAT_MODEL: "sonar" as const,
        API_KEY: process.env.PERPLEXITY_API_KEY || "",
    },
};

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

type PerplexityModel = "sonar-pro";

type PerplexityChatBody = {
    /**
     * The name of the model that will complete your prompt. Refer to Supported Models to find all the models offered.
     */
    model: PerplexityModel;

    /**
     * A list of messages comprising the conversation so far.
     */
    messages: {
        /**
         * The contents of the message in this turn of conversation.
         */
        content: string;

        /**
         * The role of the speaker in this turn of conversation. After the (optional) system message, user and assistant roles should alternate with user then assistant, ending in user.
         * Available options: 'system', 'user', 'assistant'
         */
        role: "system" | "user" | "assistant";
    }[];

    /**
     * The maximum number of completion tokens returned by the API. The total number of tokens requested in max_tokens plus the number of prompt tokens sent in messages must not exceed the context window token limit of model requested.
     * If left unspecified, the model will generate tokens until either it reaches its stop token or the end of its context window.
     */
    max_tokens?: number;

    /**
     * The amount of randomness in the response, valued between 0 inclusive and 2 exclusive.
     * Higher values are more random, and lower values are more deterministic.
     * Default: 0.2
     */
    temperature?: number;

    /**
     * The nucleus sampling threshold, valued between 0 and 1 inclusive.
     * Default: 0.9
     */
    top_p?: number;

    /**
     * Determines whether or not a request to an online model should return citations.
     * Default: false
     */
    return_citations?: boolean;

    /**
     * Given a list of domains, limit the citations used by the online model to URLs from the specified domains.
     */
    search_domain_filter?: string[];

    /**
     * Determines whether or not a request to an online model should return images.
     * Default: false
     */
    return_images?: boolean;

    /**
     * Determines whether or not a request to an online model should return related questions.
     * Default: false
     */
    return_related_questions?: boolean;

    /**
     * Returns search results within the specified time interval - does not apply to images.
     * Values include: 'month', 'week', 'day', 'hour'
     */
    search_recency_filter?: "month" | "week" | "day" | "hour";

    /**
     * The number of tokens to keep for highest top-k filtering, specified as an integer between 0 and 2048 inclusive.
     * If set to 0, top-k filtering is disabled.
     * Default: 0
     */
    top_k?: number;

    /**
     * Determines whether or not to incrementally stream the response with server-sent events with content-type: text/event-stream.
     * Default: false
     */
    stream?: boolean;

    /**
     * A value between -2.0 and 2.0. Positive values penalize new tokens based on whether they appear in the text so far,
     * increasing the model's likelihood to talk about new topics. Incompatible with frequency_penalty.
     * Default: 0
     */
    presence_penalty?: number;

    /**
     * A multiplicative penalty greater than 0. Values greater than 1.0 penalize new tokens based on their existing frequency in the text so far,
     * decreasing the model's likelihood to repeat the same line verbatim. Incompatible with presence_penalty.
     * Default: 1
     */
    frequency_penalty?: number;
};

type PerplexityChatResponse = {
    /**
     * A list of URLs that were used to generate the response.
     */
    citations?: string[];

    /**
     * An ID generated uniquely for each response.
     */
    id: string;

    /**
     * The model used to generate the response.
     */
    model: PerplexityModel;

    /**
     * The object type, which always equals 'chat.completion'.
     */
    object: "chat.completion";

    /**
     * The Unix timestamp (in seconds) of when the completion was created.
     */
    created: number;

    /**
     * The list of completion choices the model generated for the input prompt.
     */
    choices: {
        /**
         * The index of the choice in the list of generated choices.
         */
        index: number;

        /**
         * The reason the model stopped generating tokens.
         * Possible values: 'stop' (natural stopping point), 'length' (maximum tokens reached).
         */
        finish_reason: "stop" | "length";

        /**
         * The message generated by the model.
         */
        message: {
            /**
             * The content of the generated message.
             */
            content: string;

            /**
             * The role of the speaker in the generated message.
             */
            role: "system" | "user" | "assistant";
        };

        /**
         * The incrementally streamed next tokens. Only meaningful when stream = true.
         */
        delta?: {
            /**
             * The streamed content of the next token.
             */
            content?: string;
        };
    }[];

    /**
     * Usage statistics for the completion request.
     */
    usage?: {
        /**
         * The number of tokens provided in the request prompt.
         */
        prompt_tokens: number;

        /**
         * The number of tokens generated in the response output.
         */
        completion_tokens: number;

        /**
         * The total number of tokens used in the chat completion (prompt + completion).
         */
        total_tokens: number;
    };
};

type PerplexityPromptOptions<T extends z.ZodType> = {
    promptTemplate: ChatPromptTemplate;
    data?: Record<string, string>;
    schema?: T;
    options?: Omit<PerplexityChatBody, "messages" | "model">;
    debug?: boolean;
    retryIndex?: number;
    timeout?: number;
    modelName?: string;
};

export default async function perplexityPrompt<T extends z.ZodType>({
    promptTemplate,
    data,
    schema,
    options = {},
    debug = false,
    retryIndex = 0,
    timeout = 30_000,
    modelName,
}: PerplexityPromptOptions<T>): Promise<{
    data: z.infer<T>;
    citations?: string[];
}> {
    try {
        const formattedMessages = await promptTemplate.formatMessages(
            data ?? {},
        );
        // Basic request object
        const requestBody: Record<string, unknown> = {
            model: modelName ?? config.perplexity.CHAT_MODEL,
            messages: formattedMessages.map((message) => ({
                content: message.content,
                role: message.getType() === "human" ? "user" : "system",
            })),
            max_tokens: 800,
            temperature: 0.3,
            return_citations: true,
            return_images: false,
            return_related_questions: false,
            web_search_options: {
                search_context_size: "low",
            },
            ...options,
        };
        // Add response_format with json_schema if schema is provided
        if (schema) {
            requestBody.response_format = {
                type: "json_schema",
                json_schema: {
                    schema: zodToJsonSchema(schema),
                },
            };
        }

        if (debug) {
            log.debug("Perplexity prompt", {
                prompt: (
                    requestBody.messages as Array<{
                        content: string;
                        role: string;
                    }>
                ).reduce(
                    (acc, message) =>
                        acc + `${message.role}: ${message.content}\n`,
                    "",
                ),
            });
        }

        const response = await axios.post<PerplexityChatResponse>(
            "https://api.perplexity.ai/chat/completions",
            requestBody,
            {
                timeout,
                headers: {
                    Authorization: `Bearer ${config.perplexity.API_KEY}`,
                },
            },
        );

        if (debug) {
            log.debug("Perplexity response", {
                response: response.data,
            });
        }

        let parsedData;
        const responseContent = response.data.choices[0].message.content;

        // Parse the response content
        try {
            // Try direct JSON parsing first since we're using json_schema
            parsedData = JSON.parse(responseContent);
        } catch (parseError) {
            // Fallback to our existing parsing logic if direct parsing fails
            log.warn(
                "Direct JSON parsing failed, falling back to parseJsonMarkdown",
                {
                    error:
                        parseError instanceof Error
                            ? parseError.message
                            : String(parseError),
                },
            );
            parsedData = parseJsonMarkdown(responseContent) as z.infer<T>;

            if (!parsedData) {
                throw new Error("Failed to parse response from Perplexity");
            }
        }

        return {
            data: parsedData,
            citations: response.data.citations,
        };
    } catch (error) {
        if (retryIndex > 2) {
            log.error("Error at Perplexity. Giving up...", {
                error,
                attempt: retryIndex + 1,
                data,
                options,
            });
            throw error;
        }

        // Log the full error details for 400 errors
        if (error instanceof AxiosError) {
            log.error("Perplexity API Error Details:", {
                status: error.response?.status,
                statusText: error.response?.statusText,
                data: error.response?.data,
                requestData: error.config?.data,
                headers: error.config?.headers,
                url: error.config?.url,
            });
        }

        if (error instanceof AxiosError && error.code !== "ECONNABORTED") {
            log.warn(
                "Failed attempt: Error at Perplexity. Retrying in 5 seconds...",
                {
                    error,
                    attempt: retryIndex + 1,
                    data,
                    options,
                },
            );
            await wait(5_000);
        } else {
            log.warn("Failed attempt: Timeout at Perplexity. Retrying...", {
                error,
                attempt: retryIndex + 1,
                data,
                options,
            });
        }

        throw error;
    }
}

export function parsePartialJson(s: string) {
    // If the input is undefined, return null to indicate failure.
    if (typeof s === "undefined") {
        return null;
    }

    // Attempt to parse the string as-is.
    try {
        return JSON.parse(s);
    } catch (_error) {
        // Pass
    }

    // Initialize variables.
    let new_s = "";
    const stack = [];
    let isInsideString = false;
    let escaped = false;

    // Process each character in the string one at a time.
    for (let char of s) {
        if (isInsideString) {
            if (char === '"' && !escaped) {
                isInsideString = false;
            } else if (char === "\n" && !escaped) {
                char = "\\n"; // Replace the newline character with the escape sequence.
            } else if (char === "\\") {
                escaped = !escaped;
            } else {
                escaped = false;
            }
        } else {
            if (char === '"') {
                isInsideString = true;
                escaped = false;
            } else if (char === "{") {
                stack.push("}");
            } else if (char === "[") {
                stack.push("]");
            } else if (char === "}" || char === "]") {
                if (stack && stack[stack.length - 1] === char) {
                    stack.pop();
                } else {
                    // Mismatched closing character; the input is malformed.
                    return null;
                }
            }
        }

        // Append the processed character to the new string.
        new_s += char;
    }

    // If we're still inside a string at the end of processing,
    // we need to close the string.
    if (isInsideString) {
        new_s += '"';
    }

    // Close any remaining open structures in the reverse order that they were opened.
    for (let i = stack.length - 1; i >= 0; i -= 1) {
        new_s += stack[i];
    }

    // Attempt to parse the modified string as JSON.
    try {
        return JSON.parse(new_s);
    } catch (_error) {
        // If we still can't parse the string as JSON, return null to indicate failure.
        return null;
    }
}

export function parseJsonMarkdown(s: string, parser = parsePartialJson) {
    // eslint-disable-next-line no-param-reassign
    s = s.trim();
    const match = /```(json)?(.*)```/s.exec(s);
    if (!match) {
        return parser(s);
    } else {
        return parser(match[2]);
    }
}

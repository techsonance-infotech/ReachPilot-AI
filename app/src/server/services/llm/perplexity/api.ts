import { ChatPromptTemplate } from "@langchain/core/prompts";
import { z } from "zod";
import axios, { AxiosError } from "axios";
import zodToJsonSchema from "zod-to-json-schema";
import log from "@/server/utils/log";
import config from "@/server/config";
import { wait } from "@/common/utils/promise";
import { deductCredits } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";

type PerplexityModel = "sonar";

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

    /**
     * Web search options for controlling search behavior
     */
    web_search_options?: {
        search_context_size?: "low" | "medium" | "high";
    };

    /**
     * Controls the format of the model's output.
     * When type is "json_schema", the model's output will conform to the schema provided.
     */
    response_format?: {
        type: "json_schema";
        json_schema: {
            schema: unknown;
        };
    };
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
};

export default async function perplexityPrompt<T extends z.ZodType>({
    promptTemplate,
    data,
    schema,
    options = {},
    debug = false,
    retryIndex = 0,
    timeout = 30_000,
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
            model: config.perplexity.CHAT_MODEL,
            messages: formattedMessages.map((message) => ({
                content: message.content,
                role: message._getType() === "human" ? "user" : "system",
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

        deductCredits({
            creditType: CreditType.AiResearchCredits,
            amount: 1 / 3,
            description: "Perplexity research",
        });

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

            // Recursive call with incremented retry index
            return perplexityPrompt({
                promptTemplate,
                data,
                schema,
                options,
                debug,
                retryIndex: retryIndex + 1,
                timeout,
            });
        } else {
            log.warn("Failed attempt: Timeout at Perplexity. Retrying...", {
                error,
                attempt: retryIndex + 1,
                data,
                options,
            });

            // Recursive call with incremented retry index and shorter timeout
            return perplexityPrompt({
                promptTemplate,
                data,
                schema,
                options,
                debug,
                retryIndex: retryIndex + 1,
                timeout: Math.max(timeout - 5000, 15000), // Reduce timeout but not below 15s
            });
        }
    }
}

export function parsePartialJson(s: string) {
    // If the input is undefined, return null to indicate failure.
    if (typeof s === "undefined") {
        log.error("parsePartialJson received undefined input");
        return null;
    }

    // Handle non-string input
    if (typeof s !== "string") {
        log.error("parsePartialJson received non-string input", {
            type: typeof s,
        });
        return null;
    }

    // Clean the input string
    s = s.trim();

    // Try to identify and fix common JSON format issues
    // Replace Unicode quotes and other characters that can break JSON
    s = s
        .replace(/[\u2018\u2019]/g, "'")
        .replace(/[\u201C\u201D]/g, '"')
        .replace(/\n/g, "\\n");

    // Try to handle truncation by looking for missing closing brackets
    const openBrackets = (s.match(/\[/g) || []).length;
    const closeBrackets = (s.match(/\]/g) || []).length;
    const openBraces = (s.match(/\{/g) || []).length;
    const closeBraces = (s.match(/\}/g) || []).length;

    // Add closing brackets/braces if needed
    if (openBrackets > closeBrackets) {
        log.info("Fixing truncated JSON by adding missing close brackets", {
            missingCount: openBrackets - closeBrackets,
        });
        s += "]".repeat(openBrackets - closeBrackets);
    }

    if (openBraces > closeBraces) {
        log.info("Fixing truncated JSON by adding missing close braces", {
            missingCount: openBraces - closeBraces,
        });
        s += "}".repeat(openBraces - closeBraces);
    }

    // Attempt to parse the string as-is.
    try {
        return JSON.parse(s);
    } catch (_error) {
        // Log parsing error but continue with recovery approach
        log.info("Direct JSON parsing failed, attempting recovery", {
            inputLength: s.length,
            inputStart: s.substring(0, 100),
        });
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
                if (stack.length > 0 && stack[stack.length - 1] === char) {
                    stack.pop();
                } else {
                    // Mismatched closing character; the input is malformed.
                    log.error("Mismatched JSON structure detected", {
                        expectedClosingChar:
                            stack.length > 0 ? stack[stack.length - 1] : "none",
                        actualClosingChar: char,
                    });
                    // Instead of returning null, try to fix by ignoring this closing bracket
                    continue;
                }
            }
        }

        // Append the processed character to the new string.
        new_s += char;
    }

    // If we're still inside a string at the end of processing,
    // we need to close the string.
    if (isInsideString) {
        log.info("Fixing unclosed string in JSON");
        new_s += '"';
    }

    // Close any remaining open structures in the reverse order that they were opened.
    if (stack.length > 0) {
        log.info("Fixing unclosed structures in JSON", {
            unclosedCount: stack.length,
            unclosedTypes: stack.join(""),
        });
    }

    for (let i = stack.length - 1; i >= 0; i -= 1) {
        new_s += stack[i];
    }

    // One more attempt: if it looks like an array but has trailing commas, fix those
    new_s = new_s.replace(/,\s*(\]|\})/g, "$1");

    // Attempt to parse the modified string as JSON.
    try {
        const result = JSON.parse(new_s);
        log.info("Successfully recovered and parsed malformed JSON");
        return result;
    } catch (error) {
        // If we still can't parse the string as JSON, do a hail mary attempt
        try {
            // Try to extract just the array part if it exists
            const arrayMatch = /\[\s*\{.*\}\s*\]/s.exec(new_s);
            if (arrayMatch) {
                const arrayPart = arrayMatch[0];
                log.info(
                    "Attempting to parse just the array portion of the JSON",
                );
                return JSON.parse(arrayPart);
            }
        } catch (_) {
            // Ignore this error and continue to final error
        }

        // If we still can't parse the string as JSON, return null to indicate failure.
        log.error("Failed to parse JSON even after recovery attempt", {
            errorMessage:
                error instanceof Error ? error.message : String(error),
            fixedStringStart: new_s.substring(0, 100),
        });
        return null;
    }
}

export function parseJsonMarkdown(s: string, parser = parsePartialJson) {
    // eslint-disable-next-line no-param-reassign
    if (typeof s !== "string") {
        log.error("parseJsonMarkdown received non-string input", {
            inputType: typeof s,
        });
        return null;
    }

    // First, clean the input string of any unwanted characters
    s = s.trim();

    // Handle the case where there's a single quote at the beginning (as seen in the response)
    if (s.startsWith("'")) {
        s = s.substring(1);
    }

    // Log input characteristics for debugging
    log.info("parseJsonMarkdown input characteristics", {
        length: s.length,
        startsWithBacktick: s.startsWith("```"),
        endsWithBacktick: s.endsWith("```"),
        firstChar: s.charAt(0),
        lastChar: s.charAt(s.length - 1),
        first20Chars: s.substring(0, 20),
    });

    // First try to extract content from markdown code block
    const match = /```(json)?(.*)```/s.exec(s);

    if (match) {
        log.info("Markdown code block found, extracting content");
        return parser(match[2]);
    }

    // If that fails, try to find JSON array or object directly
    const jsonStartIndex = s.indexOf("[");
    const jsonObjectStartIndex = s.indexOf("{");

    if (jsonStartIndex >= 0 || jsonObjectStartIndex >= 0) {
        const startIndex =
            jsonStartIndex >= 0
                ? jsonObjectStartIndex >= 0
                    ? Math.min(jsonStartIndex, jsonObjectStartIndex)
                    : jsonStartIndex
                : jsonObjectStartIndex;

        log.info("Found potential JSON start at index", { startIndex });

        // Try to extract just the JSON part
        const potentialJson = s.substring(startIndex);
        const result = parser(potentialJson);

        if (result) {
            log.info(
                "Successfully parsed JSON after extracting from position",
                { startIndex },
            );
            return result;
        }
    }

    // If no special handling worked, try parsing the whole string
    log.info("No markdown code block found, parsing as plain text");
    return parser(s);
}

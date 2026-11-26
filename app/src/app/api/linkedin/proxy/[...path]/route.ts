import config from "@/server/config";
import logger from "@/server/utils/log";
import { NextRequest, NextResponse } from "next/server";
import axios, { AxiosRequestConfig, AxiosInstance, AxiosError } from "axios";
import { z } from "zod";

const LINKEDIN_API_URL = config.linkedIn.apiUrl;
const LINKEDIN_X_API_KEY = config.linkedIn.xApiKey;

// Check if LinkedIn API is configured
if (!LINKEDIN_API_URL || !LINKEDIN_X_API_KEY) {
    logger.warn(
        "LinkedIn API not configured - LinkedIn features will be disabled",
        {
            hasApiUrl: !!LINKEDIN_API_URL,
            hasApiKey: !!LINKEDIN_X_API_KEY,
        },
    );
}

// Create a custom axios instance with baseURL and interceptors
const linkedInAxios: AxiosInstance = axios.create({
    baseURL: LINKEDIN_API_URL || undefined,
});

// Request interceptor to add the x-api-key header
linkedInAxios.interceptors.request.use((config) => {
    config.headers = config.headers || {};
    config.headers["x-api-key"] = LINKEDIN_X_API_KEY || "";
    return config;
});

// Validation function to sanitize JSON objects
function sanitizeObject(obj: unknown, maxDepth: number = 50): unknown {
    if (maxDepth <= 0) {
        throw new Error("Object too deeply nested");
    }

    if (obj === null || typeof obj !== "object") {
        return obj;
    }

    if (Array.isArray(obj)) {
        return obj.map((item) => sanitizeObject(item, maxDepth - 1));
    }

    const sanitized: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(obj as Record<string, unknown>)) {
        // Validate key is safe
        if (typeof key !== "string" || key.length > 100) {
            continue;
        }

        // Skip potentially dangerous keys
        if (
            key.startsWith("__") ||
            key.includes("prototype") ||
            key.includes("constructor")
        ) {
            continue;
        }

        sanitized[key] = sanitizeObject(value, maxDepth - 1);
    }

    return sanitized;
}

// Validation schema for request body size and structure
const requestBodySchema = z
    .object({})
    .passthrough()
    .refine(
        (data) => {
            // Check if the JSON string would be too large
            const jsonString = JSON.stringify(data);
            return jsonString.length <= 10485760; // 10MB limit (increased from 10KB to support large campaign data)
        },
        {
            message: "Request body too large",
        },
    );

// Validate path segments for security
function validatePathSegments(pathSegments: string[]): boolean {
    if (!pathSegments || pathSegments.length === 0) {
        return false;
    }

    for (const segment of pathSegments) {
        if (!segment || typeof segment !== "string") {
            return false;
        }

        // Check for path traversal attempts
        if (segment.includes("..") || segment.includes("//")) {
            return false;
        }

        // Check for dangerous characters
        if (
            segment.includes("<") ||
            segment.includes(">") ||
            segment.includes("&")
        ) {
            return false;
        }

        // Reasonable length limit
        if (segment.length > 100) {
            return false;
        }
    }

    return true;
}

export async function GET(
    request: NextRequest,
    props: { params: Promise<{ path: string[] }> },
) {
    const params = await props.params;
    return handleRequest(request, params.path, "GET");
}

export async function POST(
    request: NextRequest,
    props: { params: Promise<{ path: string[] }> },
) {
    const params = await props.params;
    return handleRequest(request, params.path, "POST");
}

export async function PUT(
    request: NextRequest,
    props: { params: Promise<{ path: string[] }> },
) {
    const params = await props.params;
    return handleRequest(request, params.path, "PUT");
}

export async function DELETE(
    request: NextRequest,
    props: { params: Promise<{ path: string[] }> },
) {
    const params = await props.params;
    return handleRequest(request, params.path, "DELETE");
}

export async function PATCH(
    request: NextRequest,
    props: { params: Promise<{ path: string[] }> },
) {
    const params = await props.params;
    return handleRequest(request, params.path, "PATCH");
}

async function handleRequest(
    request: NextRequest,
    pathSegments: string[],
    method: string,
) {
    // Return early if LinkedIn API is not configured
    if (!LINKEDIN_API_URL || !LINKEDIN_X_API_KEY) {
        logger.warn("LinkedIn API request blocked - service not configured", {
            path: pathSegments.join("/"),
            method,
        });
        return NextResponse.json(
            {
                error: "LinkedIn service not configured",
                message:
                    "LinkedIn API integration is not available in this environment",
            },
            { status: 503 },
        );
    }

    // Validate path segments for security
    if (!validatePathSegments(pathSegments)) {
        logger.warn("Invalid path segments in LinkedIn proxy request", {
            pathSegments,
            method,
        });
        return NextResponse.json(
            {
                error: "Invalid request path",
                message: "The request path contains invalid characters",
            },
            { status: 400 },
        );
    }

    try {
        const path = pathSegments.join("/");
        const url = new URL(request.url);
        const searchParams = url.search;

        const headers: Record<string, string> = {};
        request.headers.forEach((value: string, key: string) => {
            if (key !== "host") {
                headers[key] = value;
            }
        });

        const requestConfig: AxiosRequestConfig = {
            method,
            url: `${path}${searchParams}`,
            headers,
            responseType: "json",
        };

        if (method !== "GET" && method !== "HEAD") {
            const contentType = request.headers.get("content-type");
            if (contentType && contentType.includes("application/json")) {
                try {
                    const body = await request.json();

                    // Validate and sanitize the request body
                    const validationResult = requestBodySchema.safeParse(body);
                    if (!validationResult.success) {
                        const jsonString = JSON.stringify(body);
                        const bodySizeKB = (jsonString.length / 1024).toFixed(
                            2,
                        );
                        logger.warn("Invalid request body in LinkedIn proxy", {
                            error: validationResult.error.message,
                            validationErrors: validationResult.error.errors,
                            method,
                            path,
                            bodySize: `${bodySizeKB}KB`,
                            bodyKeys: Object.keys(body || {}),
                        });
                        return NextResponse.json(
                            {
                                error: "Invalid request body",
                                message: "Request body validation failed",
                                details: validationResult.error.errors,
                            },
                            { status: 400 },
                        );
                    }

                    // Sanitize the request body to prevent injection attacks
                    const sanitizedBody = sanitizeObject(validationResult.data);
                    requestConfig.data = sanitizedBody;
                } catch (sanitizeError) {
                    logger.warn("Request body sanitization failed", {
                        error:
                            sanitizeError instanceof Error
                                ? sanitizeError.message
                                : "Unknown error",
                        method,
                        path,
                    });
                    return NextResponse.json(
                        {
                            error: "Invalid request body",
                            message: "Request body contains invalid data",
                        },
                        { status: 400 },
                    );
                }
            } else {
                const textBody = await request.text();
                // Limit text body size
                if (textBody.length > 10485760) {
                    // 10MB limit (increased from 10KB to support large campaign data)
                    return NextResponse.json(
                        {
                            error: "Request body too large",
                            message: "Text body exceeds size limit",
                        },
                        { status: 413 },
                    );
                }
                requestConfig.data = textBody;
            }
        }

        const response = await linkedInAxios(requestConfig);

        const responseHeaders = new Headers();
        Object.entries(response.headers).forEach(([key, value]) => {
            if (value !== undefined) {
                responseHeaders.set(key, value.toString());
            }
        });

        return NextResponse.json(response.data, {
            status: response.status,
            statusText: response.statusText,
            headers: responseHeaders,
        });
    } catch (error) {
        const baseMetadata = {
            path: pathSegments.join("/"),
            method,
            url: `${method} ${request.url}`,
        };
        if (error instanceof AxiosError) {
            const status = error.response?.status ?? error.status;
            const meta = {
                ...baseMetadata,
                body: request.body,
                error: error.message,
                status,
                data: error.response?.data,
            };
            if (status && status >= 500) {
                logger.error("Failed to proxy request to LinkedIn API", meta);
            } else {
                logger.warn("Failed to proxy request to LinkedIn API", meta);
            }
        } else if (error instanceof Error) {
            logger.error("Failed to proxy request to LinkedIn API", {
                ...baseMetadata,
                error: error.message,
            });
        } else {
            logger.error(
                "Failed to proxy request to LinkedIn API",
                baseMetadata,
            );
        }

        if (error instanceof AxiosError && error.response) {
            return NextResponse.json(
                error.response.data || { error: "LinkedIn API error" },
                { status: error.response.status },
            );
        }

        if (
            error instanceof AxiosError &&
            (error.code === "ECONNREFUSED" || error.code === "ENOTFOUND")
        ) {
            return NextResponse.json(
                {
                    error: "LinkedIn API offline",
                    message: `Cannot connect to LinkedIn service at ${LINKEDIN_API_URL}. Service is offline.`,
                },
                { status: 503 },
            );
        }

        return NextResponse.json(
            {
                error: "Failed to proxy request to LinkedIn API",
                message:
                    error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}

import { z } from "zod";

/**
 * Utility functions for input validation and sanitization
 * to prevent SQL injection and other security vulnerabilities
 */

/**
 * Validates and sanitizes a UUID string
 * @param value - The value to validate
 * @returns The sanitized UUID or null if invalid
 */
export function sanitizeUuid(value: unknown): string | null {
    if (typeof value !== "string") {
        return null;
    }

    // UUID v4 regex pattern
    const uuidRegex =
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    return uuidRegex.test(value) ? value : null;
}

/**
 * Validates and sanitizes a string for safe database operations
 * @param value - The value to validate
 * @param maxLength - Maximum allowed length
 * @returns The sanitized string or null if invalid
 */
export function sanitizeString(value: unknown, maxLength = 255): string | null {
    if (typeof value !== "string") {
        return null;
    }

    // Remove any potentially dangerous characters
    const sanitized = value
        .trim()
        .replace(/[<>'"]/g, "") // Remove common SQL injection characters
        .substring(0, maxLength);

    return sanitized.length > 0 ? sanitized : null;
}

/**
 * Validates and sanitizes a subscription ID
 * @param value - The value to validate
 * @returns The sanitized subscription ID or null if invalid
 */
export function sanitizeSubscriptionId(value: unknown): string | null {
    return sanitizeUuid(value);
}

/**
 * Validates and sanitizes a workspace ID
 * @param value - The value to validate
 * @returns The sanitized workspace ID or null if invalid
 */
export function sanitizeWorkspaceId(value: unknown): string | null {
    return sanitizeUuid(value);
}

/**
 * Validates and sanitizes a campaign ID
 * @param value - The value to validate
 * @returns The sanitized campaign ID or null if invalid
 */
export function sanitizeCampaignId(value: unknown): string | null {
    return sanitizeUuid(value);
}

/**
 * Validates and sanitizes a date string
 * @param value - The value to validate
 * @returns The sanitized ISO date string or null if invalid
 */
export function sanitizeDate(value: unknown): string | null {
    if (typeof value !== "string") {
        return null;
    }

    const date = new Date(value);
    if (isNaN(date.getTime())) {
        return null;
    }

    return date.toISOString();
}

/**
 * Validates and sanitizes an array of strings
 * @param value - The value to validate
 * @param maxLength - Maximum length for each string
 * @param maxItems - Maximum number of items in array
 * @returns The sanitized array or null if invalid
 */
export function sanitizeStringArray(
    value: unknown,
    maxLength = 255,
    maxItems = 100,
): string[] | null {
    if (!Array.isArray(value)) {
        return null;
    }

    if (value.length > maxItems) {
        return null;
    }

    const sanitized = value
        .map((item) => sanitizeString(item, maxLength))
        .filter((item): item is string => item !== null);

    return sanitized.length === value.length ? sanitized : null;
}

/**
 * Zod schema for subscription-related input validation
 */
export const subscriptionInputSchema = z.object({
    subscriptionId: z.string().uuid(),
    workspaceId: z.string().uuid(),
    planId: z.string().uuid(),
    status: z.enum(["active", "cancelled", "paused", "expired"]),
    renewalPeriod: z.enum(["monthly", "yearly"]),
    autoCreditTopup: z.boolean().optional(),
    threshold: z.number().min(0).max(100).optional(),
    topupAmount: z.number().min(0).optional(),
});

/**
 * Validates subscription input using Zod schema
 * @param input - The input to validate
 * @returns The validated and sanitized input or null if invalid
 */
export function validateSubscriptionInput(input: unknown) {
    try {
        return subscriptionInputSchema.parse(input);
    } catch {
        return null;
    }
}

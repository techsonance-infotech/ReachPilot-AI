import { z } from "zod";
import type { ScraperRawItemRow } from "@reachpilot-ai/db";
import { CLASSIFIER_PROMPT_VERSION } from "../lib/constants";
import { runStructuredClassification } from "../lib/llm";

export const classifiedItemSchema = z.object({
    external_id: z.string(),
    is_buyer: z.boolean(),
    reject_reason: z.string().nullable(),
    company_name: z.string().nullable(),
    company_domain_hint: z.string().nullable(),
    founder_names: z.array(z.string()).default([]),
    buying_signals: z.array(z.string()).default([]),
    need_summary: z.string(),
    reason: z.string(),
    service_match: z.enum([
        "AI integration",
        "MVP",
        "web app",
        "mobile",
        "automation",
    ]),
    funding_round: z.string().nullable(),
    funding_amount: z.string().nullable(),
    funding_amount_usd: z.number().nullable(),
    country: z.string().nullable(),
    confidence: z.number().min(0).max(1),
});

// Gemini v1beta response_schema rejects nullable union types (`type: ["string", "null"]`).
// Use flat primitives for the LLM schema and normalize empty values back to null.
const geminiClassifiedItemSchema = z.object({
    external_id: z.string(),
    is_buyer: z.boolean(),
    reject_reason: z
        .string()
        .describe("Reason if not a buyer, or empty string if is_buyer is true"),
    company_name: z
        .string()
        .describe("Startup or company name, or empty string if unknown"),
    company_domain_hint: z
        .string()
        .describe("Company apex domain like acme.ai, or empty string if unknown"),
    founder_names: z
        .array(z.string())
        .describe("Founder or CEO/CTO names found in text, or empty array"),
    buying_signals: z
        .array(z.string())
        .describe("Applicable signal codes from instructions, or empty array"),
    need_summary: z.string(),
    reason: z.string(),
    service_match: z.enum([
        "AI integration",
        "MVP",
        "web app",
        "mobile",
        "automation",
    ]),
    funding_round: z
        .string()
        .describe("Funding round like Seed or Series A, or empty string if none"),
    funding_amount: z
        .string()
        .describe("Formatted funding amount like $2.5M, or empty string if none"),
    funding_amount_usd: z
        .number()
        .describe("Numeric USD funding amount like 2500000, or 0 if unknown"),
    country: z
        .string()
        .describe("2-letter country code or name, or empty string if unknown"),
    confidence: z.number().min(0).max(1),
});

const batchClassificationResponseSchema = z.object({
    items: z.array(geminiClassifiedItemSchema),
});

export type ClassifiedItem = z.infer<typeof classifiedItemSchema>;

const SYSTEM_PROMPT = `You are qualifying B2B leads for a boutique software and AI engineering studio that builds MVPs, web/mobile apps, AI agents, and workflow automation for small funded or launching startups.

Given raw items from Product Hunt, TechCrunch, or Hacker News, evaluate EACH item by its exact external_id and return strict structured JSON.

Rules:
- Mark is_buyer = true ONLY when a startup or founder has a plausible near-term need for external software/AI/MVP engineering help.
- Mark is_buyer = false for: recruiters, staffing firms, agencies/dev shops advertising services, "SEEKING WORK" freelancers advertising themselves, huge enterprise corporations (>200 employees), or pure consumer news with no company.
- Return exact signal codes inside buying_signals from:
  "explicit_freelancer_need", "recent_early_funding", "funding_sweet_spot", "new_product_small_team", "hiring_first_engineer", "small_company_concrete_need", "non_tech_solo_founder", "large_team", "unclear_need".
- need_summary: 1 concrete sentence describing what they appear to need built or scaled.
- reason: 1 personalized, factual outreach hook referencing their launch, funding, or post (no hype, no em dashes).
- Keep confidence between 0 and 1. Use < 0.65 whenever intent or company identity is vague.
- For unknown optional strings return "" and for unknown funding_amount_usd return 0.
- Do NOT use em dashes or en dashes anywhere.`;

export function buildClassifierUserPrompt(items: ScraperRawItemRow[]): string {
    const serialized = items.map((item) => ({
        external_id: item.external_id,
        source: item.source,
        source_url: item.source_url,
        title: item.title,
        posted_at: item.posted_at,
        meta: item.meta,
        text: item.text.slice(0, 2500),
    }));

    return `Classify the following ${items.length} items:\n${JSON.stringify(serialized, null, 2)}`;
}

function emptyToNull(value: string): string | null {
    const trimmed = value.trim();
    return trimmed.length > 0 ? trimmed : null;
}

export async function classifyRawItemsBatch(
    items: ScraperRawItemRow[],
): Promise<{
    promptVersion: string;
    results: Map<string, ClassifiedItem>;
}> {
    if (items.length === 0) {
        return {
            promptVersion: CLASSIFIER_PROMPT_VERSION,
            results: new Map(),
        };
    }

    const userPrompt = buildClassifierUserPrompt(items);
    const response = await runStructuredClassification(
        "classify_buying_signal_leads",
        batchClassificationResponseSchema,
        SYSTEM_PROMPT,
        userPrompt,
    );

    const results = new Map<string, ClassifiedItem>();
    for (const classified of response.items) {
        results.set(classified.external_id, {
            external_id: classified.external_id,
            is_buyer: classified.is_buyer,
            reject_reason: emptyToNull(classified.reject_reason),
            company_name: emptyToNull(classified.company_name),
            company_domain_hint: emptyToNull(classified.company_domain_hint),
            founder_names: classified.founder_names ?? [],
            buying_signals: classified.buying_signals ?? [],
            need_summary: classified.need_summary,
            reason: classified.reason,
            service_match: classified.service_match,
            funding_round: emptyToNull(classified.funding_round),
            funding_amount: emptyToNull(classified.funding_amount),
            funding_amount_usd:
                classified.funding_amount_usd > 0
                    ? classified.funding_amount_usd
                    : null,
            country: emptyToNull(classified.country),
            confidence: classified.confidence,
        });
    }

    return {
        promptVersion: CLASSIFIER_PROMPT_VERSION,
        results,
    };
}

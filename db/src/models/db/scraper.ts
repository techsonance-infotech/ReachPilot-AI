import { z } from "zod";
import { json } from "../common";

export const scraperSource = z.enum([
    "product_hunt",
    "techcrunch",
    "hacker_news",
]);

export const scraperEmailStatus = z.enum([
    "valid",
    "risky",
    "invalid",
    "none",
]);

export const scraperLeadStatus = z.enum([
    "new",
    "ready",
    "queued",
    "sent",
    "replied",
    "skip",
]);

export const scraperTier = z.enum(["A", "B", "C"]);

export const scraperRunStatus = z.enum(["running", "completed", "failed"]);

export const scraperRunTriggerType = z.enum(["cron", "manual"]);

export const scraperBuyingSignalItem = z.object({
    code: z.string(),
    label: z.string(),
    points: z.number(),
});

export const scraperRawItemRow = z.object({
    id: z.string().uuid(),
    workspace_id: z.string().uuid(),
    source: scraperSource,
    source_url: z.string(),
    external_id: z.string(),
    title: z.string(),
    text: z.string(),
    meta: json.default({}),
    posted_at: z.string(),
    processed: z.boolean().default(false),
    processing_error: z.string().nullable(),
    prompt_version: z.string().nullable(),
    created_at: z.string(),
});

export const scraperRawItemInsert = scraperRawItemRow.partial({
    id: true,
    meta: true,
    processed: true,
    processing_error: true,
    prompt_version: true,
    created_at: true,
});

export const scraperRawItemUpdate = scraperRawItemRow.partial();

export const scraperLeadRow = z.object({
    id: z.string().uuid(),
    workspace_id: z.string().uuid(),
    raw_item_id: z.string().uuid().nullable(),
    first_name: z.string().nullable(),
    last_name: z.string().nullable(),
    role: z.string().nullable(),
    company_name: z.string(),
    domain: z.string().nullable(),
    country: z.string().nullable(),
    linkedin_url: z.string().nullable(),
    linkedin_search_url: z.string().nullable(),
    email: z.string().nullable(),
    email_status: scraperEmailStatus.default("none"),
    funded: z.boolean().default(false),
    funding_round: z.string().nullable(),
    funding_amount: z.string().nullable(),
    funding_amount_usd: z.number().nullable(),
    funding_date: z.string().nullable(),
    need_summary: z.string(),
    buying_signals: z.array(scraperBuyingSignalItem).default([]),
    reason: z.string(),
    service_match: z.string(),
    confidence: z.number().default(0),
    prompt_version: z.string(),
    score: z.number().int().default(0),
    tier: scraperTier,
    source: scraperSource,
    source_url: z.string(),
    signal_date: z.string(),
    status: scraperLeadStatus.default("new"),
    contact_id: z.string().uuid().nullable(),
    crm_lead_id: z.string().uuid().nullable(),
    campaign_id: z.string().uuid().nullable(),
    contacted_at: z.string().nullable(),
    dedupe_key: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
});

export const scraperLeadInsert = scraperLeadRow.partial({
    id: true,
    raw_item_id: true,
    first_name: true,
    last_name: true,
    role: true,
    domain: true,
    country: true,
    linkedin_url: true,
    linkedin_search_url: true,
    email: true,
    email_status: true,
    funded: true,
    funding_round: true,
    funding_amount: true,
    funding_amount_usd: true,
    funding_date: true,
    buying_signals: true,
    confidence: true,
    score: true,
    status: true,
    contact_id: true,
    crm_lead_id: true,
    campaign_id: true,
    contacted_at: true,
    dedupe_key: true,
    created_at: true,
    updated_at: true,
});

export const scraperLeadUpdate = scraperLeadRow.partial();

export const scraperRunRow = z.object({
    id: z.string().uuid(),
    workspace_id: z.string().uuid(),
    job_type: z.string(),
    trigger_type: scraperRunTriggerType.default("cron"),
    started_at: z.string(),
    finished_at: z.string().nullable(),
    status: scraperRunStatus.default("running"),
    items_fetched: z.number().int().default(0),
    items_new: z.number().int().default(0),
    items_classified: z.number().int().default(0),
    leads_created: z.number().int().default(0),
    leads_skipped_dedupe: z.number().int().default(0),
    errors: z.array(z.string()).default([]),
});

export const scraperRunInsert = scraperRunRow.partial({
    id: true,
    trigger_type: true,
    started_at: true,
    finished_at: true,
    status: true,
    items_fetched: true,
    items_new: true,
    items_classified: true,
    leads_created: true,
    leads_skipped_dedupe: true,
    errors: true,
});

export const scraperRunUpdate = scraperRunRow.partial();

export type ScraperSource = z.infer<typeof scraperSource>;
export type ScraperEmailStatus = z.infer<typeof scraperEmailStatus>;
export type ScraperLeadStatus = z.infer<typeof scraperLeadStatus>;
export type ScraperTier = z.infer<typeof scraperTier>;
export type ScraperRunStatus = z.infer<typeof scraperRunStatus>;
export type ScraperRunTriggerType = z.infer<typeof scraperRunTriggerType>;
export type ScraperBuyingSignalItem = z.infer<typeof scraperBuyingSignalItem>;
export type ScraperRawItemRow = z.infer<typeof scraperRawItemRow>;
export type ScraperRawItemInsert = z.infer<typeof scraperRawItemInsert>;
export type ScraperRawItemUpdate = z.infer<typeof scraperRawItemUpdate>;
export type ScraperLeadRow = z.infer<typeof scraperLeadRow>;
export type ScraperLeadInsert = z.infer<typeof scraperLeadInsert>;
export type ScraperLeadUpdate = z.infer<typeof scraperLeadUpdate>;
export type ScraperRunRow = z.infer<typeof scraperRunRow>;
export type ScraperRunInsert = z.infer<typeof scraperRunInsert>;
export type ScraperRunUpdate = z.infer<typeof scraperRunUpdate>;

import { z } from "zod";
import { subscriptionCreditSource } from "./enums";

export const subscriptionCreditRow = z.object({
    id: z.string(),
    subscription_id: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    expires_at: z.string().nullable(),

    campaign_credits: z.number(),
    email_credits: z.number(),
    lead_search_credits: z.number(),
    lead_enrichment_credits: z.number(),
    video_credits: z.number(),
    customer_fit_credits: z.number(),
    seat_credits: z.number(),
    workspace_credits: z.number(),
    email_warmup_credits: z.number(),
    linkedin_credits: z.number(),
    bundle_credits: z.number().default(0),
    one_time_setup_credits: z.number().default(0),
    uploaded_contacts_per_month: z.number(),
    reachpilot_leads_per_month: z.number(),
    reachpilot_emails_per_month: z.number(),
    ab_tests: z.number(),
    chat_support: z.boolean().optional(),
    export_capabilities: z.boolean().optional(),
    advanced_analytics: z.boolean().optional(),
    hubspot_integration: z.boolean().optional(),
    salesforce_integration: z.boolean().optional(),
    ai_research_credits: z.number().optional(),
    dedicated_ip_credits: z.number().optional(),
    source: subscriptionCreditSource.optional(),
    // LinkedIn-specific credits
    linkedin_campaigns: z.number(),
    linkedin_seats: z.number(),
    linkedin_connects_per_day: z.number(),
    linkedin_messages_per_day: z.number(),
    linkedin_interacts_per_day: z.number(),
    linkedin_follows_per_day: z.number(),
    linkedin_leadsearch_per_day: z.number(),
    linkedin_lead_credits: z.number(),
    visitor_reveal_credits: z.number(),
});

export const subscriptionCreditInsert = subscriptionCreditRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
});

export const subscriptionCreditUpdate = subscriptionCreditRow.partial();

export type SubscriptionCreditRow = z.infer<typeof subscriptionCreditRow>;
export type SubscriptionCreditInsert = z.infer<typeof subscriptionCreditInsert>;
export type SubscriptionCreditUpdate = z.infer<typeof subscriptionCreditUpdate>;

import { z } from "zod";

export const pricingPlanRow = z.object({
    id: z.string(),
    plan_name: z.string(),
    plan_level: z.number(),
    video_email: z.boolean(),
    gif_email: z.boolean(),
    interval: z.string(),
    monthly_price: z.number(),
    annual_price: z.number(),
    linkedin_campaign: z.boolean(),
    newsletter: z.boolean(),
    feedback_loop: z.boolean(),
    created_at: z.string(),
    updated_at: z.string(),
    stripe_product_id: z.string(),
    workspace_credits: z.number(),
    seat_credits: z.number(),
    email_credits: z.number(),
    campaign_credits: z.number(),
    lead_search_credits: z.number(),
    lead_enrichment_credits: z.number(),
    video_credits: z.number(),
    customer_fit_credits: z.number(),
    email_warmup_credits: z.number(),
    linkedin_credits: z.number(),
    uploaded_contacts_per_month: z.number(),
    reachpilot_leads_per_month: z.number(),
    reachpilot_emails_per_month: z.number(),
    ab_tests: z.number(),
    chat_support: z.boolean(),
    export_capabilities: z.boolean(),
    advanced_analytics: z.boolean(),
    hubspot_integration: z.boolean(),
    salesforce_integration: z.boolean(),
    is_most_popular: z.boolean(),
    is_enterprise_plan: z.boolean().nullable(),
    discount_annually: z.number(),
    ai_research_credits: z.number(),
    description: z.string().nullable(),
    what_others_typically_charge: z.string().nullable(),
    sdr_cost: z.string().nullable(),
    linkedin_lead_credits: z.number(),
    dedicated_ip_credits: z.number(),
    // LinkedIn-specific credits
    linkedin_campaigns: z.number(),
    linkedin_seats: z.number(),
    linkedin_connects_per_day: z.number(),
    linkedin_messages_per_day: z.number(),
    linkedin_interacts_per_day: z.number(),
    linkedin_follows_per_day: z.number(),
    linkedin_leadsearch_per_day: z.number(),
    visitor_reveal_credits: z.number(),
    is_deprecated: z.boolean(),
});

export const pricingPlanInsert = pricingPlanRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
});

export const pricingPlanUpdate = pricingPlanRow.partial();

export type PricingPlanRow = z.infer<typeof pricingPlanRow>;
export type PricingPlanInsert = z.infer<typeof pricingPlanInsert>;
export type PricingPlanUpdate = z.infer<typeof pricingPlanUpdate>;

import { subscriptionRowWithRelationships } from "@reachpilot-ai/db";
import { z } from "zod";

const PlanSchema = z.object({
    id: z.string(),
    object: z.literal("plan"),
    active: z.boolean(),
    aggregate_usage: z.null(),
    amount: z.number(),
    amount_decimal: z.string(),
    billing_scheme: z.string(),
    created: z.number(),
    currency: z.string(),
    interval: z.string(),
    interval_count: z.number(),
    livemode: z.boolean(),
    metadata: z.record(z.any()),
    meter: z.null(),
    nickname: z.null(),
    product: z.string(),
    tiers_mode: z.null(),
    transform_usage: z.null(),
    trial_period_days: z.null(),
    usage_type: z.string(),
});

const PriceRecurringSchema = z.object({
    aggregate_usage: z.null(),
    interval: z.string(),
    interval_count: z.number(),
    meter: z.null(),
    trial_period_days: z.null(),
    usage_type: z.string(),
});

const PriceSchema = z.object({
    id: z.string(),
    object: z.literal("price"),
    active: z.boolean(),
    billing_scheme: z.string(),
    created: z.number(),
    currency: z.string(),
    custom_unit_amount: z.null(),
    livemode: z.boolean(),
    lookup_key: z.null(),
    metadata: z.record(z.any()),
    nickname: z.null(),
    product: z.string(),
    recurring: PriceRecurringSchema,
    tax_behavior: z.string(),
    tiers_mode: z.null(),
    transform_quantity: z.null(),
    type: z.string(),
    unit_amount: z.number(),
    unit_amount_decimal: z.string(),
});

const ProductSchema = z.object({
    id: z.string(),
    name: z.string(),
    unit_amount: z.number(),
    price_per_unit: z.number(),
    stripe_price_id: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    internal_name: z.string(),
});

const AddOnSchema = z.object({
    id: z.string(),
    object: z.literal("subscription_item"),
    billing_thresholds: z.null(),
    created: z.number(),
    current_period_end: z.number(),
    current_period_start: z.number(),
    discounts: z.array(z.any()),
    metadata: z.record(z.any()),
    plan: PlanSchema,
    price: PriceSchema,
    quantity: z.number(),
    subscription: z.string(),
    tax_rates: z.array(z.any()),
    product: ProductSchema,
});

const subscriptionAddOns = z.array(AddOnSchema);

export const createStripeCheckoutBody = z.object({
    planId: z.string(),
    isAnnual: z.boolean(),
    selectedAddons: z.array(
        z.object({
            id: z.string(),
            quantity: z.number(),
        }),
    ),
});

export type CreateStripeCheckoutBody = z.infer<typeof createStripeCheckoutBody>;

export const subscriptionCredits = z.object({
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
    bundle_credits: z.number(),
    one_time_setup_credits: z.number(),
    uploaded_contacts_per_month: z.number(),
    reachpilot_leads_per_month: z.number(),
    reachpilot_emails_per_month: z.number(),
    ab_tests: z.number(),
    chat_support: z.boolean().optional(),
    export_capabilities: z.boolean().optional(),
    advanced_analytics: z.boolean().optional(),
    hubspot_integration: z.boolean().optional(),
    salesforce_integration: z.boolean().optional(),
    ai_research_credits: z.number(),
    dedicated_ip_credits: z.number(),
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
export type SubscriptionCredits = z.infer<typeof subscriptionCredits>;

export const subscriptionWithUsage = subscriptionRowWithRelationships.extend({
    usage: subscriptionCredits,
    credits: subscriptionCredits,
    addOns: subscriptionAddOns,
});

export type SubscriptionWithUsage = z.infer<typeof subscriptionWithUsage>;

export const addCreditsSearchParams = z.object({
    session_id: z.string(),
});

export const purchaseCreditsBody = z.array(
    z.object({
        subscriptionCreditProductId: z.string(),
        unitAmount: z.number(),
    }),
);

export type PurchaseCreditsBody = z.infer<typeof purchaseCreditsBody>;

export const purchaseCreditsResponse = z.object({
    checkout_session_url: z.string(),
});

export type PurchaseCreditsResponse = z.infer<typeof purchaseCreditsResponse>;
export type purchaseCreditSuccess = { success?: true };
export const addCreditsMetadata = z.object({
    subscriptionId: z.string(),
    workspaceId: z.string(),
});
export type AddCreditsMetadata = z.infer<typeof addCreditsMetadata>;

export const stripePurchaseCreditsSessionMetadata = z.object({
    workspaceId: z.string(),
    id: z.string(),
});
export type StripePurchaseCreditsSessionMetadata = z.infer<
    typeof stripePurchaseCreditsSessionMetadata
>;

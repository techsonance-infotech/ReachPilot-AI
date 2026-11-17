import { z } from "zod";
import { pricingPlanRow } from "./pricingPlans";
import { subscriptionStatusType } from "./enums";
import { Database } from "../../types/supabase";

export const subscriptionRow = z.object({
    id: z.string(),
    plan_id: z.string(),
    status: subscriptionStatusType,
    start_date: z.string(),
    end_date: z.string(),
    renewal_date: z.string(),
    renewal_period: z.string(),
    auto_credit_topup: z.boolean().nullable(),
    threshold: z.number().nullable(),
    topup_amount: z.number().nullable(),
    stripe_subscription_id: z.string().nullable(),
    created_at: z.string(),
    updated_at: z.string(),
    cancelled_at: z.string().nullable(),
    is_default: z.boolean().nullable(),
});

export const subscriptionInsert = subscriptionRow.partial({
    id: true,
    auto_credit_topup: true,
    threshold: true,
    topup_amount: true,
    created_at: true,
    updated_at: true,
    stripe_subscription_id: true,
    cancelled_at: true,
});

export const subscriptionUpdate = subscriptionRow.partial();

export type SubscriptionRow = z.infer<typeof subscriptionRow>;
export type SubscriptionInsert = z.infer<typeof subscriptionInsert>;
export type SubscriptionUpdate = z.infer<typeof subscriptionUpdate>;

export type SubscriptionCreditColumn =
    Database["public"]["Tables"]["subscription_credits"]["Row"];

export const subscriptionRowWithRelationships = subscriptionRow.extend({
    pricing_plan: pricingPlanRow,
});

export type SubscriptionRowWithRelationships = z.infer<
    typeof subscriptionRowWithRelationships
>;

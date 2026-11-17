import { z } from "zod";

export const subscriptionCreditProductRow = z.object({
    id: z.string(),
    name: z.string(),
    internal_name: z.string(),
    unit_amount: z.number(),
    price_per_unit: z.number(),
    stripe_price_id: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
});

export const subscriptionCreditProductInsert =
    subscriptionCreditProductRow.partial({
        id: true,
        created_at: true,
        updated_at: true,
    });

export const subscriptionCreditProductUpdate =
    subscriptionCreditProductRow.partial();

export type SubscriptionCreditProductRow = z.infer<
    typeof subscriptionCreditProductRow
>;
export type SubscriptionCreditProductInsert = z.infer<
    typeof subscriptionCreditProductInsert
>;
export type SubscriptionCreditProductUpdate = z.infer<
    typeof subscriptionCreditProductUpdate
>;

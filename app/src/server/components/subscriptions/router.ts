import { route } from "@/server/utils/routes";
import * as db from "./database";
import { createStripeCheckoutBody } from "@/common/models/api/subscriptions";
import {
    createStripeCheckoutSession,
    getSubscriptionUsage,
} from "@/server/components/subscriptions/controller";
import { ApiError } from "@/common/models/api/ApiError";
import { workspaceRole } from "@reachpilot-ai/db";
import { getStripeSubscription, stripe } from "@/server/services/stripe";
import { getAllPricingPlans } from "@/server/components/plans/database";
import { getAllSubscriptionCreditProducts } from "../subscription-credit-products/database";
import config from "@/server/config";

export const GET = route(
    {
        auth: "required",
    },
    async ({ workspace }) => {
        const subscription =
            await db.getActiveSubscriptionForWorkspace(workspace);
        const usage = await getSubscriptionUsage(subscription);

        const credits = await db.getSubscriptionCredits(subscription);

        const creditProducts = await getAllSubscriptionCreditProducts();

        const stripeAddOns = [];
        if (
            subscription?.stripe_subscription_id &&
            // Don't check for add-ons in dev mode
            !config.env.DEV
        ) {
            const stripeSubscription = await getStripeSubscription(
                subscription.stripe_subscription_id,
            );

            if (
                stripeSubscription.status !== "canceled" &&
                stripeSubscription.status !== "paused"
            ) {
                const subscriptionPlans = await getAllPricingPlans();
                for (const item of stripeSubscription.items.data) {
                    const existingPlan = subscriptionPlans.find((plan) => {
                        return plan.stripe_product_id === item.price.product;
                    });

                    if (existingPlan) {
                        continue;
                    }

                    stripeAddOns.push(item);
                }
            }
        }

        const addOns = [];

        for (const addOn of stripeAddOns) {
            for (const p of creditProducts) {
                const price = await stripe.prices.retrieve(p.stripe_price_id);
                if (
                    p.stripe_price_id === addOn.price?.id ||
                    price.product === addOn.price?.product
                ) {
                    addOns.push({
                        ...addOn,
                        product: p,
                    });
                    break;
                }
            }
        }

        return {
            ...subscription,
            usage,
            credits,
            addOns,
        };
    },
);

export const subscription = {
    checkout: {
        POST: route(
            {
                auth: "required",
                body: createStripeCheckoutBody,
                roles: [workspaceRole.Values.Owner],
            },
            async ({ body, workspace }) => {
                return createStripeCheckoutSession({
                    ...body,
                    workspaceId: workspace.id,
                });
            },
        ),
    },

    cancel: {
        PATCH: route(
            {
                auth: "required",
                roles: [workspaceRole.Values.Owner],
            },
            async ({ workspace }) => {
                if (!workspace.subscription_id) {
                    throw new ApiError({
                        status: 400,
                        message: "Workspace has no subscription",
                    });
                }

                const subscription =
                    await db.getActiveSubscriptionForWorkspace(workspace);
                const updatedSubscription =
                    await db.cancelSubscription(subscription);

                // Return the cancelled subscription if no new subscription was created
                return updatedSubscription || subscription;
            },
        ),
    },
};

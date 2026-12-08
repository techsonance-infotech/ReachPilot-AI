import {
    AddCreditsMetadata,
    purchaseCreditsBody,
} from "@/common/models/api/subscriptions";
import {
    getStripeCustomer,
    getStripeSubscription,
    stripe,
} from "@/server/services/stripe";
import { route } from "@/server/utils/routes";
import { workspaceRole } from "@reachpilot-ai/db";
import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { ApiError } from "@/common/models/api/ApiError";
import { getAllPricingPlans } from "../plans/database";
import Stripe from "stripe";
import { YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT } from "@/common/constants";
import config from "@/server/config";

const hasPriceData = (
    lineItem: Stripe.Checkout.SessionCreateParams.LineItem,
): lineItem is Stripe.Checkout.SessionCreateParams.LineItem & {
    price_data: NonNullable<
        Stripe.Checkout.SessionCreateParams.LineItem["price_data"]
    >;
} => {
    return lineItem.price_data !== undefined;
};

export const subscriptionCredits = {
    purchase: {
        POST: route(
            {
                auth: "required",
                body: purchaseCreditsBody,
                roles: [workspaceRole.Values.Owner],
            },
            async ({ body, workspace }) => {
                const subscription =
                    await getActiveSubscriptionForWorkspace(workspace);
                // Get the Stripe subscription to access payment method
                const stripeSubscription = await getStripeSubscription(
                    subscription.stripe_subscription_id || "",
                );
                const stripeCustomer = await getStripeCustomer(
                    workspace?.stripe_customer_id || "",
                );

                if (!stripeCustomer || stripeCustomer.deleted) {
                    throw new ApiError({
                        status: 400,
                        message: "Stripe customer not found!",
                    });
                }
                const defaultPaymentMethod = (stripeCustomer as Stripe.Customer)
                    ?.invoice_settings?.default_payment_method;
                const isMonthly = subscription.renewal_period == "monthly";

                const subscriptionCreditProducts =
                    await getAllSubscriptionCreditProducts();

                const subscriptionPlans = await getAllPricingPlans();

                // Separate one-time purchases from subscription items
                const oneTimeItems = body.filter((item) => {
                    const product = subscriptionCreditProducts.find(
                        (p) => p.id === item.subscriptionCreditProductId,
                    );
                    return (
                        product?.internal_name === "one_time_setup_credits" &&
                        item.unitAmount > 0
                    );
                });

                const subscriptionItems = body.filter((item) => {
                    const product = subscriptionCreditProducts.find(
                        (p) => p.id === item.subscriptionCreditProductId,
                    );
                    return (
                        product?.internal_name !== "one_time_setup_credits" &&
                        item.unitAmount > 0
                    );
                });

                if (oneTimeItems.length > 0) {
                    const oneTimeProduct = subscriptionCreditProducts.find(
                        (p) => p.internal_name === "one_time_setup_credits",
                    );

                    if (!oneTimeProduct) {
                        throw new ApiError({
                            status: 400,
                            message: "One-time setup credits product not found",
                        });
                    }

                    const price = await stripe.prices.retrieve(
                        oneTimeProduct.stripe_price_id,
                    );

                    const totalAmount = oneTimeItems.reduce(
                        (sum, item) =>
                            sum + item.unitAmount * (price.unit_amount || 0),
                        0,
                    );

                    if (defaultPaymentMethod) {
                        await stripe.paymentIntents.create({
                            amount: totalAmount,
                            currency: "usd",
                            customer: stripeSubscription.customer as string,
                            payment_method: defaultPaymentMethod as string,
                            confirm: true,
                            metadata: {
                                subscriptionId: subscription.id,
                                workspaceId: workspace.id,
                                type: "one_time_setup_credits",
                            },
                            automatic_payment_methods: {
                                enabled: true,
                                allow_redirects: "never",
                            },
                        });
                    } else {
                        // If no existing payment method, create a checkout session
                        const session = await stripe.checkout.sessions.create({
                            customer: stripeSubscription.customer as string,
                            payment_method_types: ["card"],
                            line_items: [
                                {
                                    price: oneTimeProduct.stripe_price_id,
                                    quantity: oneTimeItems.reduce(
                                        (sum, item) => sum + item.unitAmount,
                                        0,
                                    ),
                                },
                            ],
                            mode: "payment",
                            payment_intent_data: {
                                setup_future_usage: "off_session",
                            },
                            currency: "usd",
                            metadata: {
                                subscriptionId: subscription.id,
                                type: "one_time_setup_credits",
                                workspaceId: workspace.id,
                            },
                            success_url: `${config.app.URL}/settings/pricing?payment=success`,
                            cancel_url: `${config.app.URL}/settings/pricing`,
                            allow_promotion_codes: true,
                        });

                        return { checkout_session_url: session.url };
                    }
                }

                if (subscriptionItems.length > 0) {
                    const lineItems: Array<Stripe.Checkout.SessionCreateParams.LineItem> =
                        await Promise.all(
                            subscriptionItems.map(async (item) => {
                                const product = subscriptionCreditProducts.find(
                                    (p) =>
                                        p.id ===
                                        item.subscriptionCreditProductId,
                                );

                                if (!product) {
                                    throw new ApiError({
                                        status: 400,
                                        message: `Product ${item.subscriptionCreditProductId} not found`,
                                    });
                                }
                                const price = await stripe.prices.retrieve(
                                    product.stripe_price_id,
                                );
                                const amountPerUnit =
                                    product.price_per_unit /
                                    product.unit_amount;
                                return {
                                    price_data: {
                                        currency: "usd",
                                        product: price.product as string,
                                        unit_amount: Math.round(
                                            amountPerUnit * 100,
                                        ),
                                        recurring: {
                                            interval: isMonthly
                                                ? "month"
                                                : "year",
                                        },
                                    },
                                    quantity: item.unitAmount,
                                };
                            }),
                        );
                    const addCreditsMetadata: AddCreditsMetadata = {
                        subscriptionId: subscription.id,
                        workspaceId: workspace.id,
                    };
                    // Create a yearly discount coupon if the subscription is yearly
                    const createYearlyDiscountCoupon = async () => {
                        const coupon = await stripe.coupons.create({
                            percent_off:
                                YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
                            duration: "once",
                            max_redemptions: 1,
                            metadata: {
                                subscriptionId: subscription.id,
                                type: "add_on_purchase",
                            },
                        });

                        return coupon;
                    };
                    let coupon: Stripe.Coupon | undefined;
                    if (!isMonthly) {
                        coupon = await createYearlyDiscountCoupon();
                    }
                    const discounts = isMonthly
                        ? undefined
                        : [{ coupon: coupon?.id }];
                    if (!defaultPaymentMethod) {
                        const session = await stripe.checkout.sessions.create({
                            customer: stripeSubscription.customer as string,
                            payment_method_types: ["card"],
                            line_items: lineItems,
                            mode: "subscription",
                            metadata: addCreditsMetadata,
                            discounts,
                            success_url: `${config.app.URL}/settings/pricing?payment=success`,
                            cancel_url: `${config.app.URL}/settings/pricing`,
                            allow_promotion_codes: true,
                        });
                        return { checkout_session_url: session.url };
                    }
                    const downgradeItems = [];
                    const upgradedItems = [];
                    const unchangedItems = [];

                    const newAddOns = lineItems
                        .filter((li) => {
                            return !stripeSubscription.items.data.find(
                                (item) =>
                                    hasPriceData(li) &&
                                    li.price_data.product ===
                                        item.price.product &&
                                    li.quantity !== undefined,
                            );
                        })
                        .filter((li) => {
                            return !!li.quantity;
                        });

                    for (const item of stripeSubscription.items.data) {
                        const lineItem = lineItems.find(
                            (lineItem) =>
                                hasPriceData(lineItem) &&
                                lineItem.price_data.product ===
                                    item.price.product,
                        );

                        if (lineItem) {
                            const oldQty = item.quantity ?? 0;
                            const newQty = lineItem.quantity ?? 0;
                            if (newQty > oldQty) {
                                upgradedItems.push({
                                    id: item.id,
                                    quantity: lineItem.quantity,
                                    // deleted: !lineItem.quantity,
                                    deleted: false,
                                });
                            } else if (newQty < oldQty) {
                                if (newQty === 0) {
                                    downgradeItems.push({
                                        id: item.id,
                                        deleted: true,
                                    });
                                } else {
                                    downgradeItems.push({
                                        id: item.id,
                                        quantity: newQty,
                                        deleted: false,
                                    });
                                }
                            } else {
                                unchangedItems.push({
                                    id: item.id,
                                    quantity: lineItem.quantity,
                                    // deleted: !lineItem.quantity,
                                    deleted: false,
                                });
                            }

                            continue;
                        }

                        const existingPlan = subscriptionPlans.find((plan) => {
                            return (
                                plan.stripe_product_id === item.price.product
                            );
                        });

                        if (existingPlan) {
                            unchangedItems.push({
                                id: item.id,
                                quantity: item.quantity ?? 0,
                                deleted: false,
                            });

                            continue;
                        }

                        downgradeItems.push({
                            id: item.id,
                            deleted: true,
                        });
                    }

                    if (upgradedItems.length > 0 || newAddOns.length > 0) {
                        await stripe.subscriptions.update(
                            stripeSubscription.id,
                            {
                                items: [
                                    ...upgradedItems,
                                    ...newAddOns,
                                    ...unchangedItems,
                                ] as Stripe.SubscriptionUpdateParams.Item[],
                                proration_behavior: "always_invoice",
                                metadata: {
                                    ...stripeSubscription.metadata,
                                    ...addCreditsMetadata,
                                },
                                discounts,
                            },
                        );

                        await stripe.invoices.create({
                            customer: stripeSubscription.customer as string,
                            subscription: stripeSubscription.id,
                            auto_advance: true,
                        });
                    }

                    if (downgradeItems.length > 0) {
                        await stripe.subscriptions.update(
                            stripeSubscription.id,
                            {
                                items: [...downgradeItems, ...unchangedItems],
                                proration_behavior: "none",
                                metadata: {
                                    ...stripeSubscription.metadata,
                                    ...addCreditsMetadata,
                                },
                                discounts,
                            },
                        );
                    }

                    return { success: true };
                }
            },
        ),
    },
};

import Stripe from "stripe";
import { NextRequest, NextResponse } from "next/server";
import log from "@/server/utils/log";
import config from "@/server/config";
import { getStripeCheckoutSession, stripe } from "@/server/services/stripe";
import {
    processBoughtSubscription,
    renewSubscription,
} from "@/server/components/subscriptions/controller";
import * as db from "@/server/components/subscriptions/database";
import {
    SubscriptionRowWithRelationships,
    SubscriptionCreditProductRow,
    SubscriptionCreditInsert,
    campaignStatus,
} from "@reachpilot-ai/db";
import { z } from "zod";
import dayjs from "@/common/utils/dayjs";
import { addCreditsMetadata } from "@/common/models/api/subscriptions";
import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";
import {
    updateWorkspace,
    getAllWorkspacesBySubscription,
} from "@/server/components/workspaces/database";
import { createSupabaseServiceClient } from "@/server/services/supabase";

export const stripeCheckoutSessionMetadata = z.object({
    id: z.string(),
    workspaceId: z.string(),
    subscriptionId: z.string(),
    plan_id: z.string(),
    preserveAddOns: z.string().optional(),
});
export type StripeCheckoutSessionMetadata = z.infer<
    typeof stripeCheckoutSessionMetadata
>;

// Add validation schema for payment intent metadata
export const stripePaymentIntentMetadata = z.object({
    type: z.literal("one_time_setup_credits"),
    subscriptionId: z.string().uuid(), // Validate as UUID for extra security
});
export type StripePaymentIntentMetadata = z.infer<
    typeof stripePaymentIntentMetadata
>;

// Buffer helper function
async function buffer(readable: ReadableStream<Uint8Array>) {
    const reader = readable.getReader();
    const chunks: Uint8Array[] = [];
    let done = false;
    while (!done) {
        const { value, done: readerDone } = await reader.read();
        if (value) {
            chunks.push(value);
        }
        done = readerDone;
    }
    return Buffer.concat(chunks);
}

async function handleInvoicePaid(event: Stripe.InvoicePaidEvent) {
    const stripeSubscriptionId = event.data.object.subscription!.toString();

    const existingSubscription =
        await db.getSubscriptionByStripeSubscriptionId(stripeSubscriptionId);

    if (!existingSubscription) {
        if (!event.data.object.subscription_details) {
            log.error("Invalid subscription details", {
                event,
            });
            return new NextResponse("Invalid subscription details", {
                status: 400,
            });
        }

        const { data: metadata, error } =
            stripeCheckoutSessionMetadata.safeParse(
                event.data.object.subscription_details.metadata,
            );
        if (error) {
            log.error("Invalid Stripe checkout session metadata", {
                error,
                event,
            });
            return new NextResponse("Invalid metadata", {
                status: 400,
            });
        }

        await processBoughtSubscription(
            metadata.workspaceId,
            stripeSubscriptionId,
            metadata.id,
            metadata,
        );

        return;
    }

    const billingReason = event.data.object.billing_reason;
    await renewSubscription(
        existingSubscription,
        billingReason ?? undefined,
        event.data.object,
    );
}

// Handle payment session failed
async function handlePaymentFailed(
    subscription: SubscriptionRowWithRelationships,
) {
    await db.cancelSubscription(subscription);
}

// Main POST handler
export const POST = async (req: NextRequest) => {
    if (!req.body) {
        return new NextResponse("Invalid payload", { status: 400 });
    }

    let event: Stripe.Event;
    const rawBody = await buffer(req.body);
    const signature = req.headers.get("stripe-signature") || "";

    try {
        if (config.stripe.WEBHOOK_SECRET) {
            event = stripe.webhooks.constructEvent(
                rawBody,
                signature,
                config.stripe.WEBHOOK_SECRET,
            );
        } else {
            event = JSON.parse(rawBody.toString());
        }
    } catch (err) {
        log.error(
            `⚠️ Webhook signature verification failed: ${(err as Error).message}`,
        );
        return new NextResponse("Webhook signature verification failed", {
            status: 400,
        });
    }

    log.debug("Received Stripe webhook", {
        event,
    });

    return handleStripeWebhookEvent(event);
};

async function handleCheckoutSessionCompleted(
    event: Stripe.CheckoutSessionCompletedEvent,
) {
    const addCreditsResult = addCreditsMetadata.safeParse(
        event.data.object.metadata,
    );

    const subscriptionResult = stripeCheckoutSessionMetadata.safeParse(
        event.data.object.metadata,
    );

    const session = event.data.object;

    // 🔁 This logic is shared in both blocks
    async function setDefaultPaymentMethodForCustomer(validatedMetadata?: {
        workspaceId?: string;
    }) {
        try {
            if (!session.customer) {
                return;
            }
            let paymentMethodId: string | null = null;

            // First try payment_intent
            if (session.payment_intent) {
                const paymentIntent = await stripe.paymentIntents.retrieve(
                    session.payment_intent as string,
                );
                paymentMethodId = paymentIntent.payment_method as string;
            }

            // Then try setup_intent
            if (!paymentMethodId && session.setup_intent) {
                const setupIntent = await stripe.setupIntents.retrieve(
                    session.setup_intent as string,
                );
                paymentMethodId = setupIntent.payment_method as string;
            }

            // Fallback: try getting payment method from subscription (for subscription checkouts)
            if (!paymentMethodId && session.subscription) {
                const subscription = await stripe.subscriptions.retrieve(
                    session.subscription as string,
                );
                paymentMethodId = subscription.default_payment_method as string;
            }

            if (paymentMethodId) {
                await stripe.customers.update(session.customer as string, {
                    invoice_settings: {
                        default_payment_method: paymentMethodId,
                    },
                });
                // 🔒 SECURITY FIX: Use validated metadata instead of raw session.metadata
                if (validatedMetadata?.workspaceId) {
                    await updateWorkspace({
                        id: validatedMetadata.workspaceId,
                        has_default_payment_method: true,
                    });
                }

                log.info("Default payment method set for customer", {
                    customer: session.customer,
                    paymentMethodId,
                });
            } else {
                log.warn("No payment method found to set as default", {
                    sessionId: session.id,
                });
            }
        } catch (error) {
            log.error("Failed to set default payment method", {
                error,
                sessionId: session.id,
                customer: session.customer,
            });
        }
    }

    if (subscriptionResult.success) {
        const metadata = subscriptionResult.data;
        log.debug("Subscription checkout completed", { metadata });

        // ✅ Call common logic here
        await setDefaultPaymentMethodForCustomer(metadata);

        if (session.subscription) {
            return new NextResponse(
                "Subscription will be processed by invoice.paid",
                { status: 200 },
            );
        }

        return new NextResponse("OK", { status: 200 });
    }

    if (addCreditsResult.success) {
        const metadata = addCreditsResult.data;

        // 🔒 SECURITY FIX: Validate session metadata at the beginning of the block
        const { data: sessionMetadata, error: sessionError } =
            stripeCheckoutSessionMetadata.safeParse(session.metadata);

        if (sessionError) {
            log.error("Invalid session metadata for credits flow", {
                error: sessionError,
                sessionId: session.id,
                metadata: session.metadata,
            });
            return new NextResponse("Invalid session metadata", {
                status: 400,
            });
        }

        const subscription = await db.getSubscription(metadata.subscriptionId);
        if (!subscription) {
            log.error("Subscription not found", { metadata });
            return new NextResponse("Subscription not found", {
                status: 400,
            });
        }

        const checkoutSession = await getStripeCheckoutSession(session.id);

        const credits: Record<string, number> = {};
        const creditProducts = await getAllSubscriptionCreditProducts();

        for (const item of checkoutSession.line_items?.data || []) {
            let product: SubscriptionCreditProductRow | undefined;
            for (const p of creditProducts) {
                const price = await stripe.prices.retrieve(p.stripe_price_id);
                if (
                    p.stripe_price_id === item.price?.id ||
                    price.product === item.price?.product
                ) {
                    product = p;
                    break;
                }
            }

            if (!product || !item.quantity) {
                log.warn("Invalid credit product", { product, item });
                continue;
            }

            credits[product.internal_name] = item.quantity;
        }

        if (Object.keys(credits).length === 0) {
            log.warn("No credits to add", { credits });
        }

        const existingSubscription =
            await db.getSubscriptionByStripeSubscriptionId(
                `${checkoutSession.subscription || ""}`,
            );

        if (
            !existingSubscription ||
            existingSubscription.id === subscription.id
        ) {
            await db.updateSubscription({
                id: subscription.id,
                plan_id: sessionMetadata.plan_id,
            });
        }

        const defaultCredits: SubscriptionCreditInsert = {
            email_credits: 0,
            campaign_credits: 0,
            lead_search_credits: 0,
            customer_fit_credits: 0,
            lead_enrichment_credits: 0,
            video_credits: 0,
            email_warmup_credits: 0,
            seat_credits: 0,
            linkedin_credits: 0,
            workspace_credits: 0,
            bundle_credits: 0,
            one_time_setup_credits: 0,
            visitor_reveal_credits: 0,
            uploaded_contacts_per_month: 0,
            reachpilot_leads_per_month: 0,
            reachpilot_emails_per_month: 0,
            dedicated_ip_credits: 0,
            ab_tests: 0,
            chat_support: false,
            export_capabilities: false,
            advanced_analytics: false,
            hubspot_integration: false,
            salesforce_integration: false,
            subscription_id: "",
            linkedin_campaigns: 0,
            linkedin_seats: 0,
            linkedin_connects_per_day: 0,
            linkedin_messages_per_day: 0,
            linkedin_interacts_per_day: 0,
            linkedin_follows_per_day: 0,
            linkedin_leadsearch_per_day: 0,
            linkedin_lead_credits: 0,
            expires_at: null,
        };

        await db.insertSubscriptionCredits({
            ...defaultCredits,
            ...credits,
            expires_at: null,
            // LinkedIn-specific fields
            linkedin_campaigns: 0,
            linkedin_seats: 0,
            linkedin_connects_per_day: 0,
            linkedin_messages_per_day: 0,
            linkedin_interacts_per_day: 0,
            linkedin_follows_per_day: 0,
            linkedin_leadsearch_per_day: 0,
            linkedin_lead_credits: 0,
        });

        // ✅ Call common logic here
        await setDefaultPaymentMethodForCustomer(sessionMetadata);

        return new NextResponse("OK", { status: 200 });
    }

    log.error("Invalid checkout session metadata", {
        metadata: session.metadata,
    });
    return new NextResponse("Invalid metadata", { status: 400 });
}
async function handlePaymentIntentSucceeded(
    event: Stripe.PaymentIntentSucceededEvent,
) {
    const paymentIntent = event.data.object;

    // 🔒 SECURITY FIX: Validate metadata before using in database queries
    const { data: metadata, error } = stripePaymentIntentMetadata.safeParse(
        paymentIntent.metadata,
    );

    if (error) {
        log.error("Invalid payment intent metadata", {
            error,
            paymentIntentId: paymentIntent.id,
            metadata: paymentIntent.metadata,
        });
        return new NextResponse("Invalid metadata", { status: 400 });
    }

    const subscription = await db.getSubscription(metadata.subscriptionId);
    if (!subscription) {
        log.error("Subscription not found for payment intent", {
            paymentIntentId: paymentIntent.id,
            metadata,
        });
        return new NextResponse("Subscription not found", { status: 400 });
    }

    const creditProducts = await getAllSubscriptionCreditProducts();
    const oneTimeProduct = creditProducts.find(
        (p) => p.internal_name === "one_time_setup_credits",
    );

    if (!oneTimeProduct) {
        log.error("One-time setup credits product not found", {
            paymentIntentId: paymentIntent.id,
        });
        return new NextResponse("Product not found", { status: 400 });
    }

    const price = await stripe.prices.retrieve(oneTimeProduct.stripe_price_id);
    const quantity = Math.round(
        paymentIntent.amount / (price.unit_amount || 1),
    );

    await db.insertSubscriptionCredits({
        subscription_id: subscription.id,
        one_time_setup_credits: quantity,
        expires_at: dayjs().add(1, "month").toISOString(),
        email_credits: 0,
        campaign_credits: 0,
        lead_search_credits: 0,
        customer_fit_credits: 0,
        lead_enrichment_credits: 0,
        video_credits: 0,
        email_warmup_credits: 0,
        seat_credits: 0,
        linkedin_credits: 0,
        workspace_credits: 0,
        bundle_credits: 0,
        visitor_reveal_credits: 0,
        uploaded_contacts_per_month: 0,
        reachpilot_leads_per_month: 0,
        reachpilot_emails_per_month: 0,
        ab_tests: 0,
        chat_support: false,
        export_capabilities: false,
        advanced_analytics: false,
        hubspot_integration: false,
        salesforce_integration: false,
        // LinkedIn-specific fields
        linkedin_campaigns: 0,
        linkedin_seats: 0,
        linkedin_connects_per_day: 0,
        linkedin_messages_per_day: 0,
        linkedin_interacts_per_day: 0,
        linkedin_follows_per_day: 0,
        linkedin_leadsearch_per_day: 0,
        linkedin_lead_credits: 0,
    });

    return new NextResponse("OK", { status: 200 });
}

async function handleSubscriptionPaused(
    event: Stripe.CustomerSubscriptionPausedEvent,
) {
    const subscription = event.data.object;

    log.info("Subscription paused by Stripe", {
        subscriptionId: subscription.id,
        customerId: subscription.customer,
        pausedAt: new Date().toISOString(),
    });

    try {
        // Find the subscription in our database
        const existingSubscription =
            await db.getSubscriptionByStripeSubscriptionId(subscription.id);

        if (!existingSubscription) {
            log.error("Subscription not found for paused event", {
                stripeSubscriptionId: subscription.id,
            });
            return new NextResponse("Subscription not found", { status: 404 });
        }

        // Update subscription status to paused
        await db.updateSubscription({
            id: existingSubscription.id,
            status: "paused",
        });

        // Get all workspaces for this subscription
        const workspaces = await getAllWorkspacesBySubscription(
            existingSubscription.id,
        );

        if (!workspaces || workspaces.length === 0) {
            log.info("No workspaces found for paused subscription", {
                subscriptionId: existingSubscription.id,
            });
            return new NextResponse("OK", { status: 200 });
        }

        // Pause all running campaigns for these workspaces
        const supabase = createSupabaseServiceClient();
        const workspaceIds = workspaces.map((workspace) => workspace.id);

        const { error: updateError, count } = await supabase
            .from("campaigns")
            .update({
                status: campaignStatus.Values.Paused,
                pause_reason:
                    "Free Trial expired. Please upgrade to a paid plan to continue.",
            })
            .in("workspace_id", workspaceIds)
            .in("status", [
                campaignStatus.Values.Planning,
                campaignStatus.Values.Running,
            ]);

        if (updateError) {
            log.error("Error pausing campaigns for paused subscription", {
                error: updateError,
                subscriptionId: existingSubscription.id,
                workspaceCount: workspaceIds.length,
            });
            throw updateError;
        }

        log.info("Successfully paused campaigns for paused subscription", {
            subscriptionId: existingSubscription.id,
            workspaceCount: workspaceIds.length,
            campaignsPaused: count || 0,
        });

        return new NextResponse("OK", { status: 200 });
    } catch (error) {
        log.error("Error handling subscription paused event", {
            error,
            subscriptionId: subscription.id,
        });
        return new NextResponse("Internal server error", { status: 500 });
    }
}

async function handleStripeWebhookEvent(event: Stripe.Event) {
    try {
        switch (event.type) {
            case "invoice.paid": {
                await handleInvoicePaid(event);

                break;
            }
            case "checkout.session.completed": {
                await handleCheckoutSessionCompleted(event);

                break;
            }
            case "invoice.payment_failed": {
                const stripeSubscriptionId =
                    event.data.object.subscription!.toString();
                const existingSubscription =
                    await db.getSubscriptionByStripeSubscriptionId(
                        stripeSubscriptionId,
                    );
                if (!existingSubscription) {
                    log.error("Subscription not found", {
                        stripeSubscriptionId,
                    });
                    throw new Error("Subscription not found");
                }

                await handlePaymentFailed(existingSubscription);

                break;
            }
            case "payment_intent.succeeded": {
                await handlePaymentIntentSucceeded(
                    event as Stripe.PaymentIntentSucceededEvent,
                );

                break;
            }

            case "customer.subscription.paused": {
                await handleSubscriptionPaused(event);

                break;
            }
        }
        return new NextResponse("Event received", { status: 200 });
    } catch (error) {
        // If it's a duplicate key error, log it but return success to avoid reprocessing
        const dbError = error as { code?: string; message?: string };
        if (
            dbError?.code === "23505" ||
            (dbError?.message &&
                dbError.message.includes("duplicate key value"))
        ) {
            log.warn(
                "Duplicate record detected, event may have been processed already",
                {
                    error: dbError,
                    eventType: event.type,
                    eventId: event.id,
                },
            );
            return new NextResponse(
                "Event acknowledged (duplicate prevented)",
                { status: 200 },
            );
        }
        log.error("Error processing event", {
            error,
            event,
        });
        return new NextResponse("Error processing event", { status: 500 });
    }
}

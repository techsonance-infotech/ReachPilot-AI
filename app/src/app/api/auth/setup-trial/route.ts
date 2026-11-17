import { NextRequest, NextResponse } from "next/server";
import { stripe } from "@/server/services/stripe";
import {
    getWorkspace,
    updateWorkspace,
} from "@/server/components/workspaces/database";
import { updateSubscription } from "@/server/components/subscriptions/database";
import {
    createSupabaseServerClient,
    createSupabaseServiceClient,
} from "@/server/services/supabase";
import log from "@/server/utils/log";

export const dynamic = "force-dynamic";

/**
 * This endpoint is called after OTP verification for email/password logins
 * to create the Stripe customer and 14-day trial subscription.
 */
export async function POST() {
    try {
        const supabase = await createSupabaseServerClient();
        const {
            data: { user },
            error: userError,
        } = await supabase.auth.getUser();

        if (userError || !user) {
            log.error("No authenticated user for trial setup", {
                error: userError,
            });
            return NextResponse.json(
                { success: false, error: "Not authenticated" },
                { status: 401 },
            );
        }

        const workspaceId = user.app_metadata?.current_workspace_id;
        if (!workspaceId) {
            log.warn("No workspace ID for user during trial setup", {
                userId: user.id,
            });
            return NextResponse.json({
                success: true,
                message: "No workspace to setup",
            });
        }

        const workspace = await getWorkspace(workspaceId);
        if (!workspace) {
            log.error("Workspace not found during trial setup", {
                workspaceId,
            });
            return NextResponse.json(
                { success: false, error: "Workspace not found" },
                { status: 404 },
            );
        }

        // If workspace already has a Stripe customer, check if we need to create subscription
        if (workspace.stripe_customer_id) {
            log.info("Workspace already has Stripe customer", {
                workspaceId: workspace.id,
                customerId: workspace.stripe_customer_id,
            });

            // Check if subscription already has stripe_subscription_id
            const supabaseService = createSupabaseServiceClient();
            const { data: subscription } = await supabaseService
                .from("subscriptions")
                .select("*, pricing_plan:pricing_plans!inner(*)")
                .eq("workspaces.id", workspace.id)
                .is("is_default", true)
                .maybeSingle();

            if (subscription?.stripe_subscription_id) {
                log.info("Subscription already setup", {
                    subscriptionId: subscription.id,
                    stripeSubscriptionId: subscription.stripe_subscription_id,
                });
                return NextResponse.json({
                    success: true,
                    message: "Already setup",
                });
            }
        }

        // Re-fetch workspace to check if another request updated it
        const latestWorkspace = await getWorkspace(workspace.id);

        // If another request already set stripe_customer_id, skip
        if (
            latestWorkspace?.stripe_customer_id &&
            workspace.stripe_customer_id !== latestWorkspace.stripe_customer_id
        ) {
            log.info({
                message:
                    "Stripe customer already set by another request, skipping setup",
                workspaceId: workspace.id,
                customerId: latestWorkspace.stripe_customer_id,
            });
            return NextResponse.json({
                success: true,
                message: "Already setup by another request",
            });
        }

        // Search for existing Stripe customer by email
        const existingCustomers = await stripe.customers.search({
            query: `email:"${user.email}"`,
        });

        let customer = existingCustomers.data[0];

        if (customer) {
            log.info({
                message: "Found existing Stripe customer, updating workspace",
                workspaceId: workspace.id,
                customerId: customer.id,
                email: user.email,
            });
        } else {
            // Create Stripe customer with idempotency key
            customer = await stripe.customers.create(
                {
                    email: user.email,
                    metadata: {
                        workspace_id: workspace.id,
                        user_id: user.id,
                    },
                },
                {
                    idempotencyKey: `customer-workspace-${workspace.id}`,
                },
            );

            log.info({
                message: "Created new Stripe customer",
                workspaceId: workspace.id,
                customerId: customer.id,
                email: user.email,
            });
        }

        // Update workspace with Stripe customer ID
        await updateWorkspace({
            id: workspace.id,
            stripe_customer_id: customer.id,
        });

        // Fetch subscription
        const supabaseService = createSupabaseServiceClient();
        const { data: subscription, error } = await supabaseService
            .from("subscriptions")
            .select(
                "*, pricing_plan:pricing_plans!inner(*), workspaces!inner(*)",
            )
            .eq("workspaces.id", workspace.id)
            .is("is_default", true)
            .maybeSingle();

        if (error) {
            log.error("Error fetching active subscription for workspace", {
                error,
                workspaceId: workspace.id,
            });
            throw error;
        }

        if (!subscription) {
            log.error("Subscription not found", {
                workspaceId: workspace.id,
            });
            throw new Error("Subscription not found");
        }

        // If subscription already has a stripe_subscription_id, skip
        if (subscription.stripe_subscription_id) {
            log.info("Subscription already has Stripe subscription", {
                subscriptionId: subscription.id,
                stripeSubscriptionId: subscription.stripe_subscription_id,
            });
            return NextResponse.json({
                success: true,
                message: "Subscription already setup",
            });
        }

        const prices = await stripe.prices.list({
            product: subscription.pricing_plan.stripe_product_id,
            active: true,
            recurring: {
                interval: "month", // Free plan is always monthly
            },
        });

        if (!prices?.data?.[0]?.id) {
            log.error("No price found for product", {
                productId: subscription.pricing_plan.stripe_product_id,
            });
            throw new Error("No price found for product");
        }

        // Create a new subscription with the 14-day free trial
        const stripeSubscription = await stripe.subscriptions.create(
            {
                customer: customer.id,
                items: [{ price: prices.data[0].id }],
                metadata: {
                    id: prices.data[0].id,
                    plan_id: subscription?.pricing_plan?.stripe_product_id,
                    workspaceId: workspace.id,
                    preserveAddOns: "false",
                    subscriptionId: subscription.id,
                },
                trial_period_days: 14,
                trial_settings: {
                    end_behavior: {
                        missing_payment_method: "pause",
                    },
                },
            },
            {
                idempotencyKey: `login-trial-subscription-${subscription.id}`,
            },
        );

        // Update our subscription record with the Stripe subscription ID
        await updateSubscription({
            id: subscription.id,
            stripe_subscription_id: stripeSubscription.id,
        });

        log.info({
            message:
                "Successfully created 14-day trial for email/password login",
            workspaceId: workspace.id,
            customerId: customer.id,
            subscriptionId: subscription.id,
            stripeSubscriptionId: stripeSubscription.id,
        });

        return NextResponse.json({
            success: true,
            customerId: customer.id,
            subscriptionId: stripeSubscription.id,
        });
    } catch (error) {
        log.error("Error in trial setup", { error });
        // Don't fail the user's login - they can still use the app
        return NextResponse.json(
            {
                success: false,
                error: "Failed to setup trial",
                details:
                    error instanceof Error ? error.message : "Unknown error",
            },
            { status: 500 },
        );
    }
}

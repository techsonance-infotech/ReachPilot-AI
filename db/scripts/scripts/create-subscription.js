/**
 * Subscription Checkout URL Generator
 *
 * This script creates a Stripe checkout session for subscription payments.
 * It integrates with Supabase to fetch workspace and pricing plan data,
 * then generates a Stripe checkout URL that can be shared with the customer.
 *
 * Requirements:
 * - Environment variables (.env file in the project root):
 *   - NEXT_PUBLIC_SUPABASE_URL: Your Supabase project URL
 *   - SUPABASE_SERVICE_ROLE_KEY: Your Supabase service role key
 *   - STRIPE_SECRET_KEY: Your Stripe secret key
 *   - APP_URL (optional): Base URL for success/cancel redirects
 *
 * Usage:
 * ```
 * node create-subscription.js <workspace_id> <plan_id_or_index> [annual|monthly]
 * ```
 *
 * Arguments:
 * - workspace_id: The ID of the workspace to create a subscription for
 * - plan_id_or_index: Either the ID of the pricing plan or its index (starts at 1)
 * - billing_cycle: "annual" for yearly billing or "monthly" for monthly (default: monthly)
 *
 * Example:
 * ```
 * node create-subscription.js 123e4567-e89b-12d3-a456-426614174000 1 annual
 * ```
 *
 * Output:
 * The script will print a Stripe checkout URL that can be opened in a browser
 * to complete the subscription process.
 */

import "dotenv/config";
import { createClient } from "@supabase/supabase-js";
import Stripe from "stripe";

// Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

if (!supabaseUrl || !supabaseServiceKey || !stripeSecretKey) {
    console.error(
        "Missing required environment variables. Make sure you have set:",
    );
    console.error("- NEXT_PUBLIC_SUPABASE_URL");
    console.error("- SUPABASE_SERVICE_ROLE_KEY");
    console.error("- STRIPE_SECRET_KEY");
    process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseServiceKey);
const stripe = new Stripe(stripeSecretKey);

async function getWorkspace(workspaceId) {
    const { data, error } = await supabase
        .from("workspaces")
        .select("*")
        .eq("id", workspaceId)
        .single();

    if (error) {
        throw new Error(`Error fetching workspace: ${error.message}`);
    }

    return data;
}

async function getAllPricingPlans() {
    const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .order("monthly_price", { ascending: true });

    if (error) {
        throw new Error(`Error fetching pricing plans: ${error.message}`);
    }

    return data;
}

async function getPricingPlan(planId) {
    const { data, error } = await supabase
        .from("pricing_plans")
        .select("*")
        .eq("id", planId)
        .single();

    if (error) {
        throw new Error(`Error fetching pricing plan: ${error.message}`);
    }

    return data;
}

async function getActiveSubscriptionForWorkspace(workspace) {
    const { data, error } = await supabase
        .from("subscriptions")
        .select("*, pricing_plan:pricing_plans!inner(*), workspaces!inner(*)")
        .eq("workspaces.id", workspace.id)
        .is("is_default", true)
        .maybeSingle();

    if (error) {
        throw new Error(`Error fetching active subscription: ${error.message}`);
    }

    return data;
}

async function createCustomer(email, workspaceId, userId) {
    const customer = await stripe.customers.create({
        email,
        metadata: {
            workspace_id: workspaceId,
            user_id: userId,
        },
    });

    return customer;
}

async function createCheckoutSession({ planId, isAnnual, workspaceId }) {
    try {
        console.log("Creating checkout session with params:", {
            planId,
            isAnnual,
            workspaceId,
        });

        // Get workspace
        const workspace = await getWorkspace(workspaceId);
        if (!workspace) {
            throw new Error("Workspace not found");
        }
        console.log("Found workspace:", workspace.name);

        // Get pricing plan
        const pricingPlan = await getPricingPlan(planId);
        if (!pricingPlan) {
            throw new Error("Pricing plan not found");
        }

        if (!pricingPlan.stripe_product_id) {
            throw new Error("Pricing plan invalid, missing stripe_product_id");
        }
        console.log("Found pricing plan:", pricingPlan.plan_name);

        // Get current subscription
        const currentSubscription =
            await getActiveSubscriptionForWorkspace(workspace);

        // Create or get Stripe customer
        let customerId = workspace.stripe_customer_id;
        if (!customerId) {
            // Get workspace owner
            const { data: workspaceUsers } = await supabase
                .from("workspace_users")
                .select("user_id")
                .eq("workspace_id", workspaceId)
                .eq("role", "Owner")
                .limit(1);

            if (!workspaceUsers || workspaceUsers.length === 0) {
                throw new Error("Could not find workspace owner");
            }

            const ownerId = workspaceUsers[0].user_id;

            // Get user email
            const { data: user } = await supabase
                .from("users")
                .select("email")
                .eq("id", ownerId)
                .single();

            if (!user) {
                throw new Error("Could not find user");
            }

            const customer = await createCustomer(
                user.email,
                workspaceId,
                ownerId,
            );
            customerId = customer.id;

            // Update workspace with customer ID
            await supabase
                .from("workspaces")
                .update({ stripe_customer_id: customerId })
                .eq("id", workspaceId);

            console.log("Created new Stripe customer:", customerId);
        } else {
            console.log("Using existing Stripe customer:", customerId);
        }

        // List prices for the product
        const prices = await stripe.prices.list({
            product: pricingPlan.stripe_product_id,
            active: true,
            recurring: { interval: isAnnual ? "year" : "month" },
        });

        if (prices.data.length === 0) {
            throw new Error("No prices found for the provided product ID");
        }

        const priceId = prices.data[0].id;
        console.log("Using price:", priceId);

        // Prepare metadata
        const metadata = {
            id: pricingPlan.id,
            plan_id: planId,
            workspaceId,
            subscriptionId: workspace.subscription_id || "",
            preserveAddOns:
                currentSubscription?.renewal_period ===
                (isAnnual ? "yearly" : "monthly")
                    ? "true"
                    : "false",
        };

        // Create checkout session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            customer: customerId,
            mode: "subscription",
            metadata,
            subscription_data: {
                metadata,
            },
            success_url: `${process.env.APP_URL || "http://localhost:3000"}/settings/pricing?payment=success`,
            cancel_url: `${process.env.APP_URL || "http://localhost:3000"}/settings/pricing?payment=failure`,
        });

        console.log("Created checkout session:", session.id);
        console.log("Checkout URL:", session.url);

        return { id: session.id, url: session.url };
    } catch (error) {
        console.error("Error creating checkout session:", error);
        throw error;
    }
}

// Main function to run the script
async function main() {
    try {
        // List all pricing plans
        const plans = await getAllPricingPlans();
        console.log("Available pricing plans:");
        plans.forEach((plan, index) => {
            console.log(
                `${index + 1}. ${plan.plan_name} (${plan.id}) - $${plan.monthly_price}/month or $${plan.annual_price}/year`,
            );
        });

        // Get workspace id
        const workspaceId = process.argv[2];
        if (!workspaceId) {
            console.error(
                "Please provide a workspace ID as the first argument",
            );
            process.exit(1);
        }

        // Get plan id (or index)
        const planIdOrIndex = process.argv[3];
        if (!planIdOrIndex) {
            console.error(
                "Please provide a plan ID or index as the second argument",
            );
            process.exit(1);
        }

        // Determine plan ID
        let planId;
        if (isNaN(planIdOrIndex)) {
            planId = planIdOrIndex;
        } else {
            const index = parseInt(planIdOrIndex) - 1;
            if (index < 0 || index >= plans.length) {
                console.error(
                    `Invalid plan index. Please choose a number between 1 and ${plans.length}`,
                );
                process.exit(1);
            }
            planId = plans[index].id;
        }

        // Get billing cycle
        const isAnnual =
            (process.argv[4] || "monthly").toLowerCase() === "annual";

        // Create checkout session
        const session = await createCheckoutSession({
            planId,
            isAnnual,
            workspaceId,
        });

        console.log("==============================================");
        console.log("Subscription checkout URL created successfully!");
        console.log("==============================================");
        console.log("Checkout URL:", session.url);
        console.log(
            "You can now open this URL in your browser to complete the subscription process.",
        );
        console.log(
            "After payment, the webhook will automatically create the subscription in your database.",
        );
    } catch (error) {
        console.error("An error occurred:", error.message);
        process.exit(1);
    }
}

main();

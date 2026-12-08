import {
    SubscriptionInsert,
    SubscriptionRow,
    SubscriptionUpdate,
    SubscriptionCreditUpdate,
    WithId,
    WorkspaceRow,
    SubscriptionCreditInsert,
    SubscriptionRowWithRelationships,
    subscriptionCreditSource,
} from "@reachpilot-ai/db";
import {
    createSupabaseServiceClient,
    getUserById,
} from "@/server/services/supabase";
import log from "@/server/utils/log";
import {
    cancelStripeSubscription,
    getStripeSubscription,
    stripe,
} from "@/server/services/stripe";
import dayjs from "dayjs";
import {
    createFreePlanSubscriptionForWorkspace,
    renewSubscription,
} from "@/server/components/subscriptions/controller";
import { getPricingPlan } from "@/server/components/plans/database";
import pg from "@/server/services/db";
import { SubscriptionCredits } from "@/common/models/api/subscriptions";
import { ApiError } from "@/common/models/api/ApiError";
import config from "@/server/config";
import {
    sanitizeSubscriptionId,
    sanitizeString,
} from "@/server/utils/security";
import { StripeCheckoutSessionMetadata } from "@/app/api/webhook/route";

export const getSubscriptionWithPricingPlan = async (
    subscriptionId: string,
) => {
    // Validate and sanitize input
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new ApiError({
            message: "Invalid subscription ID",
            status: 400,
        });
    }

    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("subscriptions")
        .select("*, pricing_plan:pricing_plans!inner(*)")
        .eq("id", sanitizedId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching subscription with pricing plan", {
            error,
            subscriptionId: sanitizedId,
        });

        throw error;
    }

    return data;
};

/**
 * Gets the currently active subscription for a user
 * If none is found it creates a free plan subscription
 * If the subscription has no Stripe subscription ID it creates one
 * If the subscription is expired it pauses it and returns the paused one
 */
export const getActiveSubscriptionForWorkspace = async (
    workspace: WorkspaceRow,
): Promise<SubscriptionRowWithRelationships> => {
    const supabase = createSupabaseServiceClient();

    const { data: subscription, error } = await supabase
        .from("subscriptions")
        .select("*, pricing_plan:pricing_plans!inner(*), workspaces!inner(*)")
        .eq("workspaces.id", workspace.id)
        .eq("is_default", true)
        .maybeSingle();

    if (error) {
        log.error("Error fetching active subscription for workspace", {
            error,
            workspaceId: workspace.id,
        });
        throw error;
    }

    if (!subscription) {
        const { data: freePlan, error: freePlanError } = await supabase
            .from("pricing_plans")
            .select("*")
            .eq("monthly_price", 0)
            .eq("annual_price", 0)
            .eq("is_deprecated", false)
            .maybeSingle();

        if (freePlanError) {
            log.error(`Error fetching free plan: ${freePlanError.message}`);
            throw new Error("Failed to fetch free plan");
        }

        if (!freePlan) {
            log.error("Free plan not found");
            throw new Error("Free plan not found");
        }
        const newSubscription = await createFreePlanSubscriptionForWorkspace(
            workspace,
            freePlan,
        );

        return (await getSubscriptionWithPricingPlan(newSubscription.id))!;
    }

    // If the subscription has no Stripe subscription ID, create it in Stripe
    // Based on DB subscription
    // Skip this in development mode to avoid Stripe API issues
    if (!subscription.stripe_subscription_id && !config.env.DEV) {
        const user = await getUserById(workspace.owner_id);
        const customers = await stripe.customers.search({
            query: `email:"${user.email}"`,
        });
        let customer = customers.data[0];

        if (!customer && !workspace.stripe_customer_id) {
            customer = await stripe.customers.create({
                email: user.email,
            });
        }

        const prices = await stripe.prices.search({
            query: `product:"${subscription.pricing_plan.stripe_product_id}"`,
            limit: 1,
        });
        const price = prices.data.find(
            (price) =>
                price.recurring?.interval ===
                (subscription.pricing_plan.interval === "monthly"
                    ? "month"
                    : "year"),
        );

        if (!price) {
            log.error("Price not found", {
                subscriptionId: subscription.id,
            });
            throw new ApiError({
                message: "Internal server error",
                status: 500,
            });
        }

        const metadata: StripeCheckoutSessionMetadata = {
            id: subscription.pricing_plan.id,
            plan_id: subscription.pricing_plan.id,
            workspaceId: workspace.id,
            subscriptionId: subscription.id,
            preserveAddOns: "true",
        };
        const stripeSubscription = await stripe.subscriptions.create({
            customer: workspace.stripe_customer_id || customer.id,
            items: [{ price: price.id }],
            trial_period_days: 730,
            metadata,
        });

        await updateSubscription({
            stripe_subscription_id: stripeSubscription.id,
            id: subscription.id,
        });
    }

    if (
        dayjs(subscription.end_date).isBefore(dayjs()) &&
        subscription.stripe_subscription_id
    ) {
        const stripeSubscription = await getStripeSubscription(
            subscription.stripe_subscription_id,
        );
        // Enterprise plans are custom made and don't call webhooks to renew subs
        // So we need to renew trial subscriptions manually
        const isTrialSubscription = stripeSubscription.trial_start !== null;
        const isEnterprisePlan = subscription.pricing_plan.is_enterprise_plan;
        if (isTrialSubscription && isEnterprisePlan) {
            await renewSubscription(subscription, "subscription_cycle");

            return (await getSubscriptionWithPricingPlan(subscription.id))!;
        }
        const newSubscription = await cancelSubscription(subscription);
        if (newSubscription) {
            return (await getSubscriptionWithPricingPlan(newSubscription.id))!;
        }
        // If no new subscription was created (cancelled subscription behavior),
        // return the cancelled subscription as-is
        return (await getSubscriptionWithPricingPlan(subscription.id))!;
    }

    return subscription;
};

export async function getSubscription(subscriptionId: string) {
    // Validate and sanitize input
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new ApiError({
            message: "Invalid subscription ID",
            status: 400,
        });
    }

    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("subscriptions")
        .select("*, pricing_plan:pricing_plans!inner(*)")
        .eq("id", sanitizedId)
        .single();

    if (error) {
        log.error("Error fetching subscription", {
            error,
            subscriptionId: sanitizedId,
        });
        throw error;
    }

    return data;
}

export async function cancelSubscription(
    subscription: SubscriptionRow,
    // The subscription that will replace the cancelled one
    // If not provided, no new subscription will be created (changed behavior)
    newSubscription?: SubscriptionRow,
): Promise<SubscriptionRow | null> {
    if (!subscription.stripe_subscription_id) {
        log.error("Subscription has no Stripe subscription ID", {
            subscriptionId: subscription.id,
        });
        throw new Error("Subscription has no Stripe subscription ID");
    }

    // Check if subscription is already cancelled in our database
    if (subscription.status === "cancelled") {
        log.info("Subscription already cancelled in database", {
            subscriptionId: subscription.id,
            status: subscription.status,
            cancelledAt: subscription.cancelled_at,
        });
        return null; // Return null since it's already cancelled
    }

    log.debug("Cancelling subscription", {
        subscription,
    });

    await cancelStripeSubscription(subscription.stripe_subscription_id);

    // Update the subscription status in Supabase
    // Keep is_default as true so the workspace doesn't automatically get a new free subscription
    await updateSubscription({
        status: "cancelled",
        is_default: true, // Keep as default so workspace doesn't get a new free subscription
        cancelled_at: dayjs().toISOString(),
        id: subscription.id,
    });

    // Pause all running campaigns for this subscription
    await pauseAllCampaignsForSubscription(
        subscription.id,
        "Subscription cancelled",
    );

    const previousPlan = await getPricingPlan(subscription.plan_id);
    if (!previousPlan) {
        throw new Error("Previous plan not found");
    }

    // If a specific new subscription is provided, use it
    // Otherwise, don't create a Free Forever subscription automatically
    if (!newSubscription) {
        // Don't create a free subscription automatically anymore
        log.info("No new subscription created for cancelled subscription", {
            subscriptionId: subscription.id,
        });

        // Return early since no new subscription is created
        return null;
    }

    // Only proceed with credit transfers if a new subscription exists
    const monthsLeftInSubscription = dayjs(subscription.end_date).diff(
        dayjs(),
        "month",
    );

    await insertSubscriptionCredits({
        subscription_id: newSubscription.id,
        campaign_credits:
            previousPlan.campaign_credits * monthsLeftInSubscription,
        email_credits: previousPlan.email_credits * monthsLeftInSubscription,
        lead_search_credits:
            previousPlan.lead_search_credits * monthsLeftInSubscription,
        lead_enrichment_credits:
            previousPlan.lead_enrichment_credits * monthsLeftInSubscription,
        video_credits: previousPlan.video_credits * monthsLeftInSubscription,
        customer_fit_credits:
            previousPlan.customer_fit_credits * monthsLeftInSubscription,
        workspace_credits:
            previousPlan.workspace_credits * monthsLeftInSubscription,
        seat_credits: previousPlan.seat_credits * monthsLeftInSubscription,
        email_warmup_credits:
            previousPlan.email_warmup_credits * monthsLeftInSubscription,
        linkedin_credits:
            previousPlan.linkedin_credits * monthsLeftInSubscription,
        linkedin_campaigns:
            previousPlan.linkedin_campaigns * monthsLeftInSubscription,
        linkedin_seats: previousPlan.linkedin_seats * monthsLeftInSubscription,
        linkedin_connects_per_day:
            (previousPlan.linkedin_connects_per_day ?? 0) *
            monthsLeftInSubscription,
        linkedin_messages_per_day:
            (previousPlan.linkedin_messages_per_day ?? 0) *
            monthsLeftInSubscription,
        linkedin_interacts_per_day:
            (previousPlan.linkedin_interacts_per_day ?? 0) *
            monthsLeftInSubscription,
        linkedin_follows_per_day:
            (previousPlan.linkedin_follows_per_day ?? 0) *
            monthsLeftInSubscription,
        linkedin_leadsearch_per_day:
            (previousPlan.linkedin_leadsearch_per_day ?? 0) *
            monthsLeftInSubscription,
        linkedin_lead_credits:
            (previousPlan.linkedin_lead_credits ?? 0) *
            monthsLeftInSubscription,
        visitor_reveal_credits:
            (previousPlan.visitor_reveal_credits ?? 0) *
            monthsLeftInSubscription,
        bundle_credits: 0,
        one_time_setup_credits: 0,
        expires_at: dayjs().add(1, "month").toISOString(),
        uploaded_contacts_per_month:
            previousPlan.uploaded_contacts_per_month * monthsLeftInSubscription,
        reachpilot_leads_per_month:
            previousPlan.reachpilot_leads_per_month * monthsLeftInSubscription,
        reachpilot_emails_per_month:
            previousPlan.reachpilot_emails_per_month * monthsLeftInSubscription,
        ab_tests: previousPlan.ab_tests * monthsLeftInSubscription,
        chat_support: previousPlan.chat_support,
        export_capabilities: previousPlan.export_capabilities,
        advanced_analytics: previousPlan.advanced_analytics,
        hubspot_integration: previousPlan.hubspot_integration,
        salesforce_integration: previousPlan.salesforce_integration,
        ai_research_credits: previousPlan.ai_research_credits,
    });
    await updateSubscriptionCreditsSubscriptionId(
        subscription.id,
        newSubscription.id,
    );
    await pg("workspaces")
        .where({ subscription_id: subscription.id })
        .update({ subscription_id: newSubscription.id });

    return newSubscription;
}

/**
 * Pauses all running campaigns for a given subscription
 * @param subscriptionId - The ID of the subscription
 * @param pauseReason - The reason for pausing campaigns
 */
export async function pauseAllCampaignsForSubscription(
    subscriptionId: string,
    pauseReason: string,
) {
    const supabase = createSupabaseServiceClient();

    log.info("Pausing all campaigns for subscription", {
        subscriptionId,
        pauseReason,
    });

    // Get all workspaces for this subscription
    const { data: workspaces, error: workspacesError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("subscription_id", subscriptionId);

    if (workspacesError) {
        log.error("Failed to fetch workspaces for subscription", {
            subscriptionId,
            error: workspacesError,
        });
        throw workspacesError;
    }

    if (!workspaces || workspaces.length === 0) {
        log.warn("No workspaces found for subscription", { subscriptionId });
        return;
    }

    const workspaceIds = workspaces.map((w) => w.id);

    // Get all running campaigns for these workspaces
    const { data: campaigns, error: campaignsError } = await supabase
        .from("campaigns")
        .select("id, workspace_id")
        .in("workspace_id", workspaceIds)
        .eq("status", "Running");

    if (campaignsError) {
        log.error("Failed to fetch running campaigns", {
            workspaceIds,
            error: campaignsError,
        });
        throw campaignsError;
    }

    if (!campaigns || campaigns.length === 0) {
        log.info("No running campaigns found to pause", { subscriptionId });
        return;
    }

    // Pause all running campaigns
    const campaignIds = campaigns.map((c) => c.id);
    const { error: updateError } = await supabase
        .from("campaigns")
        .update({
            status: "Paused",
            pause_reason: pauseReason,
            updated_at: dayjs().toISOString(),
        })
        .in("id", campaignIds);

    if (updateError) {
        log.error("Failed to pause campaigns", {
            campaignIds,
            error: updateError,
        });
        throw updateError;
    }

    log.info("Successfully paused all campaigns for subscription", {
        subscriptionId,
        campaignsPaused: campaigns.length,
        campaignIds,
    });
}

export async function updateSubscriptionCredits(
    subscriptionCredits: WithId<SubscriptionCreditUpdate>,
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("subscription_credits")
        .update(subscriptionCredits)
        .eq("id", subscriptionCredits.id);

    if (error) {
        log.error("Error updating subscription credits", {
            error,
            subscriptionCredits,
        });
        throw error;
    }
}

export async function updateSubscriptionCreditsSubscriptionId(
    oldSubscriptionId: string,
    newSubscriptionId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("subscription_credits")
        .update({ subscription_id: newSubscriptionId })
        .eq("subscription_id", oldSubscriptionId);

    if (error) {
        log.error("Error updating subscription credits subscription id", {
            error,
            oldSubscriptionId,
            newSubscriptionId,
        });
        throw error;
    }
}

export async function insertSubscriptionCredits(
    subscriptionCredits: SubscriptionCreditInsert,
) {
    const supabase = createSupabaseServiceClient();

    // Make sure ai_research_credits is included in the subscription credits
    if (
        !("ai_research_credits" in subscriptionCredits) &&
        "customer_fit_credits" in subscriptionCredits
    ) {
        subscriptionCredits.ai_research_credits =
            subscriptionCredits.customer_fit_credits;
    }

    const { error } = await supabase
        .from("subscription_credits")
        .insert(subscriptionCredits)
        .select();

    if (error) {
        log.error("Error inserting subscription credits", {
            error,
            subscriptionCredits,
        });
        throw error;
    }
}

export async function getSubscriptionCredits(
    subscription: SubscriptionRow,
): Promise<SubscriptionCredits> {
    try {
        const subscriptionCredits = await pg("subscription_credits")
            .select("subscription_id")
            .sum({
                email_credits: "email_credits",
                campaign_credits: "campaign_credits",
                lead_search_credits: "lead_search_credits",
                lead_enrichment_credits: "lead_enrichment_credits",
                video_credits: "video_credits",
                customer_fit_credits: "customer_fit_credits",
                email_warmup_credits: "email_warmup_credits",
                workspace_credits: "workspace_credits",
                seat_credits: "seat_credits",
                linkedin_credits: "linkedin_credits",
                bundle_credits: pg.raw("COALESCE(bundle_credits, 0)"),
                one_time_setup_credits: "one_time_setup_credits",
                uploaded_contacts_per_month: "uploaded_contacts_per_month",
                reachpilot_leads_per_month: "reachpilot_leads_per_month",
                reachpilot_emails_per_month: "reachpilot_emails_per_month",
                ab_tests: "ab_tests",
                ai_research_credits: "ai_research_credits",
                dedicated_ip_credits: "dedicated_ip_credits",
                // LinkedIn-specific credits
                linkedin_campaigns: "linkedin_campaigns",
                linkedin_seats: "linkedin_seats",
                linkedin_connects_per_day: "linkedin_connects_per_day",
                linkedin_messages_per_day: "linkedin_messages_per_day",
                linkedin_interacts_per_day: "linkedin_interacts_per_day",
                linkedin_follows_per_day: "linkedin_follows_per_day",
                linkedin_leadsearch_per_day: "linkedin_leadsearch_per_day",
                linkedin_lead_credits: "linkedin_lead_credits",
                visitor_reveal_credits: "visitor_reveal_credits",
            })
            .where("subscription_id", "=", subscription.id)
            .where(function () {
                this.where(
                    "expires_at",
                    ">",
                    dayjs().toISOString(),
                ).orWhereNull("expires_at");
            })
            .groupBy("subscription_id")
            .first();

        if (!subscriptionCredits) {
            return {
                email_credits: 0,
                campaign_credits: 0,
                lead_search_credits: 0,
                lead_enrichment_credits: 0,
                video_credits: 0,
                customer_fit_credits: 0,
                email_warmup_credits: 0,
                workspace_credits: 0,
                seat_credits: 0,
                linkedin_credits: 0,
                bundle_credits: 0,
                one_time_setup_credits: 0,
                uploaded_contacts_per_month: 0,
                reachpilot_leads_per_month: 0,
                reachpilot_emails_per_month: 0,
                ab_tests: 0,
                chat_support: false,
                export_capabilities: false,
                advanced_analytics: false,
                hubspot_integration: false,
                salesforce_integration: false,
                ai_research_credits: 0,
                dedicated_ip_credits: 0,
                // LinkedIn-specific credits
                linkedin_campaigns: 0,
                linkedin_seats: 0,
                linkedin_connects_per_day: 0,
                linkedin_messages_per_day: 0,
                linkedin_interacts_per_day: 0,
                linkedin_follows_per_day: 0,
                linkedin_leadsearch_per_day: 0,
                linkedin_lead_credits: 0,
                visitor_reveal_credits: 0,
            };
        }

        return Object.entries(subscriptionCredits).reduce(
            (acc, [key, value]) => {
                // Handle null/undefined values safely
                acc[key] =
                    value === null || value === undefined ? 0 : Number(value);
                return acc;
            },
            {} as Record<string, number | boolean>,
        ) as SubscriptionCredits;
    } catch (error) {
        log.error("Error fetching subscription credits", {
            error,
            subscriptionId: subscription.id,
        });
        throw error;
    }
}

export async function insertSubscription(subscription: SubscriptionInsert) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("subscriptions")
        .insert(subscription)
        .select()
        .single();

    if (error) {
        log.error("Error inserting subscription", {
            error,
            subscription,
        });
        throw error;
    }

    return data;
}

export async function getSubscriptionByStripeSubscriptionId(
    stripeSubscriptionId: string,
) {
    // Validate and sanitize input
    const sanitizedId = sanitizeString(stripeSubscriptionId, 255);
    if (!sanitizedId) {
        throw new ApiError({
            message: "Invalid Stripe subscription ID",
            status: 400,
        });
    }

    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("subscriptions")
        .select("*, pricing_plan:pricing_plans!inner(*)")
        .eq("stripe_subscription_id", sanitizedId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching subscription by stripe subscription id", {
            error,
            stripeSubscriptionId: sanitizedId,
        });
        throw error;
    }

    return data;
}

export async function updateSubscription(
    subscription: WithId<SubscriptionUpdate>,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("subscriptions")
        .update(subscription)
        .eq("id", subscription.id)
        .select()
        .single();

    if (error) {
        log.error("Error updating subscription", {
            error,
            subscription,
        });

        throw error;
    }

    return data;
}

// Resets the plan based credits such as campaign_credits, workspace_credits, ab_tests, etc.
export async function resetPlanBasedCredits(subscriptionId: string) {
    // Validate and sanitize input
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new ApiError({
            message: "Invalid subscription ID",
            status: 400,
        });
    }

    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("subscription_credits")
        .update({
            seat_credits: 0,
            campaign_credits: 0,
            ab_tests: 0,
            workspace_credits: 0,
            linkedin_campaigns: 0,
            linkedin_seats: 0,
            linkedin_connects_per_day: 0,
            linkedin_messages_per_day: 0,
            linkedin_interacts_per_day: 0,
            linkedin_follows_per_day: 0,
            linkedin_leadsearch_per_day: 0,
            linkedin_lead_credits: 0,
            visitor_reveal_credits: 0,
        })
        .eq("subscription_id", sanitizedId)
        .neq("source", subscriptionCreditSource.Values.Addon);

    if (error) {
        log.error("Error resetting plan based credits", {
            error,
            subscriptionId: sanitizedId,
        });
        throw error;
    }
}

// Look for the PricingPlan model and add ai_research_credits
export type PricingPlan = {
    id: string;
    plan_name: string;
    email_credits: number;
    campaign_credits: number;
    linkedin_campaign: boolean;
    gif_email: boolean;
    video_email: boolean;
    feedback_loop: boolean;
    workspace_credits: number;
    newsletter: boolean;
    created_at: string;
    updated_at: string;
    interval: string;
    monthly_price: number;
    seat_credits: number;
    stripe_product_id: string;
    annual_price: number;
    customer_fit_credits: number;
    lead_enrichment_credits: number;
    lead_search_credits: number;
    video_credits: number;
    email_warmup_credits: number;
    linkedin_credits: number;
    ab_tests: number;
    advanced_analytics: boolean;
    chat_support: boolean;
    export_capabilities: boolean;
    hubspot_integration: boolean;
    reachpilot_emails_per_month: number;
    reachpilot_leads_per_month: number;
    salesforce_integration: boolean;
    uploaded_contacts_per_month: number;
    discount_annually: number;
    is_most_popular: boolean;
    ai_research_credits: number;
    // LinkedIn-specific credits
    linkedin_campaigns: number;
    linkedin_seats: number;
    linkedin_connects_per_day: number;
    linkedin_messages_per_day: number;
    linkedin_interacts_per_day: number;
    linkedin_follows_per_day: number;
    linkedin_leadsearch_per_day: number;
    linkedin_lead_credits: number;
    visitor_reveal_credits: number;
};

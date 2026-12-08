import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import logger from "@/server/utils/log";
import { ApiError } from "@/common/models/api/ApiError";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import * as db from "@/server/components/subscriptions/database";
import { getSubscriptionCredits } from "@/server/components/subscription-usage/controller";
import { Database } from "@reachpilot-ai/db";

const createCustomPlanSchema = z.object({
    subscriptionId: z.string().min(1, "Subscription ID is required"),
    planName: z.string().min(1, "Plan name is required"),
    modifiedCredits: z.record(z.union([z.number(), z.boolean()])).optional(),
    assignCreditsImmediately: z.boolean().optional().default(true),
});

/**
 * Clean up unused custom plans that are no longer assigned to any subscriptions
 */
async function cleanupUnusedCustomPlans(currentSubscriptionId: string) {
    try {
        const supabase = createSupabaseServiceClient();

        // Find all custom plans (plans with plan_level = 999 and is_enterprise_plan = true)
        const { data: customPlans, error: plansError } = await supabase
            .from("pricing_plans")
            .select("id, plan_name, created_at")
            .eq("plan_level", 999)
            .eq("is_enterprise_plan", true);

        if (plansError) {
            logger.error("Error fetching custom plans for cleanup", {
                error: plansError,
                currentSubscriptionId,
            });
            return;
        }

        if (!customPlans || customPlans.length === 0) {
            return;
        }

        // Get all plan IDs that are currently assigned to subscriptions
        const { data: assignedPlans, error: assignedError } = await supabase
            .from("subscriptions")
            .select("plan_id")
            .in(
                "plan_id",
                customPlans.map((plan) => plan.id),
            );

        if (assignedError) {
            logger.error("Error fetching assigned plans for cleanup", {
                error: assignedError,
                currentSubscriptionId,
            });
            return;
        }

        const assignedPlanIds = new Set(
            assignedPlans?.map((sub) => sub.plan_id) || [],
        );

        // Find custom plans that are not assigned to any subscription
        const unusedPlans = customPlans.filter(
            (plan) => !assignedPlanIds.has(plan.id),
        );

        if (unusedPlans.length === 0) {
            logger.info("No unused custom plans found for cleanup", {
                currentSubscriptionId,
            });
            return;
        }

        // Delete unused custom plans
        const { error: deleteError } = await supabase
            .from("pricing_plans")
            .delete()
            .in(
                "id",
                unusedPlans.map((plan) => plan.id),
            );

        if (deleteError) {
            logger.error("Error deleting unused custom plans", {
                error: deleteError,
                unusedPlanIds: unusedPlans.map((plan) => plan.id),
                currentSubscriptionId,
            });
        } else {
            logger.info("Successfully cleaned up unused custom plans", {
                deletedPlans: unusedPlans.map((plan) => ({
                    id: plan.id,
                    name: plan.plan_name,
                    created_at: plan.created_at,
                })),
                currentSubscriptionId,
            });
        }
    } catch (error) {
        logger.error("Unexpected error during custom plan cleanup", {
            error,
            currentSubscriptionId,
        });
    }
}

export const POST = route(
    { auth: "required", body: createCustomPlanSchema },
    async ({ user, body }) => {
        // SECURITY: Strict super-admin authorization check
        if (!isSuperAdmin(user)) {
            logger.warn("Unauthorized super-admin access attempt", {
                userEmail: user.email,
                userId: user.id,
                endpoint: "createCustomPlan",
                timestamp: new Date().toISOString(),
            });

            throw new ApiError({
                status: 403,
                message: "Access denied. Super-admin privileges required.",
            });
        }

        const {
            subscriptionId,
            planName,
            modifiedCredits,
            assignCreditsImmediately,
        } = body;

        logger.info("Super-admin creating custom plan", {
            userEmail: user.email,
            endpoint: "createCustomPlan",
            subscriptionId,
            planName,
            timestamp: new Date().toISOString(),
        });

        const supabase = createSupabaseServiceClient();

        try {
            // Get the subscription with its current plan
            const subscription = await db.getSubscription(subscriptionId);
            if (!subscription) {
                throw new ApiError({
                    status: 404,
                    message: "Subscription not found",
                });
            }

            // Get current subscription credits
            const currentCredits = await getSubscriptionCredits(subscription);

            // Use modified credits if provided, otherwise use current credits
            const creditsToUse = modifiedCredits || currentCredits;

            // Create new custom plan in pricing_plans table
            const newPlan: Database["public"]["Tables"]["pricing_plans"]["Insert"] =
                {
                    plan_name: planName,
                    plan_level: 999, // High level for custom plans
                    monthly_price: 0, // Custom plans start with 0 price
                    annual_price: 0,
                    interval: "monthly",
                    stripe_product_id: `custom_${Date.now()}`, // Unique identifier
                    is_enterprise_plan: true,
                    is_most_popular: false,
                    discount_annually: 0,
                    description: `Custom plan created from subscription ${subscriptionId}`,

                    // Copy all credit values from modified or current subscription credits
                    campaign_credits: (creditsToUse.campaign_credits ||
                        0) as number,
                    email_credits: (creditsToUse.email_credits || 0) as number,
                    lead_search_credits: (creditsToUse.lead_search_credits ||
                        0) as number,
                    lead_enrichment_credits:
                        (creditsToUse.lead_enrichment_credits || 0) as number,
                    video_credits: (creditsToUse.video_credits || 0) as number,
                    customer_fit_credits: (creditsToUse.customer_fit_credits ||
                        0) as number,
                    email_warmup_credits: (creditsToUse.email_warmup_credits ||
                        0) as number,
                    workspace_credits: (creditsToUse.workspace_credits ||
                        0) as number,
                    seat_credits: (creditsToUse.seat_credits || 0) as number,
                    linkedin_credits: (creditsToUse.linkedin_credits ||
                        0) as number,
                    uploaded_contacts_per_month:
                        (creditsToUse.uploaded_contacts_per_month ||
                            0) as number,
                    reachpilot_leads_per_month:
                        (creditsToUse.reachpilot_leads_per_month || 0) as number,
                    reachpilot_emails_per_month:
                        (creditsToUse.reachpilot_emails_per_month || 0) as number,
                    ab_tests: (creditsToUse.ab_tests || 0) as number,
                    ai_research_credits: (creditsToUse.ai_research_credits ||
                        0) as number,
                    dedicated_ip_credits: (creditsToUse.dedicated_ip_credits ||
                        0) as number,
                    visitor_reveal_credits:
                        (creditsToUse.visitor_reveal_credits || 0) as number,

                    // LinkedIn-specific credits
                    linkedin_campaigns: (creditsToUse.linkedin_campaigns ||
                        0) as number,
                    linkedin_seats: (creditsToUse.linkedin_seats ||
                        0) as number,
                    linkedin_connects_per_day:
                        (creditsToUse.linkedin_connects_per_day || 0) as number,
                    linkedin_messages_per_day:
                        (creditsToUse.linkedin_messages_per_day || 0) as number,
                    linkedin_interacts_per_day:
                        (creditsToUse.linkedin_interacts_per_day ||
                            0) as number,
                    linkedin_follows_per_day:
                        (creditsToUse.linkedin_follows_per_day || 0) as number,
                    linkedin_leadsearch_per_day:
                        (creditsToUse.linkedin_leadsearch_per_day ||
                            0) as number,
                    linkedin_lead_credits:
                        (creditsToUse.linkedin_lead_credits || 0) as number,

                    // Boolean features
                    chat_support: (creditsToUse.chat_support ||
                        false) as boolean,
                    export_capabilities: (creditsToUse.export_capabilities ||
                        false) as boolean,
                    advanced_analytics: (creditsToUse.advanced_analytics ||
                        false) as boolean,
                    hubspot_integration: (creditsToUse.hubspot_integration ||
                        false) as boolean,
                    salesforce_integration:
                        (creditsToUse.salesforce_integration ||
                            false) as boolean,

                    // Default values for other fields
                    video_email: true,
                    gif_email: true,
                    linkedin_campaign: true,
                    newsletter: true,
                    feedback_loop: true,
                };

            // Insert the new plan
            const { data: createdPlan, error: planError } = await supabase
                .from("pricing_plans")
                .insert(newPlan)
                .select()
                .single();

            if (planError) {
                logger.error("Error creating custom plan", {
                    error: planError,
                    subscriptionId,
                    planName,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to create custom plan",
                });
            }

            // Update the subscription to use the new custom plan
            const { error: updateError } = await supabase
                .from("subscriptions")
                .update({ plan_id: createdPlan.id })
                .eq("id", subscriptionId);

            if (updateError) {
                logger.error("Error updating subscription with new plan", {
                    error: updateError,
                    subscriptionId,
                    planId: createdPlan.id,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to update subscription with new plan",
                });
            }

            let newCredits = null;

            // Only create subscription credits if assignCreditsImmediately is true
            if (assignCreditsImmediately) {
                // Calculate differences for only the modified credits
                const creditDifferences: Record<string, number | boolean> = {};

                if (modifiedCredits) {
                    // Only include credits that were actually modified
                    Object.entries(modifiedCredits).forEach(
                        ([key, newValue]) => {
                            const currentValue =
                                currentCredits[
                                    key as keyof typeof currentCredits
                                ];

                            if (
                                typeof newValue === "number" &&
                                typeof currentValue === "number"
                            ) {
                                const difference = newValue - currentValue;
                                if (difference !== 0) {
                                    creditDifferences[key] = difference;
                                }
                            } else if (
                                typeof newValue === "boolean" &&
                                typeof currentValue === "boolean"
                            ) {
                                // For boolean values, only assign if they changed
                                if (newValue !== currentValue) {
                                    creditDifferences[key] = newValue;
                                }
                            }
                        },
                    );
                }

                // Only create subscription credits if there are actual differences
                if (Object.keys(creditDifferences).length > 0) {
                    // Create new subscription credits with only the differences
                    const newSubscriptionCredits = {
                        subscription_id: subscriptionId,
                        source: "Plan",
                        expires_at: null, // No expiry for Plan credits

                        // Initialize all credits to 0/false, then set only the differences
                        campaign_credits: 0,
                        email_credits: 0,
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
                        ai_research_credits: 0,
                        dedicated_ip_credits: 0,
                        visitor_reveal_credits: 0,
                        linkedin_campaigns: 0,
                        linkedin_seats: 0,
                        linkedin_connects_per_day: 0,
                        linkedin_messages_per_day: 0,
                        linkedin_interacts_per_day: 0,
                        linkedin_follows_per_day: 0,
                        linkedin_leadsearch_per_day: 0,
                        linkedin_lead_credits: 0,
                        chat_support: false,
                        export_capabilities: false,
                        advanced_analytics: false,
                        hubspot_integration: false,
                        salesforce_integration: false,
                        ...creditDifferences,
                    } as Database["public"]["Tables"]["subscription_credits"]["Insert"];

                    const { data: creditsData, error: creditsError } =
                        await supabase
                            .from("subscription_credits")
                            .insert(
                                newSubscriptionCredits as Database["public"]["Tables"]["subscription_credits"]["Insert"],
                            )
                            .select()
                            .single();

                    if (creditsError) {
                        logger.error(
                            "Error creating new subscription credits",
                            {
                                error: creditsError,
                                subscriptionId,
                            },
                        );
                        throw new ApiError({
                            status: 500,
                            message:
                                "Failed to create new subscription credits",
                        });
                    }

                    newCredits = creditsData;
                } else {
                    // No differences found, so no credits to assign
                    logger.info(
                        "No credit differences found, skipping credit assignment",
                        {
                            subscriptionId,
                            modifiedCredits,
                            currentCredits,
                        },
                    );
                }
            }

            // Clean up unused custom plans for this subscription
            await cleanupUnusedCustomPlans(subscriptionId);

            logger.info(
                "Successfully created custom plan and updated subscription",
                {
                    subscriptionId,
                    planId: createdPlan.id,
                    planName,
                    userEmail: user.email,
                    assignCreditsImmediately,
                    creditsAssigned: !!newCredits,
                },
            );

            const message = assignCreditsImmediately
                ? `Successfully created custom plan "${planName}" and assigned it to subscription with modified credit differences`
                : `Successfully created custom plan "${planName}" and assigned it to subscription (credits not assigned)`;

            return {
                success: true,
                plan: createdPlan,
                newCredits,
                message,
            };
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            logger.error("Unexpected error in create custom plan endpoint", {
                error,
                subscriptionId,
                planName,
            });
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);

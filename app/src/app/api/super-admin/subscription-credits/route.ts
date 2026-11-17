import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import logger from "@/server/utils/log";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { ApiError } from "@/common/models/api/ApiError";
import dayjs from "dayjs";
import pg from "@/server/services/db";

const searchSchema = z.object({
    id: z.string().uuid().min(1, "ID is required"),
});

// Only super-admins should be able to access this endpoint
export const GET = route(
    { auth: "required", searchParams: searchSchema },
    async ({ user, searchParams }) => {
        // super-admin authorization check
        if (!isSuperAdmin(user)) {
            logger.warn("Unauthorized super-admin access attempt", {
                userEmail: user.email,
                userId: user.id,
                endpoint: "getSubscriptionCredits",
                timestamp: new Date().toISOString(),
            });

            throw new ApiError({
                status: 403,
                message: "Access denied. Super-admin privileges required.",
            });
        }

        const { id } = searchSchema.parse(searchParams);

        logger.info("Super-admin subscription credits access", {
            userEmail: user.email,
            endpoint: "getSubscriptionCredits",
            searchId: id,
            timestamp: new Date().toISOString(),
        });

        const supabaseAdmin = createSupabaseServiceClient();

        try {
            let subscriptionId = id;

            // Try to find workspace by workspace ID or subscription ID
            // Use admin client to bypass RLS policies for super admin access
            const { data: workspace, error: workspaceError } =
                await supabaseAdmin
                    .from("workspaces")
                    .select("id, subscription_id")
                    .or(`id.eq.${id},subscription_id.eq.${id}`)
                    .maybeSingle();

            if (workspaceError || !workspace) {
                return {
                    credits: null,
                    message: "No subscription found for the provided ID",
                };
            }

            if (workspace.subscription_id) {
                subscriptionId = workspace.subscription_id;
            }

            // Get subscription credits (numeric values)
            const subscriptionCredits = await pg("subscription_credits")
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
                .where("subscription_id", "=", subscriptionId)
                .where(function () {
                    this.where(
                        "expires_at",
                        ">",
                        dayjs().toISOString(),
                    ).orWhereNull("expires_at");
                })
                .where("source", "=", "Plan")
                .groupBy("subscription_id")
                .first();

            // Get the current subscription's plan_id first
            const { data: subscription, error: subError } = await supabaseAdmin
                .from("subscriptions")
                .select("plan_id")
                .eq("id", subscriptionId)
                .single();

            let currentPlan = null;
            let planError = subError;

            if (!subError && subscription?.plan_id) {
                // Get plan-level boolean features and name from the current plan
                const { data: planData, error: planDataError } =
                    await supabaseAdmin
                        .from("pricing_plans")
                        .select(
                            `
                        plan_name,
                        chat_support,
                        export_capabilities,
                        advanced_analytics,
                        hubspot_integration,
                        salesforce_integration
                    `,
                        )
                        .eq("id", subscription.plan_id)
                        .single();

                if (!planDataError) {
                    currentPlan = {
                        plan_id: subscription.plan_id,
                        plan_name: planData.plan_name,
                        pricing_plans: planData,
                    };
                } else {
                    planError = planDataError;
                }
            }

            if (planError) {
                logger.error("Error fetching current plan features", {
                    error: planError,
                    subscriptionId,
                    subscriptionData: subscription,
                });
                // Continue without plan features if there's an error
            } else {
                logger.info("Successfully fetched plan features", {
                    subscriptionId,
                    planId: currentPlan?.plan_id,
                    features: currentPlan?.pricing_plans,
                    hasPlanData: !!currentPlan,
                });
            }

            // Combine subscription credits with plan-level boolean features
            const combinedCredits = {
                ...subscriptionCredits,
                // Add boolean features from the current plan
                ...(currentPlan?.pricing_plans && {
                    chat_support: currentPlan.pricing_plans.chat_support,
                    export_capabilities:
                        currentPlan.pricing_plans.export_capabilities,
                    advanced_analytics:
                        currentPlan.pricing_plans.advanced_analytics,
                    hubspot_integration:
                        currentPlan.pricing_plans.hubspot_integration,
                    salesforce_integration:
                        currentPlan.pricing_plans.salesforce_integration,
                }),
            };

            logger.info(
                "Successfully combined subscription credits with plan features",
                {
                    subscriptionId,
                    hasSubscriptionCredits: !!subscriptionCredits,
                    hasPlanFeatures: !!currentPlan?.pricing_plans,
                    totalFields: Object.keys(combinedCredits).length,
                },
            );

            return {
                credits: combinedCredits,
                subscriptionId,
                planName: currentPlan?.plan_name || null,
                planId: currentPlan?.plan_id || null,
            };
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            logger.error("Unexpected error in subscription credits endpoint", {
                error,
                id,
            });
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);

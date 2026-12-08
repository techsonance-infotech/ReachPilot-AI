import { ApiError } from "@/common/models/api/ApiError";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import logger from "@/server/utils/log";
import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import { z } from "zod";

const switchPlanSchema = z.object({
    subscriptionId: z.string().uuid().min(1, "Subscription ID is required"),
    newPlanId: z.string().uuid().min(1, "New plan ID is required"),
});

const getPlansSchema = z.object({
    currentPlanId: z.string().uuid().optional(),
});

// Get available plans
export const GET = route(
    { auth: "required", searchParams: getPlansSchema },
    async ({ user, searchParams }) => {
        if (!isSuperAdmin(user)) {
            logger.warn("Unauthorized super-admin access attempt", {
                userEmail: user.email,
                userId: user.id,
                endpoint: "getAvailablePlans",
                timestamp: new Date().toISOString(),
            });

            throw new ApiError({
                status: 403,
                message: "Access denied. Super-admin privileges required.",
            });
        }

        const supabaseAdmin = createSupabaseServiceClient();

        try {
            const { data: plans, error } = await supabaseAdmin
                .from("pricing_plans")
                .select("id, plan_name, plan_level, is_enterprise_plan")
                .or(
                    "plan_level.eq.1,plan_level.eq.2,plan_level.eq.3,plan_level.eq.10000",
                )
                .order("plan_level");

            if (error) {
                logger.error("Error fetching available plans", { error });
                throw new ApiError({
                    status: 500,
                    message: "Failed to fetch available plans",
                });
            }

            logger.info("Successfully fetched available plans", {
                userEmail: user.email,
                planCount: plans?.length || 0,
                plans:
                    plans?.map((p) => ({
                        id: p.id,
                        name: p.plan_name,
                        level: p.plan_level,
                    })) || [],
            });

            // Also filter out the current plan if provided
            let plansWithoutCurrentPlan = plans;
            const currentPlanId = (searchParams as { currentPlanId?: string })
                .currentPlanId;
            if (currentPlanId) {
                plansWithoutCurrentPlan = plans.filter(
                    (p) => p.id !== currentPlanId,
                );
            }

            return { plans: plansWithoutCurrentPlan };
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            logger.error("Unexpected error in get available plans endpoint", {
                error,
            });
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);

// Switch subscription plan
export const POST = route(
    { auth: "required", body: switchPlanSchema },
    async ({ user, body }) => {
        if (!isSuperAdmin(user)) {
            logger.warn("Unauthorized super-admin access attempt", {
                userEmail: user.email,
                userId: user.id,
                endpoint: "switchPlan",
                timestamp: new Date().toISOString(),
            });

            throw new ApiError({
                status: 403,
                message: "Access denied. Super-admin privileges required.",
            });
        }

        const { subscriptionId, newPlanId } = body;
        const supabaseAdmin = createSupabaseServiceClient();

        try {
            // First, update the subscription's plan_id
            const { error: updateError } = await supabaseAdmin
                .from("subscriptions")
                .update({
                    plan_id: newPlanId,
                    updated_at: new Date().toISOString(),
                })
                .eq("id", subscriptionId);

            if (updateError) {
                logger.error("Error updating subscription plan", {
                    error: updateError,
                    subscriptionId,
                    newPlanId,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to update subscription plan",
                });
            }

            // Get the new plan's credit allocations
            const { data: newPlan, error: planError } = await supabaseAdmin
                .from("pricing_plans")
                .select("*")
                .eq("id", newPlanId)
                .single();

            if (planError || !newPlan) {
                logger.error("Error fetching new plan details", {
                    error: planError,
                    newPlanId,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to fetch new plan details",
                });
            }

            // Insert new subscription credits based on the plan
            const creditData = {
                subscription_id: subscriptionId,
                email_credits: newPlan.email_credits,
                campaign_credits: newPlan.campaign_credits,
                lead_search_credits: newPlan.lead_search_credits,
                lead_enrichment_credits: newPlan.lead_enrichment_credits,
                video_credits: newPlan.video_credits,
                customer_fit_credits: newPlan.customer_fit_credits,
                email_warmup_credits: newPlan.email_warmup_credits,
                workspace_credits: newPlan.workspace_credits,
                seat_credits: newPlan.seat_credits,
                linkedin_credits: newPlan.linkedin_credits,
                ab_tests: newPlan.ab_tests,
                reachpilot_emails_per_month: newPlan.reachpilot_emails_per_month,
                reachpilot_leads_per_month: newPlan.reachpilot_leads_per_month,
                uploaded_contacts_per_month:
                    newPlan.uploaded_contacts_per_month,
                ai_research_credits: newPlan.ai_research_credits,
                linkedin_campaigns: newPlan.linkedin_campaigns,
                linkedin_seats: newPlan.linkedin_seats,
                linkedin_connects_per_day: newPlan.linkedin_connects_per_day,
                linkedin_messages_per_day: newPlan.linkedin_messages_per_day,
                linkedin_interacts_per_day: newPlan.linkedin_interacts_per_day,
                linkedin_follows_per_day: newPlan.linkedin_follows_per_day,
                linkedin_leadsearch_per_day:
                    newPlan.linkedin_leadsearch_per_day,
                linkedin_lead_credits: newPlan.linkedin_lead_credits,
                dedicated_ip_credits: newPlan.dedicated_ip_credits,
                visitor_reveal_credits: newPlan.visitor_reveal_credits,
                // Boolean features
                advanced_analytics: newPlan.advanced_analytics,
                chat_support: newPlan.chat_support,
                export_capabilities: newPlan.export_capabilities,
                hubspot_integration: newPlan.hubspot_integration,
                salesforce_integration: newPlan.salesforce_integration,
                source: "Plan" as const,
                expires_at: null, // Plan-based credits don't expire
                created_at: new Date().toISOString(),
                updated_at: new Date().toISOString(),
            };

            const { error: insertError } = await supabaseAdmin
                .from("subscription_credits")
                .insert(creditData);

            if (insertError) {
                logger.error("Error inserting new subscription credits", {
                    error: insertError,
                    subscriptionId,
                    newPlanId,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to assign new plan credits",
                });
            }

            logger.info("Successfully switched subscription plan", {
                userEmail: user.email,
                subscriptionId,
                oldPlanId: "unknown", // We could fetch this if needed
                newPlanId,
                planName: newPlan.plan_name,
                timestamp: new Date().toISOString(),
            });

            return {
                success: true,
                message: `Successfully switched to ${newPlan.plan_name}`,
                newPlanName: newPlan.plan_name,
            };
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            logger.error("Unexpected error in switch plan endpoint", {
                error,
                subscriptionId,
                newPlanId,
            });
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);

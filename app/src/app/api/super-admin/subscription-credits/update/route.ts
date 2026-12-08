import { route } from "@/server/utils/routes";
import { isSuperAdmin } from "@/server/utils/super-admin";
import logger from "@/server/utils/log";
import { ApiError } from "@/common/models/api/ApiError";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { Database } from "@reachpilot-ai/db";

const updateSchema = z.object({
    subscriptionId: z.string().min(1, "Subscription ID is required"),
    creditType: z.string().min(1, "Credit type is required"),
    value: z.union([z.number(), z.boolean()]),
});

// SECURITY: This endpoint allows updating subscription credits
// Only super-admins should be able to access this endpoint
export const PUT = route(
    { auth: "required", body: updateSchema },
    async ({ user, body }) => {
        // SECURITY: Strict super-admin authorization check
        if (!isSuperAdmin(user)) {
            logger.warn("Unauthorized super-admin access attempt", {
                userEmail: user.email,
                userId: user.id,
                endpoint: "updateSubscriptionCredits",
                timestamp: new Date().toISOString(),
            });

            throw new ApiError({
                status: 403,
                message: "Access denied. Super-admin privileges required.",
            });
        }

        const { subscriptionId, creditType, value } = body;

        logger.info("Super-admin subscription credits update", {
            userEmail: user.email,
            endpoint: "updateSubscriptionCredits",
            subscriptionId,
            creditType,
            value,
            timestamp: new Date().toISOString(),
        });
        const supabase = createSupabaseServiceClient();

        try {
            // Verify subscription exists
            const { data: subscription, error: subscriptionError } =
                await supabase
                    .from("subscriptions")
                    .select("id")
                    .eq("id", subscriptionId)
                    .single();

            if (subscriptionError || !subscription) {
                throw new ApiError({
                    status: 404,
                    message: "Subscription not found",
                });
            }

            // Create a new credit record with the difference/boolean value
            // Prepare the new credit record
            const newCreditRecord: Database["public"]["Tables"]["subscription_credits"]["Insert"] =
                {
                    subscription_id: subscriptionId,
                    source: "Plan",
                    expires_at: null, // No expiry for Plan credits as requested
                    created_at: new Date().toISOString(),
                    updated_at: new Date().toISOString(),
                };

            // Set all credit fields to 0/false initially
            const allCreditFields = [
                // Numeric fields
                "campaign_credits",
                "email_credits",
                "lead_search_credits",
                "lead_enrichment_credits",
                "video_credits",
                "customer_fit_credits",
                "seat_credits",
                "workspace_credits",
                "email_warmup_credits",
                "linkedin_credits",
                "bundle_credits",
                "one_time_setup_credits",
                "uploaded_contacts_per_month",
                "reachpilot_leads_per_month",
                "reachpilot_emails_per_month",
                "ab_tests",
                "ai_research_credits",
                "dedicated_ip_credits",
                "linkedin_campaigns",
                "linkedin_seats",
                "linkedin_connects_per_day",
                "linkedin_messages_per_day",
                "linkedin_interacts_per_day",
                "linkedin_follows_per_day",
                "linkedin_leadsearch_per_day",
                "linkedin_lead_credits",
                "visitor_reveal_credits",
                // Boolean fields
                "chat_support",
                "export_capabilities",
                "advanced_analytics",
                "hubspot_integration",
                "salesforce_integration",
            ];

            // Initialize all fields to 0 or false
            allCreditFields.forEach((field) => {
                const booleanFields = [
                    "chat_support",
                    "export_capabilities",
                    "advanced_analytics",
                    "hubspot_integration",
                    "salesforce_integration",
                ];
                (
                    newCreditRecord as unknown as Record<
                        string,
                        number | boolean
                    >
                )[field] = booleanFields.includes(field) ? false : 0;
            });

            // Set the specific field that's being updated
            (newCreditRecord as unknown as Record<string, number | boolean>)[
                creditType
            ] = value;

            // Validate value for numeric fields - should be positive difference
            const numericFields = allCreditFields.filter(
                (field) =>
                    ![
                        "chat_support",
                        "export_capabilities",
                        "advanced_analytics",
                        "hubspot_integration",
                        "salesforce_integration",
                    ].includes(field),
            );

            if (
                numericFields.includes(creditType) &&
                typeof value === "number" &&
                value <= 0
            ) {
                throw new ApiError({
                    status: 400,
                    message: `Credit difference must be positive. Received: ${value}`,
                });
            }

            // Insert the new credit record
            const { data: newCredit, error: insertError } = await supabase
                .from("subscription_credits")
                .insert(newCreditRecord)
                .select()
                .single();

            if (insertError) {
                logger.error("Error creating new subscription credit record", {
                    error: insertError,
                    subscriptionId,
                    creditType,
                    value,
                });
                throw new ApiError({
                    status: 500,
                    message: "Failed to create subscription credit record",
                });
            }

            return {
                success: true,
                newCredit,
                message: `Successfully added ${value} ${creditType} credits`,
            };
        } catch (error) {
            if (error instanceof ApiError) {
                throw error;
            }

            logger.error(
                "Unexpected error in subscription credits update endpoint",
                { error, subscriptionId, creditType },
            );
            throw new ApiError({
                status: 500,
                message: "Internal server error",
            });
        }
    },
);

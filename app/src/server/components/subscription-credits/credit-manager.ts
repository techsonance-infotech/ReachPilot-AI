"use server";

import dayjs from "dayjs";
import log from "@/client/utils/log";
import {
    createSupabaseServerClient,
    createSupabaseServiceClient,
} from "@/server/services/supabase";
import { Database } from "@reachpilot-ai/db";
import { CreditType } from "../../../../../db/src/types/knex";
import { getWorkspace } from "../workspaces/database";
import {
    getActiveSubscriptionForWorkspace,
    getSubscriptionCredits,
} from "../subscriptions/database";
import { getSubscriptionUsage } from "../subscriptions/controller";
import {
    getLinkedInAccountByEmail,
    updateLinkedInAccountUsage,
    getLinkedInAccountCreditUsage,
} from "../linkedin-accounts/credit-manager";

interface CreditDeductionParams {
    creditType: CreditType;
    amount: number;
    description?: string;
}

interface WorkspaceCreditDeductionParams {
    workspaceId: string;
    creditType: CreditType;
    amount: number;
    description?: string;
}

export async function deductCredits(params: CreditDeductionParams) {
    // Create Supabase clients with error handling
    let supabaseAdmin;
    let supabase;

    try {
        supabaseAdmin = createSupabaseServiceClient();
        supabase = await createSupabaseServerClient();
    } catch (initError) {
        log.error("Failed to initialize Supabase client", {
            error:
                initError instanceof Error
                    ? initError.message
                    : String(initError),
        });
        return {
            success: false,
            error: "Database connection initialization failed",
        };
    }

    const { creditType, amount, description } = params;

    // Get the authenticated user
    let user;
    try {
        const { data: userData, error: userError } =
            await supabase.auth.getUser();

        if (userError) {
            log.error("Authentication error", { error: userError.message });
            return {
                success: false,
                error: "Authentication error: " + userError.message,
            };
        }

        user = userData.user;
    } catch (authError) {
        log.error("Authentication service error", {
            error:
                authError instanceof Error
                    ? authError.message
                    : String(authError),
        });
        return {
            success: false,
            error: "Authentication service error",
        };
    }

    if (!user) {
        return {
            success: false,
            error: "User not found",
        };
    }

    const workspace = await getWorkspace(
        user.app_metadata.current_workspace_id,
    );

    if (!workspace) {
        return {
            success: false,
            error: "Workspace not found",
        };
    }

    const subscription = await getActiveSubscriptionForWorkspace(workspace);

    if (!subscription) {
        return {
            success: false,
            error: "Subscription not found",
        };
    }

    try {
        const subscriptionCredits = await getSubscriptionCredits(subscription);

        if (!subscriptionCredits) {
            return {
                success: false,
                error: "No active subscription credits found",
            };
        }
        const subscriptionUsage = await getSubscriptionUsage(subscription);

        // Check if there are enough credits of the specific type
        const availableCredits =
            Number(
                subscriptionCredits[
                    creditType as keyof typeof subscriptionCredits
                ],
            ) || 0;
        const canUseBundleCredits = [
            CreditType.LeadSearchCredits,
            CreditType.VideoCredits,
            CreditType.LeadEnrichmentCredits,
            CreditType.AiResearchCredits,
            CreditType.CustomerFitCredits,
            CreditType.LinkedinCampaigns,
            CreditType.LinkedinSeats,
        ].includes(creditType);

        let shouldUseBundleCredits = false;
        // Handle case where creditType is passed directly as a string or an enum
        const rawCreditType =
            typeof creditType === "string"
                ? (creditType as string)
                : String(creditType);

        // Normalize to lowercase for consistent comparison
        const normalizedCreditType = rawCreditType
            .toLowerCase()
            .replace(/[_-]/g, "_");

        // Keep one essential log for credit type processing
        log.debug("Processing credit type", {
            creditType: String(creditType),
            normalizedType: normalizedCreditType,
        });

        // For known credit types, use safe direct property access
        let currentUsage = 0;
        let usageField = "";

        // Map normalized credit type to the actual field name in the database
        if (normalizedCreditType.includes("bundle")) {
            usageField = "bundle_credits";
        } else if (normalizedCreditType.includes("video")) {
            usageField = "video_credits";
        } else if (normalizedCreditType.includes("email_warmup")) {
            usageField = "email_warmup_credits";
        } else if (normalizedCreditType.includes("lead_enrichment")) {
            usageField = "lead_enrichment_credits";
        } else if (normalizedCreditType.includes("customer_fit")) {
            usageField = "customer_fit_credits";
        } else if (normalizedCreditType.includes("lead_search")) {
            usageField = "lead_search_credits";
        } else if (normalizedCreditType.includes("one_time_setup")) {
            usageField = "one_time_setup_credits";
        } else if (normalizedCreditType.includes("ai_research")) {
            usageField = "ai_research_credits";
        } else if (normalizedCreditType.includes("linkedin_campaigns")) {
            usageField = "linkedin_campaigns";
        } else if (normalizedCreditType.includes("linkedin_seats")) {
            usageField = "linkedin_seats";
        } else if (
            normalizedCreditType.includes("linkedin_leadsearch_per_day")
        ) {
            usageField = "linkedin_leadsearch_per_day";
        } else {
            // Default to assuming it's already the database field name
            usageField = normalizedCreditType;
        }

        // Get current usage if the field exists in subscriptionUsage
        if (usageField in subscriptionUsage) {
            const fieldValue = (subscriptionUsage as Record<string, unknown>)[
                usageField
            ];
            currentUsage =
                typeof fieldValue === "number"
                    ? fieldValue
                    : Number(fieldValue) || 0;
        } else {
            log.warn("Could not find usage field in subscription usage", {
                usageField,
                availableFields: Object.keys(subscriptionUsage),
            });
        }

        const totalRequiredCredits = currentUsage + amount;

        if (availableCredits < totalRequiredCredits && canUseBundleCredits) {
            // Check bundle credits if specific type is insufficient
            const bundleCredits =
                Number(subscriptionCredits.bundle_credits) || 0;
            const bundleUsage = subscriptionUsage.bundle_credits || 0;
            const totalRequiredBundleCredits = bundleUsage + amount;

            if (bundleCredits < totalRequiredBundleCredits) {
                return {
                    success: false,
                    error: `Insufficient credits for ${creditType}`,
                };
            }
            shouldUseBundleCredits = true;
        }

        // Record the credit usage transaction
        // Convert the enum to a string to ensure compatibility with database
        // Use a type-safe approach with a proper Database Insert type

        // Explicitly handle the credit type conversion to avoid any type
        let typedCreditType: Database["public"]["Enums"]["credit_type"];

        if (shouldUseBundleCredits) {
            typedCreditType = "bundle_credits";
            log.debug("Using bundle credits instead of specific type", {
                originalType: String(creditType),
            });
        } else {
            // Map the enum string to a valid credit_type
            switch (usageField) {
                case "bundle_credits":
                    typedCreditType = "bundle_credits";
                    break;
                case "ai_research_credits":
                    typedCreditType = "ai_research_credits";
                    break;
                case "video_credits":
                    typedCreditType = "video_credits";
                    break;
                case "email_warmup_credits":
                    typedCreditType = "email_warmup_credits";
                    break;
                case "lead_enrichment_credits":
                    typedCreditType = "lead_enrichment_credits";
                    break;
                case "customer_fit_credits":
                    typedCreditType = "customer_fit_credits";
                    break;
                case "lead_search_credits":
                    typedCreditType = "lead_search_credits";
                    break;
                case "one_time_setup_credits":
                    typedCreditType = "one_time_setup_credits";
                    break;
                case "linkedin_campaigns":
                    typedCreditType = "linkedin_campaigns";
                    break;
                case "linkedin_seats":
                    typedCreditType = "linkedin_seats";
                    break;
                case "linkedin_connects_per_day":
                    typedCreditType = "linkedin_connects_per_day";
                    break;
                case "linkedin_messages_per_day":
                    typedCreditType = "linkedin_messages_per_day";
                    break;
                case "linkedin_interacts_per_day":
                    typedCreditType = "linkedin_interacts_per_day";
                    break;
                case "linkedin_follows_per_day":
                    typedCreditType = "linkedin_follows_per_day";
                    break;
                case "linkedin_leadsearch_per_day":
                    typedCreditType = "linkedin_leadsearch_per_day";
                    break;
                case "linkedin_lead_credits":
                    typedCreditType = "linkedin_lead_credits";
                    break;
                default:
                    // Log the unrecognized credit type
                    log.warn(
                        `Unrecognized credit type: ${usageField}, defaulting to ai_research_credits`,
                    );
                    typedCreditType = "ai_research_credits";
            }
        }

        // Add debug logging to track what's being processed
        log.debug("Processing credit deduction", {
            creditType,
            mappedType: typedCreditType,
            amount,
            description,
        });

        // Define the insert values with proper typing
        // The database schema requires subscription_id but TypeScript definitions need to be updated
        const creditUsageTransaction = {
            subscription_id: subscription.id,
            credit_type: typedCreditType,
            amount,
            description,
            created_at: dayjs().toISOString(),
        } as unknown as Database["public"]["Tables"]["credit_usage_transactions"]["Insert"]; // Type cast to satisfy TypeScript

        try {
            // Log about the transaction attempt at debug level
            log.debug("Processing credit transaction", {
                creditType: typedCreditType,
                amount,
            });

            // Add retry logic for database operations
            let retryCount = 0;
            const maxRetries = 3;
            let transactionError = null;

            while (retryCount < maxRetries) {
                try {
                    const { error } = await supabaseAdmin
                        .from("credit_usage_transactions")
                        .insert(creditUsageTransaction);

                    if (!error) {
                        // Success - break out of retry loop
                        log.info("Credit transaction recorded", {
                            creditType: typedCreditType,
                            amount,
                        });
                        transactionError = null;
                        break;
                    } else {
                        // Store the error for next iteration or final error handling
                        transactionError = error;
                        log.warn(
                            `Credit transaction failed (retry ${retryCount + 1}/${maxRetries})`,
                            {
                                error,
                                creditType: typedCreditType,
                            },
                        );
                    }
                } catch (fetchError) {
                    // Network error - retry
                    transactionError = fetchError;
                    log.warn(
                        `Network error during credit transaction (retry ${retryCount + 1}/${maxRetries})`,
                        {
                            error:
                                fetchError instanceof Error
                                    ? fetchError.message
                                    : String(fetchError),
                        },
                    );
                }

                // Exponential backoff before retry
                const backoffMs = Math.min(100 * Math.pow(2, retryCount), 2000);
                await new Promise((resolve) => setTimeout(resolve, backoffMs));
                retryCount++;
            }

            if (transactionError) {
                log.error(
                    "Failed to record credit usage transaction after retries",
                    {
                        error: transactionError,
                        subscriptionId: subscription.id,
                        creditType,
                        amount,
                    },
                );

                return {
                    success: false,
                    error: "Error recording credit usage transaction after multiple retries",
                };
            }

            return { success: true };
        } catch (fetchError) {
            log.error(
                "Network error while recording credit usage transaction",
                {
                    error: fetchError,
                    creditType: typedCreditType,
                    userId: user.id,
                    subscriptionId: subscription.id,
                },
            );

            // Don't fail the entire flow for a logging error
            // Return success but with a warning
            return {
                success: true,
                warning:
                    "Failed to record transaction but credits will still be deducted",
            };
        }
    } catch (error) {
        log.error("Error deducting credits", {
            error,
            subscriptionId: subscription.id,
            creditType,
            amount,
        });
        throw error;
    }
}

export async function deductCreditsForWorkspace(
    params: WorkspaceCreditDeductionParams,
) {
    // Create Supabase admin client for database access (no user session required)
    let supabaseAdmin;

    try {
        supabaseAdmin = createSupabaseServiceClient();
    } catch (initError) {
        log.error("Failed to initialize Supabase admin client", {
            error:
                initError instanceof Error
                    ? initError.message
                    : String(initError),
        });
        return {
            success: false,
            error: "Database connection initialization failed",
        };
    }

    const { workspaceId, creditType, amount, description } = params;

    try {
        const workspace = await getWorkspace(workspaceId);

        if (!workspace) {
            return {
                success: false,
                error: "Workspace not found",
            };
        }

        const subscription = await getActiveSubscriptionForWorkspace(workspace);

        if (!subscription) {
            return {
                success: false,
                error: "Subscription not found",
            };
        }

        const subscriptionCredits = await getSubscriptionCredits(subscription);

        if (!subscriptionCredits) {
            return {
                success: false,
                error: "No active subscription credits found",
            };
        }

        // Check if there are enough credits of the specific type
        const availableCredits =
            Number(
                subscriptionCredits[
                    creditType as keyof typeof subscriptionCredits
                ],
            ) || 0;
        const canUseBundleCredits = [
            CreditType.LeadSearchCredits,
            CreditType.VideoCredits,
            CreditType.LeadEnrichmentCredits,
            CreditType.AiResearchCredits,
            CreditType.CustomerFitCredits,
            CreditType.LinkedinCampaigns,
            CreditType.LinkedinSeats,
        ].includes(creditType);

        let shouldUseBundleCredits = false;
        // Handle case where creditType is passed directly as a string or an enum
        const rawCreditType =
            typeof creditType === "string"
                ? (creditType as string)
                : String(creditType);

        // Normalize to lowercase for consistent comparison
        const normalizedCreditType = rawCreditType
            .toLowerCase()
            .replace(/[_-]/g, "_");

        const typedCreditType =
            normalizedCreditType as keyof typeof subscriptionCredits;

        const totalAvailable =
            availableCredits + (subscriptionCredits.bundle_credits || 0);

        if (availableCredits < amount) {
            if (canUseBundleCredits && totalAvailable >= amount) {
                shouldUseBundleCredits = true;
            } else {
                return {
                    success: false,
                    error: `Insufficient credits. Available: ${availableCredits}, Required: ${amount}`,
                };
            }
        }

        // Deduct credits
        const updateData: Record<string, number> = {};

        if (shouldUseBundleCredits) {
            const remainingFromSpecific = Math.max(0, availableCredits);
            const neededFromBundle = amount - remainingFromSpecific;

            if (remainingFromSpecific > 0) {
                updateData[typedCreditType] = Math.max(
                    0,
                    availableCredits - remainingFromSpecific,
                );
            }
            updateData.bundle_credits = Math.max(
                0,
                (subscriptionCredits.bundle_credits || 0) - neededFromBundle,
            );
        } else {
            updateData[typedCreditType] = Math.max(
                0,
                availableCredits - amount,
            );
        }

        const { error: updateError } = await supabaseAdmin
            .from("subscription_credits")
            .update(updateData)
            .eq("subscription_id", subscription.id);

        if (updateError) {
            log.error("Failed to update subscription credits", {
                error: updateError,
                subscriptionId: subscription.id,
                creditType,
                amount,
            });
            return {
                success: false,
                error: "Failed to deduct credits",
            };
        }

        // Record transaction
        try {
            const { error: transactionError } = await supabaseAdmin
                .from("credit_usage_transactions")
                .insert([
                    {
                        workspace_id: workspaceId,
                        subscription_id: subscription.id,
                        credit_type: creditType,
                        amount: -amount,
                        description:
                            description || `Deducted ${amount} ${creditType}`,
                        created_at: dayjs().toISOString(),
                    },
                ]);

            if (transactionError) {
                log.error("Failed to record credit transaction", {
                    error: transactionError,
                    subscriptionId: subscription.id,
                    creditType,
                    amount,
                });
            }
        } catch (transactionError) {
            log.error("Error recording credit transaction", {
                error: transactionError,
                subscriptionId: subscription.id,
                creditType,
                amount,
            });

            // Don't fail the entire flow for a logging error
            // Return success but with a warning
            return {
                success: true,
                warning:
                    "Failed to record transaction but credits were deducted successfully",
            };
        }

        return {
            success: true,
        };
    } catch (error) {
        log.error("Error deducting credits for workspace", {
            error,
            workspaceId,
            creditType,
            amount,
        });
        return {
            success: false,
            error: "Failed to deduct credits",
        };
    }
}

interface CreditDeductionByLinkedinParams {
    campaignId: string;
    clientId: string;
    creditType: CreditType;
    amount: number;
    description?: string;
    liEmail?: string;
}

export async function deductCreditByLinkedin(
    params: CreditDeductionByLinkedinParams,
) {
    // Create Supabase admin client for database access
    let supabaseAdmin;

    try {
        supabaseAdmin = createSupabaseServiceClient();
    } catch (initError) {
        log.error("Failed to initialize Supabase admin client", {
            error:
                initError instanceof Error
                    ? initError.message
                    : String(initError),
        });
        return {
            success: false,
            error: "Database connection initialization failed",
        };
    }

    const { campaignId, clientId, creditType, amount, description, liEmail } =
        params;

    try {
        // Get campaign to find workspace
        const { data: campaign, error: campaignError } = await supabaseAdmin
            .from("campaigns")
            .select("workspace_id")
            .eq("id", campaignId)
            .single();

        if (campaignError || !campaign) {
            log.error("Campaign not found", {
                campaignId,
                error: campaignError,
            });
            return {
                success: false,
                error: "Campaign not found",
            };
        }

        const workspace = await getWorkspace(campaign.workspace_id);

        if (!workspace) {
            return {
                success: false,
                error: "Workspace not found",
            };
        }

        const subscription = await getActiveSubscriptionForWorkspace(workspace);

        if (!subscription) {
            return {
                success: false,
                error: "Subscription not found",
            };
        }

        const subscriptionCredits = await getSubscriptionCredits(subscription);

        if (!subscriptionCredits) {
            return {
                success: false,
                error: "No active subscription credits found",
            };
        }

        const subscriptionUsage = await getSubscriptionUsage(subscription);

        // Check if there are enough credits of the specific type
        const availableCredits =
            Number(
                subscriptionCredits[
                    creditType as keyof typeof subscriptionCredits
                ],
            ) || 0;
        const canUseBundleCredits = [
            CreditType.LeadSearchCredits,
            CreditType.VideoCredits,
            CreditType.LeadEnrichmentCredits,
            CreditType.AiResearchCredits,
            CreditType.CustomerFitCredits,
            CreditType.LinkedinCampaigns,
            CreditType.LinkedinSeats,
        ].includes(creditType);

        let shouldUseBundleCredits = false;
        // Handle case where creditType is passed directly as a string or an enum
        const rawCreditType =
            typeof creditType === "string"
                ? (creditType as string)
                : String(creditType);

        // Normalize to lowercase for consistent comparison
        const normalizedCreditType = rawCreditType
            .toLowerCase()
            .replace(/[_-]/g, "_");

        // Keep one essential log for credit type processing
        log.debug("Processing credit type", {
            creditType: String(creditType),
            normalizedType: normalizedCreditType,
            campaignId,
        });

        // For known credit types, use safe direct property access
        let currentUsage = 0;
        let usageField = "";

        // Map normalized credit type to the actual field name in the database
        if (normalizedCreditType.includes("bundle")) {
            usageField = "bundle_credits";
        } else if (normalizedCreditType.includes("video")) {
            usageField = "video_credits";
        } else if (normalizedCreditType.includes("email_warmup")) {
            usageField = "email_warmup_credits";
        } else if (normalizedCreditType.includes("lead_enrichment")) {
            usageField = "lead_enrichment_credits";
        } else if (normalizedCreditType.includes("customer_fit")) {
            usageField = "customer_fit_credits";
        } else if (normalizedCreditType.includes("lead_search")) {
            usageField = "lead_search_credits";
        } else if (normalizedCreditType.includes("one_time_setup")) {
            usageField = "one_time_setup_credits";
        } else if (normalizedCreditType.includes("ai_research")) {
            usageField = "ai_research_credits";
        } else if (normalizedCreditType.includes("linkedin_campaigns")) {
            usageField = "linkedin_campaigns";
        } else if (normalizedCreditType.includes("linkedin_seats")) {
            usageField = "linkedin_seats";
        } else if (
            normalizedCreditType.includes("linkedin_leadsearch_per_day")
        ) {
            usageField = "linkedin_leadsearch_per_day";
        } else if (normalizedCreditType.includes("linkedin_lead_credits")) {
            usageField = "linkedin_lead_credits";
        } else if (normalizedCreditType.includes("visitor_reveal")) {
            usageField = "visitor_reveal_credits";
        } else {
            // Default to assuming it's already the database field name
            usageField = normalizedCreditType;
        }

        // Get current usage if the field exists in subscriptionUsage
        if (usageField in subscriptionUsage) {
            const fieldValue = (subscriptionUsage as Record<string, unknown>)[
                usageField
            ];
            currentUsage =
                typeof fieldValue === "number"
                    ? fieldValue
                    : Number(fieldValue) || 0;
        } else {
            log.warn("Could not find usage field in subscription usage", {
                usageField,
                availableFields: Object.keys(subscriptionUsage),
            });
        }

        const totalRequiredCredits = currentUsage + amount;

        if (availableCredits < totalRequiredCredits && canUseBundleCredits) {
            // Check bundle credits if specific type is insufficient
            const bundleCredits =
                Number(subscriptionCredits.bundle_credits) || 0;
            const bundleUsage = subscriptionUsage.bundle_credits || 0;
            const totalRequiredBundleCredits = bundleUsage + amount;

            if (bundleCredits < totalRequiredBundleCredits) {
                return {
                    success: false,
                    error: `Insufficient credits for ${creditType}`,
                };
            }
            shouldUseBundleCredits = true;
        }

        // Record the credit usage transaction
        // Convert the enum to a string to ensure compatibility with database
        // Use a type-safe approach with a proper Database Insert type

        // Explicitly handle the credit type conversion to avoid any type
        let typedCreditType: Database["public"]["Enums"]["credit_type"];

        if (shouldUseBundleCredits) {
            typedCreditType = "bundle_credits";
            log.debug("Using bundle credits instead of specific type", {
                originalType: String(creditType),
                campaignId,
            });
        } else {
            // Map the enum string to a valid credit_type
            switch (usageField) {
                case "bundle_credits":
                    typedCreditType = "bundle_credits";
                    break;
                case "ai_research_credits":
                    typedCreditType = "ai_research_credits";
                    break;
                case "video_credits":
                    typedCreditType = "video_credits";
                    break;
                case "email_warmup_credits":
                    typedCreditType = "email_warmup_credits";
                    break;
                case "lead_enrichment_credits":
                    typedCreditType = "lead_enrichment_credits";
                    break;
                case "customer_fit_credits":
                    typedCreditType = "customer_fit_credits";
                    break;
                case "lead_search_credits":
                    typedCreditType = "lead_search_credits";
                    break;
                case "one_time_setup_credits":
                    typedCreditType = "one_time_setup_credits";
                    break;
                case "linkedin_campaigns":
                    typedCreditType = "linkedin_campaigns";
                    break;
                case "linkedin_seats":
                    typedCreditType = "linkedin_seats";
                    break;
                case "linkedin_connects_per_day":
                    typedCreditType = "linkedin_connects_per_day";
                    break;
                case "linkedin_messages_per_day":
                    typedCreditType = "linkedin_messages_per_day";
                    break;
                case "linkedin_interacts_per_day":
                    typedCreditType = "linkedin_interacts_per_day";
                    break;
                case "linkedin_follows_per_day":
                    typedCreditType = "linkedin_follows_per_day";
                    break;
                case "linkedin_leadsearch_per_day":
                    typedCreditType = "linkedin_leadsearch_per_day";
                    break;
                case "linkedin_lead_credits":
                    typedCreditType = "linkedin_lead_credits";
                    break;
                default:
                    // Log the unrecognized credit type
                    log.warn(
                        `Unrecognized credit type: ${usageField}, defaulting to ai_research_credits`,
                    );
                    typedCreditType = "ai_research_credits";
            }
        }

        // Insert the credit usage transaction
        const { error: transactionError } = await supabaseAdmin
            .from("credit_usage_transactions")
            .insert({
                subscription_id: subscription.id,
                credit_type: typedCreditType,
                amount: amount,
                description:
                    description ||
                    `LinkedIn ${creditType} deduction for campaign ${campaignId} (Client: ${clientId})`,
            });

        if (transactionError) {
            log.error("Failed to record credit usage transaction", {
                error: transactionError,
                subscriptionId: subscription.id,
                creditType,
                amount,
                campaignId,
            });

            return {
                success: false,
                error: "Error recording credit usage transaction",
            };
        }

        // Update LinkedIn account usage for specific credit types
        const linkedinAccountCreditTypes = [
            CreditType.LinkedinConnectsPerDay,
            CreditType.LinkedinMessagesPerDay,
            CreditType.LinkedinInteractsPerDay,
            CreditType.LinkedinFollowsPerDay,
            CreditType.LinkedinLeadsearchPerDay,
        ];

        if (linkedinAccountCreditTypes.includes(creditType)) {
            try {
                if (liEmail) {
                    // Find LinkedIn account by email
                    const linkedinAccountId = await getLinkedInAccountByEmail(
                        liEmail,
                        workspace.id,
                    );

                    if (linkedinAccountId) {
                        // Get current usage and add the new amount
                        const currentAccountUsage =
                            await getLinkedInAccountCreditUsage(
                                linkedinAccountId,
                            );
                        if (currentAccountUsage) {
                            let currentAmount = 0;
                            switch (creditType) {
                                case CreditType.LinkedinConnectsPerDay:
                                    currentAmount =
                                        currentAccountUsage.linkedin_connect_used;
                                    break;
                                case CreditType.LinkedinMessagesPerDay:
                                    currentAmount =
                                        currentAccountUsage.linkedin_message_used;
                                    break;
                                case CreditType.LinkedinInteractsPerDay:
                                    currentAmount =
                                        currentAccountUsage.linkedin_interact_used;
                                    break;
                                case CreditType.LinkedinFollowsPerDay:
                                    currentAmount =
                                        currentAccountUsage.linkedin_follow_used;
                                    break;
                                case CreditType.LinkedinLeadsearchPerDay:
                                    currentAmount =
                                        currentAccountUsage.linkedin_leadsearch_used;
                                    break;
                            }

                            // Update the account usage with the new total
                            const updateSuccess =
                                await updateLinkedInAccountUsage({
                                    linkedinAccountId,
                                    creditType,
                                    amount: currentAmount + amount,
                                });

                            if (!updateSuccess) {
                                log.error(
                                    "Failed to update LinkedIn account usage",
                                    {
                                        linkedinAccountId,
                                        creditType,
                                        amount,
                                        liEmail,
                                    },
                                );
                            } else {
                                log.info(
                                    "LinkedIn account usage updated successfully",
                                    {
                                        linkedinAccountId,
                                        creditType,
                                        amount,
                                        liEmail,
                                    },
                                );
                            }
                        }
                    } else {
                        log.warn("LinkedIn account not found for email", {
                            liEmail,
                            workspaceId: workspace.id,
                            campaignId,
                        });
                    }
                } else {
                    log.warn(
                        "LinkedIn account usage update skipped - liEmail not provided",
                        {
                            creditType,
                            amount,
                            campaignId,
                        },
                    );
                }
            } catch (linkedinError) {
                log.error("Error updating LinkedIn account usage", {
                    error: linkedinError,
                    creditType,
                    amount,
                    liEmail,
                });
                // Don't fail the entire operation if LinkedIn account update fails
            }
        }

        return { success: true };
    } catch (error) {
        log.error("Error deducting credits by campaign", {
            error,
            creditType,
            amount,
            campaignId,
        });
        throw error;
    }
}

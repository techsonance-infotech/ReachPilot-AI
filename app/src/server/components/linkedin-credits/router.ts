import { route } from "@/server/utils/routes";
import { getWorkspace } from "@/server/components/workspaces/database";
import { getActiveSubscriptionForWorkspace } from "@/server/components/subscriptions/database";
import { getSubscriptionCredits } from "@/server/components/subscriptions/database";
import { getSubscriptionUsage } from "@/server/components/subscriptions/controller";
import { deductCreditByLinkedin } from "@/server/components/subscription-credits/credit-manager";
import { CreditType } from "@reachpilot-ai/db/src/types/knex";
import { z } from "zod";
import { getLinkedInAccountsUsageForWorkspace } from "@/server/components/linkedin-accounts/credit-manager";

// Validation schema for usage request
const usageBody = z.object({
    clientId: z.string(),
    workspaceId: z.string(),
    liEmail: z.string().optional(),
    // Add any other necessary parameters
});

// Validation schema for deduct credits
const deductCreditsBody = z.object({
    campaignId: z.string(),
    clientId: z.string(),
    workspaceId: z.string(),
    liEmail: z.string().optional(),
    creditType: z.enum([
        "linkedin_campaigns",
        "linkedin_seats",
        "linkedin_connects_per_day",
        "linkedin_messages_per_day",
        "linkedin_interacts_per_day",
        "linkedin_follows_per_day",
        "linkedin_leadsearch_per_day",
        "linkedin_lead_credits",
    ]),
    amount: z.number().positive(),
    description: z.string().optional(),
});

export const linkedinCredits = {
    usage: {
        POST: route<typeof usageBody>(
            {
                body: usageBody,
                apiKey: true,
            },
            async ({ body }) => {
                const { workspaceId, clientId, liEmail } = body;

                // Get workspace by ID
                const workspace = await getWorkspace(workspaceId);
                if (!workspace) {
                    throw new Error("Workspace not found");
                }

                // Get active subscription
                const subscription =
                    await getActiveSubscriptionForWorkspace(workspace);
                if (!subscription) {
                    throw new Error("No active subscription found");
                }

                // Get subscription credits and usage
                const subscriptionCredits =
                    await getSubscriptionCredits(subscription);
                const subscriptionUsage =
                    await getSubscriptionUsage(subscription);

                // Get LinkedIn account usage for workspace-based tracking
                const linkedinAccountUsage =
                    await getLinkedInAccountsUsageForWorkspace(workspaceId);

                // Extract LinkedIn-specific credits
                const linkedinCredits = {
                    campaigns: {
                        allocated: subscriptionCredits.linkedin_campaigns || 0,
                        used: subscriptionUsage.linkedin_campaigns || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_campaigns || 0) -
                                (subscriptionUsage.linkedin_campaigns || 0),
                        ),
                    },
                    seats: {
                        allocated: subscriptionCredits.linkedin_seats || 0,
                        used: subscriptionUsage.linkedin_seats || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_seats || 0) -
                                (subscriptionUsage.linkedin_seats || 0),
                        ),
                    },
                    connects_per_day: {
                        allocated:
                            subscriptionCredits.linkedin_connects_per_day || 0,
                        used: linkedinAccountUsage.linkedin_connect_used || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_connects_per_day ||
                                0) -
                                (linkedinAccountUsage.linkedin_connect_used ||
                                    0),
                        ),
                    },
                    messages_per_day: {
                        allocated:
                            subscriptionCredits.linkedin_messages_per_day || 0,
                        used: linkedinAccountUsage.linkedin_message_used || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_messages_per_day ||
                                0) -
                                (linkedinAccountUsage.linkedin_message_used ||
                                    0),
                        ),
                    },
                    interacts_per_day: {
                        allocated:
                            subscriptionCredits.linkedin_interacts_per_day || 0,
                        used: linkedinAccountUsage.linkedin_interact_used || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_interacts_per_day ||
                                0) -
                                (linkedinAccountUsage.linkedin_interact_used ||
                                    0),
                        ),
                    },
                    follows_per_day: {
                        allocated:
                            subscriptionCredits.linkedin_follows_per_day || 0,
                        used: linkedinAccountUsage.linkedin_follow_used || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_follows_per_day ||
                                0) -
                                (linkedinAccountUsage.linkedin_follow_used ||
                                    0),
                        ),
                    },
                    leadsearch_per_day: {
                        allocated:
                            subscriptionCredits.linkedin_leadsearch_per_day ||
                            0,
                        used:
                            linkedinAccountUsage.linkedin_leadsearch_used || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_leadsearch_per_day ||
                                0) -
                                (linkedinAccountUsage.linkedin_leadsearch_used ||
                                    0),
                        ),
                    },
                    lead_credits: {
                        allocated:
                            subscriptionCredits.linkedin_lead_credits || 0,
                        used: subscriptionUsage.linkedin_lead_credits || 0,
                        remaining: Math.max(
                            0,
                            (subscriptionCredits.linkedin_lead_credits || 0) -
                                (subscriptionUsage.linkedin_lead_credits || 0),
                        ),
                    },
                };

                return {
                    clientId,
                    workspace_id: workspace.id,
                    subscription_id: subscription.id,
                    liEmail,
                    linkedin_credits: linkedinCredits,
                    subscription_status: subscription.status,
                    renewal_date: subscription.end_date,
                };
            },
        ),
    },
    deduct: {
        POST: route<typeof deductCreditsBody>(
            {
                body: deductCreditsBody,
                apiKey: true,
            },
            async ({ body }) => {
                const {
                    creditType,
                    amount,
                    description,
                    workspaceId,
                    campaignId,
                    clientId,
                    liEmail,
                } = body;

                // Get workspace by ID
                const workspace = await getWorkspace(workspaceId);
                if (!workspace) {
                    throw new Error("Workspace not found");
                }

                // Get active subscription
                const subscription =
                    await getActiveSubscriptionForWorkspace(workspace);
                if (!subscription) {
                    throw new Error("No active subscription found");
                }

                // Map the credit type string to CreditType enum
                let creditTypeEnum: CreditType;
                switch (creditType) {
                    case "linkedin_campaigns":
                        creditTypeEnum = CreditType.LinkedinCampaigns;
                        break;
                    case "linkedin_seats":
                        creditTypeEnum = CreditType.LinkedinSeats;
                        break;
                    case "linkedin_connects_per_day":
                        creditTypeEnum = CreditType.LinkedinConnectsPerDay;
                        break;
                    case "linkedin_messages_per_day":
                        creditTypeEnum = CreditType.LinkedinMessagesPerDay;
                        break;
                    case "linkedin_interacts_per_day":
                        creditTypeEnum = CreditType.LinkedinInteractsPerDay;
                        break;
                    case "linkedin_follows_per_day":
                        creditTypeEnum = CreditType.LinkedinFollowsPerDay;
                        break;
                    case "linkedin_leadsearch_per_day":
                        creditTypeEnum = CreditType.LinkedinLeadsearchPerDay;
                        break;
                    default:
                        throw new Error("Invalid credit type");
                }

                // Deduct credits
                const result = await deductCreditByLinkedin({
                    campaignId,
                    clientId,
                    creditType: creditTypeEnum,
                    amount,
                    description:
                        description || `LinkedIn ${creditType} deduction`,
                    liEmail,
                });

                if (!result.success) {
                    throw new Error(result.error || "Failed to deduct credits");
                }

                return {
                    campaignId,
                    workspace_id: workspace.id,
                    subscription_id: subscription.id,
                    liEmail,
                    credit_type: creditType,
                    amount_deducted: amount,
                    description:
                        description || `LinkedIn ${creditType} deduction`,
                };
            },
        ),
    },
};

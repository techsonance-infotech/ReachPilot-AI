import { ApiError } from "@/common/models/api/ApiError";
import dayjs from "@/common/utils/dayjs";
import {
    getCampaignApolloUsageForWorkspaces,
    getCampaignPerplexityUsageForWorkspaces,
} from "@/server/components/third-party-service-usages/database";
import {
    getAllCampaigns,
    getAllCampaignsFromTransactions,
} from "@/server/components/campaigns/database";
import { getPricingPlan } from "@/server/components/plans/database";
import { getSubscriptionCredits } from "@/server/components/subscription-usage/controller";
import {
    getAllInvitationsBySubscriptionId,
    getAllUsedLeadEnrichmentCreditsFromTransactions,
    getAllUsedLeadSearchCreditsFromTransactions,
    getAllUsedWorkspacesFromTransactions,
    getAllUsersInWorkspace,
    getAllUsersInWorkspaceFromTransactions,
    getAllWorkspacesBySubscription,
} from "@/server/components/workspaces/database";
import config from "@/server/config";
import pg from "@/server/services/db";
import log from "@/server/utils/log";
import {
    emailPromptsType,
    emailStatus,
    SubscriptionRow,
    videoJobStatus,
} from "@reachpilot-ai/db";
import { checkBundleBalance } from "../subscriptions/controller";
import { getAllLinkedinAccounts } from "@/server/components/linkedin/database";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";

export async function getCampaignsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const campaigns = await Promise.all(
        workspaces.map((workspace) =>
            getAllCampaigns(workspace.id, {
                excludeDrafts: false,
                lightweight: true,
            }),
        ),
    );
    // non linkedin campaigns only
    const nonLinkedInCampaigns = campaigns
        .flat()
        .filter((campaign) => !isLinkedInCampaignType(campaign.type));
    return nonLinkedInCampaigns.length;
}
export async function getWorkspacesUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    return workspaces.length;
}

export async function getCampaignsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalCampaigns = await getAllCampaignsFromTransactions(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalCampaigns;
}

export async function getUsedWorkspacesFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalWorkspaces = await getAllUsedWorkspacesFromTransactions(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalWorkspaces;
}

export async function assertCanCreateCampaign(subscription: SubscriptionRow) {
    // Check if subscription is paused first
    if (subscription.status === "paused") {
        throw new ApiError({
            status: 403,
            message:
                "Your subscription is currently paused. Please upgrade to a paid plan to create campaigns.",
        });
    }

    // Check if subscription is cancelled
    if (subscription.status === "cancelled") {
        throw new ApiError({
            status: 403,
            message:
                "Your subscription has been cancelled. Please subscribe to a new plan to create campaigns.",
        });
    }

    const totalCampaigns = await getCampaignsUsedInSubscription(subscription);
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const hasCampaignCreditsLeft =
        subscriptionCredits.campaign_credits - totalCampaigns > 0;

    if (!hasCampaignCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalCampaigns < 0) {
            throw new ApiError({
                status: 403,
                message: "Campaign limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function assertCanCreateLinkedInCampaign(
    subscription: SubscriptionRow,
) {
    // Check if subscription is paused first
    if (subscription.status === "paused") {
        throw new ApiError({
            status: 403,
            message:
                "Your subscription is currently paused. Please upgrade to a paid plan to create LinkedIn campaigns.",
        });
    }

    // Check if subscription is cancelled
    if (subscription.status === "cancelled") {
        throw new ApiError({
            status: 403,
            message:
                "Your subscription has been cancelled. Please subscribe to a new plan to create LinkedIn campaigns.",
        });
    }

    const totalLinkedInCampaigns =
        await getLinkedInCampaignsUsedInSubscription(subscription);
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const hasLinkedInCampaignCreditsLeft =
        subscriptionCredits.linkedin_campaigns - totalLinkedInCampaigns > 0;

    if (!hasLinkedInCampaignCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalLinkedInCampaigns < 0) {
            throw new ApiError({
                status: 403,
                message:
                    "LinkedIn campaign limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function assertCanCreateLinkedInSeat(
    subscription: SubscriptionRow,
) {
    const totalLinkedInSeats =
        await getLinkedInSeatsUsedFromTransactions(subscription);
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const hasLinkedInSeatCreditsLeft =
        subscriptionCredits.linkedin_seats - totalLinkedInSeats > 0;

    if (!hasLinkedInSeatCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalLinkedInSeats < 0) {
            throw new ApiError({
                status: 403,
                message:
                    "LinkedIn seat limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function assertCanCreateWorkspace(subscription: SubscriptionRow) {
    const pricingPlan = await getPricingPlan(subscription.plan_id);
    if (!pricingPlan) {
        log.error("Pricing plan not found", {
            subscriptionId: subscription.id,
        });
        throw new ApiError({
            status: 404,
            message: "Pricing plan not found",
        });
    }
    const totalWorkspaces = await getWorkspacesUsedInSubscription(subscription);

    const hasWorkspaceCreditsLeft =
        pricingPlan.workspace_credits - totalWorkspaces > 0;

    if (!hasWorkspaceCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalWorkspaces < 0) {
            throw new ApiError({
                status: 403,
                message: "Workspace limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function getUsedEmailCountInTimeframe(
    workspaceIds: string[],

    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("emails")
            .count("id")
            .whereIn("workspace_id", workspaceIds)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("from_email", "!=", config.mailgun.CONTACT_EMAIL)
            .whereIn("status", [
                emailStatus.Values.Sent,
                emailStatus.Values.Preview,
            ]);

        return Number(result[0].count);
    } catch (error) {
        log.error("Error fetching emails used in timeframe", {
            error,
            workspaceIds,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getUsedEmailCountInTimeframeFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            // .where("from_email", "!=", config.mailgun.CONTACT_EMAIL)
            .where("credit_type", "email_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getEmailsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const totalEmails = await getUsedEmailCountInTimeframe(
        workspaces.map((workspace) => workspace.id),
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalEmails;
}

export async function getEmailsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalEmails = await getUsedEmailCountInTimeframeFromTransactions(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalEmails;
}

export async function getPeopleUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const totalPeople = await Promise.all(
        workspaces.map((workspace) => getAllUsersInWorkspace(workspace.id)),
    );

    const uniquePeople = Array.from(
        new Set(totalPeople.flat().map((user) => user.user.id)),
    );

    return uniquePeople.length;
}

export async function getPeopleInvitedFromSubscription(
    subscription: SubscriptionRow,
) {
    const totalInvitationForWorkspace = await getAllInvitationsBySubscriptionId(
        subscription.id,
    );

    return totalInvitationForWorkspace;
}

export async function getPeopleUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalUsersInWorkspace = await getAllUsersInWorkspaceFromTransactions(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalUsersInWorkspace;
}

export async function assertCanCreatePeople(subscription: SubscriptionRow) {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const totalPeople = await getPeopleUsedInSubscription(subscription);

    const hasPeopleCreditsLeft =
        subscriptionCredits.seat_credits - totalPeople > 0;

    if (!hasPeopleCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalPeople < 0) {
            throw new ApiError({
                status: 403,
                message: "People limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function assertCanCreateLinkedInAccount(
    subscription: SubscriptionRow,
) {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const totalLinkedinCredits =
        await getLinkedInCreditsUsedInSubscription(subscription);

    const hasLinkedinCreditsLeft =
        subscriptionCredits.linkedin_seats - totalLinkedinCredits > 0;

    if (!hasLinkedinCreditsLeft) {
        const bundleCredits = await checkBundleBalance(subscription);
        if (bundleCredits - totalLinkedinCredits < 0) {
            throw new ApiError({
                status: 403,
                message:
                    "LinkedIn credits limit reached. Please upgrade your plan.",
            });
        }
    }
}

export async function getApolloCallsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const campaignApolloUsage = await getCampaignApolloUsageForWorkspaces(
        workspaces.map((workspace) => workspace.id),
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return campaignApolloUsage;
}

export async function getVideosUsedInTimeframe(
    workspaceIds: string[],
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("campaign_videos")
            .count("id")
            .whereIn("workspace_id", workspaceIds)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .whereIn("video_status", [
                videoJobStatus.Values.SUCCESS,
                videoJobStatus.Values.PROCESSING,
            ]);

        return Number(result[0].count);
    } catch (error) {
        log.error("Error fetching videos used in timeframe", {
            error,
            workspaceIds,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getLeadSearchCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalUsedLeadSearchCredits =
        await getAllUsedLeadSearchCreditsFromTransactions(
            subscription.id,
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );
    return totalUsedLeadSearchCredits;
}
export async function getLeadEnrichmentCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalUsedLeadEnrichmentCredits =
        await getAllUsedLeadEnrichmentCreditsFromTransactions(
            subscription.id,
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );
    return totalUsedLeadEnrichmentCredits;
}

export async function getVideosUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const totalVideos = await getVideosUsedInTimeframe(
        workspaces.map((workspace) => workspace.id),
        subscription.renewal_date,
        subscription.end_date,
    );

    return totalVideos;
}

export async function getVideosUsedInTimeframeFromTransactions(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg("credit_usage_transactions")
            .count("id")
            .where("subscription_id", subscriptionId)
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("credit_type", "video_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        log.error(
            "Error fetching videos used in timeframe FromTransactions table",
            {
                error,
                subscriptionId,
                startDate,
                endDate,
            },
        );

        throw error;
    }
}

export async function getVideosUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalVideos = await getVideosUsedInTimeframeFromTransactions(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.end_date,
    );

    return totalVideos;
}

export async function getFitAnalysisCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const campaignPerplexityUsage =
        await getCampaignPerplexityUsageForWorkspaces(
            workspaces.map((workspace) => workspace.id),
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );

    return campaignPerplexityUsage;
}

export async function getEmailWarmupCreditsUsedInTimeframe(
    workspaceIds: string[],
) {
    const result = await pg("mailboxes")
        .count("id")
        .whereIn("workspace_id", workspaceIds)
        .whereNotNull("leadwarm_email_id");

    return Number(result[0]?.count ?? 0);
}

export async function getEmailWarmupCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const totalEmails = await getEmailWarmupCreditsUsedInTimeframe(
        workspaces.map((workspace) => workspace.id),
    );

    return totalEmails;
}

export async function getLinkedInCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    const result = await pg("linkedin_accounts")
        .count("id")
        .whereIn(
            "workspace_id",
            workspaces.map((workspace) => workspace.id),
        );

    return Number(result[0]?.count ?? 0);
}

export async function getLinkedInCreditsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .count("id")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_credits");
    return Number(result[0].count ?? 0);
}

export async function getLinkedInCampaignsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .count("id")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_campaigns");
    return Number(result[0].count ?? 0);
}

export async function getLinkedInSeatsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .count("id")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_seats");
    return Number(result[0].count ?? 0);
}

export async function getLinkedInConnectsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_connects_per_day");
    return Number(result[0].sum ?? 0);
}

export async function getLinkedInMessagesUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_messages_per_day");
    return Number(result[0].sum ?? 0);
}

export async function getLinkedInInteractionsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_interacts_per_day");
    return Number(result[0].sum ?? 0);
}

export async function getLinkedInFollowsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount")
        .where("subscription_id", subscription.id)
        .where("credit_type", "linkedin_follows_per_day");
    return Number(result[0].sum ?? 0);
}

export const getNumberOfImportedContacts = async (
    subscription: SubscriptionRow,
) => {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const result = await pg("imported_contacts")
        .count("id")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .whereIn(
            "workspace_id",
            workspaces.map((workspace) => workspace.id),
        );

    return Number(result[0]?.count ?? 0);
};
export const getNumberOfImportedContactsFromTransactions = async (
    subscription: SubscriptionRow,
) => {
    const result = await pg("credit_usage_transactions")
        .count("id")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "uploaded_contacts_per_month");

    return Number(result[0].count ?? 0);
};

export const getNumberOfABTestsCreated = async (
    subscription: SubscriptionRow,
) => {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const result = await pg("email_test_prompts")
        .count("id")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("prompt_type", "=", emailPromptsType.Values.custom)
        .whereIn(
            "workspace_id",
            workspaces.map((workspace) => workspace.id),
        );

    return Number(result[0]?.count ?? 0);
};
export const getNumberOfABTestsCreatedFromTransactions = async (
    subscription: SubscriptionRow,
) => {
    const result = await pg("credit_usage_transactions")
        .count("id")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "ab_tests");

    return Number(result[0].count ?? 0);
};

export const getMailboxesUsedInSubscription = async (
    subscription: SubscriptionRow,
) => {
    const result = await pg("subscription_credit_usages")
        .select("mailboxes_used")
        .where("subscription_id", "=", subscription.id);

    return Number(result[0]?.mailboxes_used ?? 0);
};

export async function getCustomerFitCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "customer_fit_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getBundleCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "bundle_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getAiResearchCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "ai_research_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getDedicatedIpsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const result = await pg("email_proxies")
        .count("id")
        .whereIn(
            "workspace_id",
            workspaces.map((workspace) => workspace.id),
        );

    return Number(result[0]?.count ?? 0);
}

export async function getEmailWarmupCreditsUsedFromTransactions(
    subscription: SubscriptionRow,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", subscription.start_date)
        .where("created_at", "<=", subscription.end_date)
        .where("subscription_id", subscription.id)
        .where("credit_type", "email_warmup_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getLinkedInSeatsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);
    let totalLinkedInAccounts = 0;
    for (const workspace of workspaces) {
        const accounts = await getAllLinkedinAccounts(workspace.id);
        totalLinkedInAccounts += accounts.length;
    }
    return totalLinkedInAccounts;
}

export async function getLinkedInCampaignsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const workspaces = await getAllWorkspacesBySubscription(subscription.id);

    const campaigns = await Promise.all(
        workspaces.map((workspace) =>
            getAllCampaigns(workspace.id, {
                excludeDrafts: false,
                lightweight: true,
            }),
        ),
    );

    // Filter for LinkedIn campaigns only
    const linkedInCampaigns = campaigns
        .flat()
        .filter((campaign) => isLinkedInCampaignType(campaign.type));

    return linkedInCampaigns.length;
}

import {
    getSubscriptionCredits,
    getAllCampaignsInSubscription,
    getAllUsersInSubscription,
    getWorkspaceCountInSubscription,
    getUsedEmailCountForSubscription,
    getCampaignApolloUsageForSubscription,
    getCampaignPerplexityUsageForSubscription,
    getEmailWarmupCreditsUsedForSubscription,
    getLinkedInAccountsCountForSubscription,
    getImportedContactsCountForSubscription,
    getABTestsCountForSubscription,
    getVideosCountForSubscription,
    getApolloSearchPeopleCallCountForSubscription,
    getApolloEnrichPeopleCallCountForSubscription,
} from "@/components/subscriptions/database";
import config from "@/config";
import pg from "@/services/db";
import dayjs from "@/utils/dayjs";
import logger from "@/utils/log";
import {
    CreditType,
    SubscriptionRow,
    creditType,
    emailStatus,
    isLinkedInCampaignType,
    videoJobStatus,
} from "@reachpilot-ai/db";
import { z } from "zod";

export const subscriptionCredits = z.object({
    workspace_credits: z.number(),
    seat_credits: z.number(),
    email_credits: z.number(),
    campaign_credits: z.number(),
    lead_search_credits: z.number(),
    lead_enrichment_credits: z.number(),
    video_credits: z.number(),
    customer_fit_credits: z.number(),
    email_warmup_credits: z.number(),
    linkedin_credits: z.number(),
    bundle_credits: z.number(),
    one_time_setup_credits: z.number(),
    uploaded_contacts_per_month: z.number(),
    reachpilot_leads_per_month: z.number(),
    reachpilot_emails_per_month: z.number(),
    ab_tests: z.number(),
    chat_support: z.boolean().optional(),
    export_capabilities: z.boolean().optional(),
    advanced_analytics: z.boolean().optional(),
    hubspot_integration: z.boolean().optional(),
    salesforce_integration: z.boolean().optional(),
    ai_research_credits: z.number(),
    // LinkedIn-specific credits
    linkedin_campaigns: z.number(),
    linkedin_seats: z.number(),
    linkedin_connects_per_day: z.number(),
    linkedin_messages_per_day: z.number(),
    linkedin_interacts_per_day: z.number(),
    linkedin_follows_per_day: z.number(),
    linkedin_leadsearch_per_day: z.number(),
    linkedin_lead_credits: z.number(),
    visitor_reveal_credits: z.number(),
});

export type SubscriptionCredits = z.infer<typeof subscriptionCredits>;

export const getActiveSubscriptionForWorkspace = async (
    workspaceId: string,
): Promise<SubscriptionRow> => {
    try {
        const subscription = await pg<SubscriptionRow>("subscriptions")
            .select("subscriptions.*")
            .innerJoin(
                "workspaces",
                "subscriptions.id",
                "workspaces.subscription_id",
            )
            .where("workspaces.id", workspaceId)
            .where("subscriptions.is_default", true)
            .first();

        if (!subscription) {
            throw new Error(
                `No active subscription found for workspace ${workspaceId}`,
            );
        }

        return subscription;
    } catch (error) {
        logger.error("Error fetching active subscription for workspace", {
            error,
            workspaceId,
        });
        throw error;
    }
};

export async function getCampaignsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const campaigns = await getAllCampaignsInSubscription(subscription.id);
    const nonLinkedInCampaigns = campaigns.filter(
        (campaign) => !isLinkedInCampaignType(campaign.type),
    );
    return nonLinkedInCampaigns.length;
}

export async function getWorkspacesUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const count = await getWorkspaceCountInSubscription(subscription.id);
    return count;
}

export async function canCreateCampaign(subscription: SubscriptionRow) {
    const totalCampaigns = await getCampaignsUsedInSubscription(subscription);
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    const hasCampaignCreditsLeft =
        subscriptionCredits.campaign_credits +
            subscriptionCredits.bundle_credits -
            totalCampaigns >
        0;

    return hasCampaignCreditsLeft;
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
            .where("from_email", "!=", config.common.REACHPILOT_CONTACT_EMAIL)
            .where("status", "=", emailStatus.Values.Sent);

        return Number(result[0].count);
    } catch (error) {
        logger.error("Error fetching emails in timeframe", {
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
        logger.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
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

export async function getCustomerFitCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalCredits = await getUsedCustomerFitCreditsInTimeframe(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalCredits;
}

export async function getUsedCustomerFitCreditsInTimeframe(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .where("subscription_id", subscriptionId)
        .where("credit_type", "customer_fit_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getBundleCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalCredits = await getUsedBundleCreditsInTimeframe(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalCredits;
}

export async function getUsedBundleCreditsInTimeframe(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .where("subscription_id", subscriptionId)
        .where("credit_type", "bundle_credits")
        .first();

    return Number(result?.total ?? 0);
}

export async function getAiResearchCreditsFromTransactions(
    subscription: SubscriptionRow,
) {
    const totalCredits = await getUsedAiResearchCreditsInTimeframe(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalCredits;
}

export async function getUsedAiResearchCreditsInTimeframe(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg("credit_usage_transactions")
        .sum("amount as total")
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .where("subscription_id", subscriptionId)
        .where("credit_type", "ai_research_credits")
        .first();

    return Number(result?.total ?? 0);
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

export async function getEmailsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const totalEmails = await getUsedEmailCountForSubscription(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalEmails;
}

export async function getPeopleUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const users = await getAllUsersInSubscription(subscription.id);
    const uniquePeople = new Set(users.map((user) => user.user_id));
    return uniquePeople.size;
}

export async function getApolloCallsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const campaignApolloUsage = await getCampaignApolloUsageForSubscription(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return campaignApolloUsage;
}

export async function getCampaignApolloUsageForWorkspaces(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
) {
    const result = await pg
        .with("workspace_campaigns", (query) =>
            query
                .select("id")
                .from("campaigns")
                .whereIn("workspace_id", workspaceIds),
        )
        .select({
            search_people_count: pg.raw(
                "COALESCE(SUM(CASE WHEN endpoint = 'search_people' THEN call_count ELSE 0 END), 0)",
            ),
            search_organizations_count: pg.raw(
                "COALESCE(SUM(CASE WHEN endpoint = 'search_organizations' THEN call_count ELSE 0 END), 0)",
            ),
            enrich_people_count: pg.raw(
                "COALESCE(SUM(CASE WHEN endpoint = 'enrich_people' THEN call_count ELSE 0 END), 0)",
            ),
        })
        .from("third_party_service_usages")
        .where(
            "campaign_id",
            "in",
            pg.raw("SELECT id FROM workspace_campaigns"),
        )
        .where("service", "=", "Apollo")
        .where("timestamp", ">=", startTime)
        .where("timestamp", "<=", endTime)
        .first();

    if (!result) {
        return {
            search_people_count: 0,
            search_organizations_count: 0,
            enrich_people_count: 0,
        };
    }

    return Object.entries(result).reduce(
        (acc, [key, value]) => {
            acc[key] = Number(value);
            return acc;
        },
        {} as Record<string, number>,
    );
}

export async function getCampaignPerplexityUsageForWorkspaces(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
) {
    const result = await pg
        .with("workspace_campaigns", (query) =>
            query
                .select("id")
                .from("campaigns")
                .whereIn("workspace_id", workspaceIds),
        )
        .select({
            lead_fit_search_count: pg.raw(
                "COALESCE(SUM(CASE WHEN endpoint = 'lead_fit_search' THEN call_count ELSE 0 END), 0)",
            ),
            account_fit_search_count: pg.raw(
                "COALESCE(SUM(CASE WHEN endpoint = 'account_fit_search' THEN call_count ELSE 0 END), 0)",
            ),
        })
        .from("third_party_service_usages")
        .where(
            "campaign_id",
            "in",
            pg.raw("SELECT id FROM workspace_campaigns"),
        )
        .where("service", "=", "Perplexity")
        .where("timestamp", ">=", startTime)
        .where("timestamp", "<=", endTime)
        .first();

    if (!result) {
        return {
            lead_fit_search_count: 0,
            account_fit_search_count: 0,
        };
    }

    return {
        lead_fit_search_count: Number(result.lead_fit_search_count ?? 0),
        account_fit_search_count: Number(result.account_fit_search_count ?? 0),
    };
}

export async function getCustomerFitCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const campaignPerplexityUsage =
        await getCampaignPerplexityUsageForSubscription(
            subscription.id,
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
    const totalEmails = await getEmailWarmupCreditsUsedForSubscription(
        subscription.id,
    );

    return totalEmails;
}

export async function getLinkedInCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const count = await getLinkedInAccountsCountForSubscription(
        subscription.id,
    );
    return count;
}

export async function getLinkedInCampaignsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const campaigns = await getAllCampaignsInSubscription(subscription.id);

    // Filter for LinkedIn campaigns only
    const linkedInCampaigns = campaigns.filter((campaign) =>
        isLinkedInCampaignType(campaign.type),
    );

    return linkedInCampaigns.length;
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
    const count = await getImportedContactsCountForSubscription(
        subscription.id,
        subscription.start_date,
        subscription.end_date,
    );
    return count;
};

export async function getFitAnalysisCreditsUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const campaignPerplexityUsage =
        await getCampaignPerplexityUsageForSubscription(
            subscription.id,
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );

    return campaignPerplexityUsage;
}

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
export const getNumberOfABTestsCreated = async (
    subscription: SubscriptionRow,
) => {
    const count = await getABTestsCountForSubscription(
        subscription.id,
        subscription.start_date,
        subscription.end_date,
    );
    return count;
};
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

export async function getAllUsedLeadSearchCreditsFromTransactions(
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
            .where("credit_type", "lead_search_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        logger.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}
export async function getAllUsedLeadEnrichmentCreditsFromTransactions(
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
            .where("credit_type", "lead_enrichment_credits");

        return Number(result[0].count ?? 0);
    } catch (error) {
        logger.error("Error fetching emails used in timeframe", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });

        throw error;
    }
}

export const getMailboxesUsedInSubscription = async (
    subscription: SubscriptionRow,
) => {
    const result = await pg("subscription_credit_usages")
        .select("mailboxes_used")
        .where("subscription_id", "=", subscription.id);

    return Number(result[0]?.mailboxes_used ?? 0);
};

const DEFAULT_USAGE: SubscriptionCredits = {
    workspace_credits: 0,
    seat_credits: 0,
    email_credits: 0,
    campaign_credits: 0,
    lead_search_credits: 0,
    lead_enrichment_credits: 0,
    video_credits: 0,
    customer_fit_credits: 0,
    email_warmup_credits: 0,
    linkedin_credits: 0,
    bundle_credits: 0,
    one_time_setup_credits: 0,
    uploaded_contacts_per_month: 0,
    reachpilot_leads_per_month: 0,
    reachpilot_emails_per_month: 0,
    ab_tests: 0,
    ai_research_credits: 0,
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

export async function getSubscriptionUsage(
    subscription: SubscriptionRow,
    targetCreditType?: CreditType,
): Promise<SubscriptionCredits> {
    const result: SubscriptionCredits = { ...DEFAULT_USAGE };

    if (targetCreditType) {
        const value = await getUsageForCreditType(
            subscription,
            targetCreditType,
        );
        result[targetCreditType as keyof SubscriptionCredits] = value as never;
        if (targetCreditType !== creditType.Values.bundle_credits) {
            result.bundle_credits =
                await getBundleCreditsFromTransactions(subscription);
        }
        return result;
    }

    const [
        campaignsUsed,
        workspacesUsed,
        emailsUsed,
        peopleUsed,
        videosUsed,
        emailWarmupCredits,
        linkedinCredits,
        numberOfImportedContacts,
        numberOfABTestsCreated,
        mailboxesUsed,
        leadSearchCreditsUsed,
        leadEnrichmentCreditsUsed,
        customerFitCredits,
        aiResearchCredits,
        bundleCredits,
        linkedinCampaignsUsed,
        linkedinSeatsUsed,
        linkedinConnectsUsed,
        linkedinMessagesUsed,
        linkedinInteractionsUsed,
        linkedinFollowsUsed,
    ] = await Promise.all([
        getCampaignsUsedInSubscription(subscription),
        getWorkspacesUsedInSubscription(subscription),
        getEmailsUsedFromTransactions(subscription),
        getPeopleUsedInSubscription(subscription),
        getVideosUsedInSubscription(subscription),
        getEmailWarmupCreditsUsedFromTransactions(subscription),
        getLinkedInCreditsUsedInSubscription(subscription),
        getNumberOfImportedContacts(subscription),
        getNumberOfABTestsCreated(subscription),
        getMailboxesUsedInSubscription(subscription),
        getLeadSearchCreditsFromTransactions(subscription),
        getLeadEnrichmentCreditsFromTransactions(subscription),
        getCustomerFitCreditsFromTransactions(subscription),
        getAiResearchCreditsFromTransactions(subscription),
        getBundleCreditsFromTransactions(subscription),
        getLinkedInCampaignsUsedInSubscription(subscription),
        getLinkedInSeatsUsedFromTransactions(subscription),
        getLinkedInConnectsUsedFromTransactions(subscription),
        getLinkedInMessagesUsedFromTransactions(subscription),
        getLinkedInInteractionsUsedFromTransactions(subscription),
        getLinkedInFollowsUsedFromTransactions(subscription),
    ]);

    return {
        workspace_credits: workspacesUsed,
        seat_credits: peopleUsed,
        email_credits: emailsUsed,
        campaign_credits: campaignsUsed,
        lead_search_credits: leadSearchCreditsUsed,
        lead_enrichment_credits: leadEnrichmentCreditsUsed,
        video_credits: videosUsed,
        customer_fit_credits: customerFitCredits,
        email_warmup_credits: emailWarmupCredits,
        linkedin_credits: linkedinCredits,
        bundle_credits: bundleCredits,
        one_time_setup_credits: mailboxesUsed,
        uploaded_contacts_per_month: numberOfImportedContacts,
        reachpilot_leads_per_month: 0,
        reachpilot_emails_per_month: 0,
        ab_tests: numberOfABTestsCreated,
        ai_research_credits: aiResearchCredits,
        linkedin_campaigns: linkedinCampaignsUsed,
        linkedin_seats: linkedinSeatsUsed,
        linkedin_connects_per_day: linkedinConnectsUsed,
        linkedin_messages_per_day: linkedinMessagesUsed,
        linkedin_interacts_per_day: linkedinInteractionsUsed,
        linkedin_follows_per_day: linkedinFollowsUsed,
        linkedin_leadsearch_per_day: 0,
        linkedin_lead_credits: 0,
        visitor_reveal_credits: 0,
    };
}

async function getUsageForCreditType(
    subscription: SubscriptionRow,
    targetCreditType: CreditType,
): Promise<number> {
    switch (targetCreditType) {
        case creditType.Values.campaign_credits:
            return getCampaignsUsedInSubscription(subscription);
        case creditType.Values.workspace_credits:
            return getWorkspacesUsedInSubscription(subscription);
        case creditType.Values.email_credits:
            return getEmailsUsedFromTransactions(subscription);
        case creditType.Values.seat_credits:
            return getPeopleUsedInSubscription(subscription);
        case creditType.Values.video_credits:
            return getVideosUsedInSubscription(subscription);
        case creditType.Values.email_warmup_credits:
            return getEmailWarmupCreditsUsedFromTransactions(subscription);
        case creditType.Values.linkedin_credits:
            return getLinkedInCreditsUsedInSubscription(subscription);
        case creditType.Values.bundle_credits:
            return getBundleCreditsFromTransactions(subscription);
        case creditType.Values.one_time_setup_credits:
            return getMailboxesUsedInSubscription(subscription);
        case creditType.Values.uploaded_contacts_per_month:
            return getNumberOfImportedContacts(subscription);
        case creditType.Values.ab_tests:
            return getNumberOfABTestsCreated(subscription);
        case creditType.Values.lead_search_credits:
            return getLeadSearchCreditsFromTransactions(subscription);
        case creditType.Values.lead_enrichment_credits:
            return getLeadEnrichmentCreditsFromTransactions(subscription);
        case creditType.Values.customer_fit_credits:
            return getCustomerFitCreditsFromTransactions(subscription);
        case creditType.Values.ai_research_credits:
            return getAiResearchCreditsFromTransactions(subscription);
        case creditType.Values.linkedin_campaigns:
            return getLinkedInCampaignsUsedInSubscription(subscription);
        case creditType.Values.linkedin_seats:
            return getLinkedInSeatsUsedFromTransactions(subscription);
        case creditType.Values.linkedin_connects_per_day:
            return getLinkedInConnectsUsedFromTransactions(subscription);
        case creditType.Values.linkedin_messages_per_day:
            return getLinkedInMessagesUsedFromTransactions(subscription);
        case creditType.Values.linkedin_interacts_per_day:
            return getLinkedInInteractionsUsedFromTransactions(subscription);
        case creditType.Values.linkedin_follows_per_day:
            return getLinkedInFollowsUsedFromTransactions(subscription);
        default:
            return 0;
    }
}

export async function checkBundleBalance(
    subscription: SubscriptionRow,
): Promise<number> {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    if (+subscriptionCredits.bundle_credits <= 0) {
        return 0;
    }

    const creditUsage = await getSubscriptionUsage(subscription);

    let bundleCreditLeft = +subscriptionCredits.bundle_credits;

    const creditTypes: Array<keyof typeof subscriptionCredits> = [
        "campaign_credits",
        "workspace_credits",
        "email_credits",
        "seat_credits",
        "lead_search_credits",
        "lead_enrichment_credits",
        "video_credits",
        "customer_fit_credits",
        "email_warmup_credits",
        "linkedin_credits",
        "linkedin_campaigns",
        "linkedin_seats",
        "linkedin_connects_per_day",
        "linkedin_messages_per_day",
        "linkedin_interacts_per_day",
        "linkedin_follows_per_day",
    ];

    creditTypes.forEach((creditType) => {
        const creditLeft =
            subscriptionCredits[creditType] - creditUsage[creditType];
        if (creditLeft < 0) {
            bundleCreditLeft -= creditLeft;
        }
    });

    return Math.max(bundleCreditLeft, 0);
}

export async function getTotalCredits(
    subscription: SubscriptionRow,
    creditType: string,
): Promise<number> {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    if (+subscriptionCredits.bundle_credits <= 0) {
        return 0;
    }

    const bundleCredits = +subscriptionCredits.bundle_credits;

    let totalCredits = 0;

    totalCredits =
        subscriptionCredits[creditType as keyof typeof subscriptionCredits];
    if (bundleCredits < 0) {
        return totalCredits;
    }
    return totalCredits + bundleCredits;
}

export async function getEmailCreditsLeft(
    subscription: SubscriptionRow,
    log = logger,
) {
    const credits = await getSubscriptionCredits(subscription);
    const totalEmailsUsed = await getEmailsUsedFromTransactions(subscription);
    log.debug("Email credits", {
        credits,
        totalEmailsUsed,
    });

    return credits.email_credits - totalEmailsUsed;
}

export async function getUsedVideosCountInTimeframe(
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
            .whereIn("status", [
                videoJobStatus.Values.SUCCESS,
                videoJobStatus.Values.PROCESSING,
            ]);

        return Number(result[0].count);
    } catch (error) {
        logger.error("Error fetching videos used in timeframe", {
            error,
            workspaceIds,
            startDate,
            endDate,
        });

        throw error;
    }
}

export async function getVideosUsedInSubscription(
    subscription: SubscriptionRow,
) {
    const totalVideos = await getVideosCountForSubscription(
        subscription.id,
        dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
        subscription.renewal_date,
    );

    return totalVideos;
}

export async function getVideoCreditsLeft(subscription: SubscriptionRow) {
    const credits = await getSubscriptionCredits(subscription);
    const totalEmailsUsed = await getVideosUsedInSubscription(subscription);

    return credits.video_credits - totalEmailsUsed;
}

export async function getLeadSearchCreditsLeft(subscription: SubscriptionRow) {
    const credits = await getSubscriptionCredits(subscription);
    const totalApolloSearchPeopleCallCount =
        await getApolloSearchPeopleCallCountForSubscription(
            subscription.id,
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );

    return credits.lead_search_credits - totalApolloSearchPeopleCallCount;
}

export async function getLeadEnrichmentCreditsLeft(
    subscription: SubscriptionRow,
) {
    const credits = await getSubscriptionCredits(subscription);
    const totalApolloEnrichPeopleCallCount =
        await getApolloEnrichPeopleCallCountForSubscription(
            subscription.id,
            dayjs(subscription.renewal_date).subtract(1, "month").toISOString(),
            subscription.renewal_date,
        );

    return credits.lead_enrichment_credits - totalApolloEnrichPeopleCallCount;
}

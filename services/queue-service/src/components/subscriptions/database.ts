import { SubscriptionCredits } from "@/models/subscriptions";
import config from "@/config";
import pg from "@/services/db";
import dayjs from "@/utils/dayjs";
import log from "@/utils/log";
import logger from "@/utils/log";
import {
    CampaignCompanyRow,
    CampaignRow,
    campaignStatus,
    campaignType,
    CampaignUpdate,
    creditType,
    CreditType,
    ImportedDomainsWithPageCount,
    ImportedDomainRow,
    WorkspaceUserRow,
    SubscriptionRow,
    videoJobStatus,
    emailStatus,
    emailPromptsType,
    thirdPartyService,
    ThirdPartyServiceEndpoint,
    WithId,
} from "@reachpilot-ai/db";
import {
    sanitizeSubscriptionId,
    sanitizeStringArray,
    sanitizeDate,
} from "@/utils/security";
import { sendCampaignPausedNotification } from "@/services/notifications/campaign-notifications";
import { getSellerPersonasWithMailboxes } from "@/tasks/generateEmails/database";
import {
    getWorkspaceById,
    getWorkspaceOwner,
} from "@/components/follower/database";
import { pauseLinkedInCampaign } from "@/services/linked-in";

export async function getAllCampaignsInSubscription(
    subscriptionId: string,
): Promise<CampaignRow[]> {
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new Error("Invalid subscription ID");
    }

    try {
        return pg<CampaignRow>("campaigns")
            .select("campaigns.*")
            .innerJoin("workspaces", "campaigns.workspace_id", "workspaces.id")
            .where("workspaces.subscription_id", sanitizedId);
    } catch (error) {
        logger.error("Error fetching campaigns by subscription", {
            error,
            subscriptionId: sanitizedId,
        });
        throw error;
    }
}

export async function getAllUsersInSubscription(
    subscriptionId: string,
): Promise<WorkspaceUserRow[]> {
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new Error("Invalid subscription ID");
    }

    try {
        return pg<WorkspaceUserRow>("workspace_users")
            .select("workspace_users.*")
            .innerJoin(
                "workspaces",
                "workspace_users.workspace_id",
                "workspaces.id",
            )
            .where("workspaces.subscription_id", sanitizedId);
    } catch (error) {
        logger.error("Error fetching users by subscription", {
            error,
            subscriptionId: sanitizedId,
        });
        throw error;
    }
}

export async function getWorkspaceCountInSubscription(
    subscriptionId: string,
): Promise<number> {
    const sanitizedId = sanitizeSubscriptionId(subscriptionId);
    if (!sanitizedId) {
        throw new Error("Invalid subscription ID");
    }

    try {
        const result = await pg("workspaces")
            .where("subscription_id", sanitizedId)
            .count("id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        logger.error("Error counting workspaces by subscription", {
            error,
            subscriptionId: sanitizedId,
        });
        throw error;
    }
}

export async function getUsedEmailCountForSubscription(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    try {
        const result = await pg
            .with("subscription_workspaces", (query) =>
                query
                    .select("id")
                    .from("workspaces")
                    .where("subscription_id", "=", subscriptionId),
            )
            .select({ count: pg.raw("COUNT(id)") })
            .from("emails")
            .where(
                "workspace_id",
                "in",
                pg.raw("SELECT id FROM subscription_workspaces"),
            )
            .where("created_at", ">=", startDate)
            .where("created_at", "<=", endDate)
            .where("from_email", "!=", config.common.REACHPILOT_CONTACT_EMAIL)
            .where("status", "=", emailStatus.Values.Sent)
            .first();

        return Number((result as unknown as { count: string })?.count ?? 0);
    } catch (error) {
        logger.error("Error counting emails by subscription", {
            error,
            subscriptionId,
            startDate,
            endDate,
        });
        throw error;
    }
}

export async function getCampaignApolloUsageForSubscription(
    subscriptionId: string,
    startTime: string,
    endTime: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .with("workspace_campaigns", (query) =>
            query
                .select("id")
                .from("campaigns")
                .where(
                    "workspace_id",
                    "in",
                    pg.raw("SELECT id FROM subscription_workspaces"),
                ),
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
        } as Record<string, number>;
    }

    return Object.entries(result).reduce(
        (acc, [key, value]) => {
            acc[key] = Number(value);
            return acc;
        },
        {} as Record<string, number>,
    );
}

export async function getApolloSearchPeopleCallCountForSubscription(
    subscriptionId: string,
    startTime: string,
    endTime: string,
) {
    const usage = await getCampaignApolloUsageForSubscription(
        subscriptionId,
        startTime,
        endTime,
    );
    return Number(usage.search_people_count ?? 0);
}

export async function getApolloEnrichPeopleCallCountForSubscription(
    subscriptionId: string,
    startTime: string,
    endTime: string,
) {
    const usage = await getCampaignApolloUsageForSubscription(
        subscriptionId,
        startTime,
        endTime,
    );
    return Number(usage.enrich_people_count ?? 0);
}

export async function getCampaignPerplexityUsageForSubscription(
    subscriptionId: string,
    startTime: string,
    endTime: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .with("workspace_campaigns", (query) =>
            query
                .select("id")
                .from("campaigns")
                .where(
                    "workspace_id",
                    "in",
                    pg.raw("SELECT id FROM subscription_workspaces"),
                ),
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

export async function getEmailWarmupCreditsUsedForSubscription(
    subscriptionId: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .select({ count: pg.raw("COUNT(id)") })
        .from("mailboxes")
        .whereNotNull("leadwarm_email_id")
        .where(
            "workspace_id",
            "in",
            pg.raw("SELECT id FROM subscription_workspaces"),
        )
        .first();

    return Number((result as unknown as { count: string })?.count ?? 0);
}

export async function getLinkedInAccountsCountForSubscription(
    subscriptionId: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .select({ count: pg.raw("COUNT(id)") })
        .from("linkedin_accounts")
        .where(
            "workspace_id",
            "in",
            pg.raw("SELECT id FROM subscription_workspaces"),
        )
        .first();

    return Number((result as unknown as { count: string })?.count ?? 0);
}

export async function getImportedContactsCountForSubscription(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .select({ count: pg.raw("COUNT(id)") })
        .from("imported_contacts")
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .where(
            "workspace_id",
            "in",
            pg.raw("SELECT id FROM subscription_workspaces"),
        )
        .first();

    return Number((result as unknown as { count: string })?.count ?? 0);
}

export async function getABTestsCountForSubscription(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .select({ count: pg.raw("COUNT(id)") })
        .from("email_test_prompts")
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .where("prompt_type", "=", emailPromptsType.Values.custom)
        .where(
            "workspace_id",
            "in",
            pg.raw("SELECT id FROM subscription_workspaces"),
        )
        .first();

    return Number((result as unknown as { count: string })?.count ?? 0);
}

export async function getVideosCountForSubscription(
    subscriptionId: string,
    startDate: string,
    endDate: string,
) {
    const result = await pg
        .with("subscription_workspaces", (query) =>
            query
                .select("id")
                .from("workspaces")
                .where("subscription_id", "=", subscriptionId),
        )
        .select({ count: pg.raw("COUNT(id)") })
        .from("campaign_videos")
        .where(
            "workspace_id",
            "in",
            pg.raw("SELECT id FROM subscription_workspaces"),
        )
        .where("created_at", ">=", startDate)
        .where("created_at", "<=", endDate)
        .whereIn("video_status", [
            videoJobStatus.Values.SUCCESS,
            videoJobStatus.Values.PROCESSING,
        ])
        .first();

    return Number((result as unknown as { count: string })?.count ?? 0);
}

export async function getSubscriptionCredits(
    subscription: SubscriptionRow,
): Promise<SubscriptionCredits> {
    try {
        const now = dayjs().toISOString();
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
                bundle_credits: "bundle_credits",
                ai_research_credits: "ai_research_credits",
                one_time_setup_credits: "one_time_setup_credits",
                uploaded_contacts_per_month: "uploaded_contacts_per_month",
                reachpilot_leads_per_month: "reachpilot_leads_per_month",
                reachpilot_emails_per_month: "reachpilot_emails_per_month",
                ab_tests: "ab_tests",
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
            .where("subscription_id", subscription.id)
            .where(function () {
                this.where("expires_at", ">", now).orWhereNull("expires_at");
            })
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
                ai_research_credits: 0,
                one_time_setup_credits: 0,
                uploaded_contacts_per_month: 0,
                reachpilot_leads_per_month: 0,
                reachpilot_emails_per_month: 0,
                ab_tests: 0,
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

        // Add the missing fields with default values
        const result = Object.entries(subscriptionCredits).reduce(
            (acc, [key, value]) => {
                // Handle null/undefined values safely
                acc[key as CreditType] =
                    value === null || value === undefined ? 0 : Number(value);
                return acc;
            },
            {} as Record<string, number>,
        );

        return result as SubscriptionCredits;
    } catch (error) {
        log.error("Error fetching subscription credits", {
            error,
            subscriptionId: subscription.id,
        });
        throw error;
    }
}

export async function insertCampaignsApolloUsage(
    campaignId: string,
    endpoint: ThirdPartyServiceEndpoint,
    count = 1,
    log = logger,
) {
    try {
        await pg("third_party_service_usages").insert({
            campaign_id: campaignId,
            service: thirdPartyService.Values.Apollo,
            endpoint,
            call_count: count,
            timestamp: dayjs().toISOString(),
        });
    } catch (error) {
        log.error("Error updating Apollo usage", {
            error,
            campaignId,
            endpoint,
        });
        throw error;
    }
}

export async function getApolloSearchPeopleCallCount(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
) {
    return getApolloCallCount(
        workspaceIds,
        startTime,
        endTime,
        "search_people_count",
    );
}

export async function getApolloSearchOrganizationsCallCount(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
) {
    return getApolloCallCount(
        workspaceIds,
        startTime,
        endTime,
        "search_organizations_count",
    );
}

export async function getApolloEnrichPeopleCallCount(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
) {
    return getApolloCallCount(
        workspaceIds,
        startTime,
        endTime,
        "enrich_people_count",
    );
}

export async function getApolloCallCount(
    workspaceIds: string[],
    startTime: string,
    endTime: string,
    field:
        | "search_people_count"
        | "search_organizations_count"
        | "enrich_people_count",
) {
    // Validate and sanitize inputs
    const sanitizedWorkspaceIds = sanitizeStringArray(workspaceIds, 255, 100);
    if (!sanitizedWorkspaceIds) {
        throw new Error("Invalid workspace IDs");
    }

    const sanitizedStartTime = sanitizeDate(startTime);
    if (!sanitizedStartTime) {
        throw new Error("Invalid start time");
    }

    const sanitizedEndTime = sanitizeDate(endTime);
    if (!sanitizedEndTime) {
        throw new Error("Invalid end time");
    }

    const result = await pg
        .with("workspace_campaigns", (query) =>
            query
                .select("id")
                .from("campaigns")
                .whereIn("workspace_id", sanitizedWorkspaceIds),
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
        .where("timestamp", ">=", sanitizedStartTime)
        .where("timestamp", "<=", sanitizedEndTime)
        .first();

    if (!result) {
        return 0;
    }

    return Object.entries(result).reduce(
        (acc, [key, value]) => {
            acc[key] = Number(value);
            return acc;
        },
        {} as Record<string, number>,
    )[field];
}

export async function updateCampaign(
    campaign: WithId<CampaignUpdate>,
    log = logger,
) {
    try {
        await pg("campaigns")
            .where("id", campaign.id)
            .update({
                ...campaign,
                updated_at: dayjs().toISOString(),
            });
    } catch (error) {
        log.error("Error updating campaign", { error, campaign });
        throw error;
    }
}

/**
 * Pauses a campaign by its ID and sends notifications to appropriate users
 *
 * @param campaignId - The ID of the campaign to pause
 * @param reason - Optional reason for pausing the campaign
 * @param _creditType - Type of credit that was exhausted (email, video, etc.)
 * @param log - Logger instance
 */
export async function pauseCampaign(
    campaignId: string,
    _creditType: CreditType,
    reason: string,
    log = logger,
) {
    try {
        // Get campaign details to access workspace_id and sender personas
        const campaign = await getCampaign(campaignId, log);

        if (!campaign) {
            log.error("Failed to fetch campaign for pausing", {
                campaignId,
            });
            throw new Error(`Campaign with ID ${campaignId} not found`);
        }

        // Generate pause reason based on credit type or manual reason
        let pauseReason: string | null = null;
        if (_creditType) {
            const creditName = getCreditTypeName(_creditType);
            pauseReason = `Insufficient ${creditName} credits`;
        } else if (reason) {
            pauseReason = reason;
        }

        // Update the campaign status to paused
        await updateCampaign(
            {
                id: campaignId,
                status: campaignStatus.Values.Paused,
                pause_reason: pauseReason,
            },
            log,
        );

        if (campaign.type === campaignType.Values.LinkedIn) {
            try {
                await pauseLinkedInCampaign(campaignId, log);
                log.info("LinkedIn campaign paused successfully", {
                    campaignId,
                    linkedInCampaignId: campaignId,
                });
            } catch (linkedInError) {
                log.error(
                    "Failed to pause LinkedIn campaign, continuing with main campaign pause",
                    {
                        campaignId,
                        linkedInCampaignId: campaignId,
                        error: linkedInError,
                    },
                );
            }
        }

        // Generate detailed notification message based on credit type
        let notificationMessage = "Campaign has been paused";
        if (_creditType) {
            const creditName = getCreditTypeName(_creditType);
            notificationMessage = `Campaign paused: No ${creditName} credits remaining`;
        } else if (reason) {
            notificationMessage = `Campaign paused: ${reason}`;
        }

        log.info("Campaign paused successfully", {
            campaignId,
            workspaceId: campaign.workspace_id,
            reason: notificationMessage,
        });

        try {
            const workspace = await getWorkspaceById(campaign.workspace_id);
            if (!workspace) {
                log.error("Workspace not found", {
                    campaignId,
                    workspaceId: campaign.workspace_id,
                });
                return;
            }

            // Get workspace owner email
            const workspaceOwner = await getWorkspaceOwner(workspace);
            if (!workspaceOwner.email) {
                log.error("Workspace Owner Email not found", {
                    campaignId,
                    workspaceId: campaign.workspace_id,
                });
                return;
            }
            const workspaceOwnerEmail = workspaceOwner.email;

            // Get seller personas for the campaign
            const sellerPersonas =
                await getSellerPersonasWithMailboxes(campaignId);

            // Process seller personas to extract emails
            const processedSellerPersonas =
                sellerPersonas
                    ?.map((persona) => {
                        return persona.owner_email;
                    })
                    .filter((email) => email !== null) || [];

            // Send notification email
            await sendCampaignPausedNotification({
                campaign,
                workspace,
                sellerPersonas: processedSellerPersonas,
                workspaceOwnerEmail,
                reason: notificationMessage,
                creditType: _creditType,
            });
        } catch (notificationError) {
            // Continue even if notification fails, just log the error
            log.error("Failed to send pause notification", {
                campaignId,
                error: notificationError,
                reason: notificationMessage,
            });
        }
    } catch (error) {
        log.error("Failed to pause campaign", {
            campaignId,
            reason,
            creditType: _creditType,
            error,
        });
        throw error;
    }
}

export async function getCampaign(
    campaignId: string,
    log = logger,
): Promise<CampaignRow | null> {
    try {
        const campaign = await pg<CampaignRow>("campaigns")
            .where("id", campaignId)
            .first();

        return campaign ?? null;
    } catch (error) {
        log.error(`Error fetching campaign by id ${campaignId}`, {
            error,
            campaignId,
        });
        throw error;
    }
}

export function getCreditTypeName(_creditType: CreditType): string {
    switch (_creditType) {
        case creditType.Values.email_credits:
            return "email";
        case creditType.Values.video_credits:
            return "video";
        case creditType.Values.lead_search_credits:
            return "lead search";
        case creditType.Values.lead_enrichment_credits:
            return "lead enrichment";
        case creditType.Values.ai_research_credits:
            return "AI research";
        case creditType.Values.customer_fit_credits:
            return "customer fit";
        default:
            return _creditType.toString();
    }
}

export async function getCampaignCompany(
    campaignId: string,
    log = logger,
): Promise<CampaignCompanyRow | null> {
    try {
        const campaignCompany = await pg<CampaignCompanyRow>(
            "campaign_companies",
        )
            .where("campaign_id", campaignId)
            .first();

        return campaignCompany ?? null;
    } catch (error) {
        log.error("Error getting campaign company", { error, campaignId });
        throw error;
    }
}

export async function insertCreditUsageTransaction(
    subscriptionId: string,
    creditType: CreditType | "bundle_credits",
    amount: number,
    description: string,
): Promise<void> {
    try {
        await pg("credit_usage_transactions").insert({
            subscription_id: subscriptionId,
            credit_type: creditType,
            amount,
            description,
        });
    } catch (error) {
        log.error("Error inserting credit usage transaction", {
            error,
            subscriptionId,
            creditType,
            amount,
            description,
        });
        throw error;
    }
}

export async function insertSubscriptionCredits(
    subscriptionId: string,
    bundleCredits: number,
    expiresAt: string,
): Promise<void> {
    try {
        await pg("subscription_credits").insert({
            subscription_id: subscriptionId,
            bundle_credits: bundleCredits,
            expires_at: expiresAt,
        });
    } catch (error) {
        log.error("Error inserting subscription credits", {
            error,
            subscriptionId,
            bundleCredits,
            expiresAt,
        });
        throw error;
    }
}

export async function getAllImportedDomains(
    workspaceId: string,
    listId: string,
    pagination?: { page: number; page_size: number },
    search?: string,
): Promise<ImportedDomainsWithPageCount> {
    try {
        const baseQuery = () => {
            const q = pg<ImportedDomainRow>("imported_domains")
                .where("workspace_id", workspaceId)
                .where("list_id", listId);

            if (search) {
                q.whereILike("name", `%${search}%`);
            }

            return q;
        };

        const countResult = await baseQuery()
            .count("* as count")
            .first<{ count: string }>();
        const count = Number(countResult?.count ?? 0);

        const dataQuery = baseQuery();

        if (pagination) {
            const offset = (pagination.page - 1) * pagination.page_size;
            dataQuery.offset(offset).limit(pagination.page_size);
        }

        const importedDomains = await dataQuery;

        return {
            importedDomains,
            count,
        };
    } catch (error) {
        log.error("Error fetching imported domains", {
            error,
            workspaceId,
            listId,
            pagination,
            search,
        });
        throw error;
    }
}

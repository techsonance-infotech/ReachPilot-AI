import dayjs from "@/common/utils/dayjs";
import pg from "@/server/services/db";
import { thirdPartyService, ThirdPartyServiceEndpoint } from "@reachpilot-ai/db";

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
            acc[key] = Number(value) ?? 0;
            return acc;
        },
        {} as Record<string, number>,
    );
}

export async function insertCampaignsApolloUsage(
    campaignId: string,
    endpoint: ThirdPartyServiceEndpoint,
    count = 1,
) {
    await pg("third_party_service_usages").insert({
        campaign_id: campaignId,
        service: thirdPartyService.Values.Apollo,
        endpoint,
        call_count: count,
        timestamp: dayjs().toISOString(),
    });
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

export async function insertCampaignsPerplexityUsage({
    campaignId,
    endpoint,
    count = 1,
}: {
    campaignId: string;
    endpoint: ThirdPartyServiceEndpoint;
    count?: number;
}) {
    await pg("third_party_service_usages").insert({
        campaign_id: campaignId,
        service: thirdPartyService.Values.Perplexity,
        endpoint: endpoint,
        call_count: count,
        timestamp: dayjs().toISOString(),
    });
}

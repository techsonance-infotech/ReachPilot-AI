import log from "@/client/utils/log";
import { SalesforceCampaignRowWithCount } from "@/common/models/api/salesforceCampaigns/relationships";
import { PaginationSearchParam } from "@/common/models/common";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { getPagination } from "@/server/utils/pagination";
import { SalesforceAuthUpdate, WithId } from "@reachpilot-ai/db";

export const getAllSalesforceCampaigns = async (
    workspaceId: string,
): Promise<SalesforceCampaignRowWithCount[]> => {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("salesforce_campaigns")
        .select("*")
        .eq("workspace_id", workspaceId);

    if (error) {
        throw error;
    }

    const { data: countData, error: countError } = await supabase
        .from("salesforce_campaign_members")
        .select("campaign_id")
        .eq("workspace_id", workspaceId);

    if (countError) {
        log.warn("Error counting salesforce campaigns", {
            workspaceId,
            error: countError,
        });
    }

    const countAggregate = countData?.reduce(
        (acc, curr) => {
            if (acc[curr.campaign_id] === undefined) {
                acc[curr.campaign_id] = 1;
            } else {
                acc[curr.campaign_id] += 1;
            }
            return acc;
        },
        {} as Record<string, number>,
    );

    return data.map((campaign) => {
        return {
            ...campaign,
            count: countAggregate?.[campaign.campaign_id] ?? 0,
        };
    });
};

export const getAllSalesforceCampaignMembers = async (
    workspaceId: string,
    campaignId: string,
    pagination?: PaginationSearchParam,
    search?: string,
) => {
    const supabase = createSupabaseServiceClient();

    let query = supabase
        .from("salesforce_campaign_members")
        .select(
            "id, campaign_member_id, campaign_id, name, description, linkedin_url, email, type, title, status",
            { count: "exact" },
        )
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", campaignId);

    if (search) {
        query = query.or(
            `name.ilike.%${search}%,email.ilike.%${search}%,title.ilike.%${search}%,description.ilike.%${search}%,type.ilike.%${search}%,status.ilike.%${search}%,campaign_member_id.ilike.%${search}%,campaign_id.ilike.%${search}%`,
        );
    }

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );

        query = query.range(from, to - 1);
    }

    const { data: salesforceCampaignMembers, error, count } = await query;

    if (error) {
        log.error("Error fetching campaign members", {
            workspaceId,
            campaignId,
            pagination,
            error,
        });

        throw error;
    }

    const campaignMembersData = [];
    for (const member of salesforceCampaignMembers || []) {
        const campaignData = await supabase
            .from("salesforce_campaigns")
            .select("name")
            .eq("campaign_id", member.campaign_id)
            .eq("workspace_id", workspaceId)
            .single();

        campaignMembersData.push({
            ...member,
            campaign_name: campaignData?.data?.name || null,
        });
    }
    return { campaignMembers: campaignMembersData, count };
};

export async function getSalesforceAuth(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("salesforce_auth")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching salesforce configuration", {
            workspaceId,
            error,
        });
        throw error;
    }

    return data;
}

export async function updateSalesforceAuth(
    salesforceAuth: WithId<SalesforceAuthUpdate>,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("salesforce_auth")
        .update(salesforceAuth)
        .eq("id", salesforceAuth.id)
        .select()
        .single();

    if (error) {
        log.error("Error updating salesforce configuration", {
            salesforceAuth,
            error,
        });

        throw error;
    }

    return data;
}

export async function deleteSalesforceAuth(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("salesforce_auth")
        .delete()
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error deleting salesforce auth", {
            workspaceId,
            error,
        });

        throw error;
    }
}

export async function deleteAllSalesforceCampaignMembers(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("salesforce_campaign_members")
        .delete()
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error deleting salesforce campaign members", {
            workspaceId,
            error,
        });

        throw error;
    }
}

export async function deleteAllSalesforceCampaigns(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("salesforce_campaigns")
        .delete()
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error deleting salesforce campaigns", {
            workspaceId,
            error,
        });

        throw error;
    }
}

export async function deleteAllSalesforceSyncLogs(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("salesforce_sync_logs")
        .delete()
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error deleting salesforce sync logs", {
            workspaceId,
            error,
        });

        throw error;
    }
}

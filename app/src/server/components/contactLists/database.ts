import { PaginationSearchParam } from "@/common/models/common";
import { CampaignLeadListType } from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { getPagination } from "@/server/utils/pagination";
import {
    importedContactWithPageCount,
    ImportedContactWithPageCount,
} from "@/common/models/api/importedContacts/relationships";
import { Database } from "@reachpilot-ai/db";
import { PostgrestError } from "@supabase/supabase-js";

type VisitorContactRow =
    Database["public"]["Tables"]["visitor_contacts"]["Row"];

export async function getAllImportedContacts(
    workspaceId: string,
    listId: string,
    pagination: PaginationSearchParam,
    searchQuery: string = "",
) {
    const supabase = createSupabaseServiceClient();

    const { from, to } = getPagination(
        parseInt(pagination.page),
        parseInt(pagination.page_size),
    );

    let query = supabase
        .from("imported_contacts")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("list_id", listId);

    if (searchQuery) {
        query = query.or(
            `first_name.ilike.%${searchQuery}%,` +
                `last_name.ilike.%${searchQuery}%,` +
                `email.ilike.%${searchQuery}%,` +
                `company_name.ilike.%${searchQuery}%,` +
                `job_title.ilike.%${searchQuery}%,` +
                `phone_number.ilike.%${searchQuery}%`,
        );
    }

    const { count } = await query;

    let dataQuery = supabase
        .from("imported_contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("list_id", listId);

    if (searchQuery) {
        dataQuery = dataQuery.or(
            `first_name.ilike.%${searchQuery}%,` +
                `last_name.ilike.%${searchQuery}%,` +
                `email.ilike.%${searchQuery}%,` +
                `company_name.ilike.%${searchQuery}%,` +
                `job_title.ilike.%${searchQuery}%,` +
                `phone_number.ilike.%${searchQuery}%`,
        );
    }

    const { data, error } = await dataQuery.range(from, to - 1);

    if (error) {
        throw error;
    }

    const importedContactWithPageCountData = {
        importedContacts: data,
        count: count as number,
    } satisfies ImportedContactWithPageCount;

    const parsed = importedContactWithPageCount.safeParse(
        importedContactWithPageCountData,
    );

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getImportedContactsFromList(
    workspaceId: string,
    listId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("imported_contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("list_id", listId);

    if (error) {
        log.error(`Failed to retrieve contact list: ${listId}`, {
            error,
            list_id: listId,
        });

        throw error;
    }

    return data;
}
export async function getSalesforceCampaign(
    workspaceId: string,
    // This is the id in the database
    salesforceCampaignId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("salesforce_campaigns")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", salesforceCampaignId)
        .single();

    if (error) {
        log.error(
            `Failed to retrieve salesforce campaign: ${salesforceCampaignId}`,
            {
                error,
                id: salesforceCampaignId,
            },
        );

        throw error;
    }

    return data;
}

export async function getSalesforceCampaignMembers(
    workspaceId: string,
    // This is the campaign id from salesforce, not in the database
    salesforceCampaignId: string,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("salesforce_campaign_members")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("campaign_id", salesforceCampaignId);

    if (error) {
        log.error(
            `Failed to retrieve salesforce campaign members: ${salesforceCampaignId}`,
            {
                error,
                campaign_id: salesforceCampaignId,
            },
        );

        throw error;
    }

    return data;
}

export async function getHubspotList(
    // This is the id in the database
    workspaceId: string,
    hubspotListId: string,
) {
    const supabase = createSupabaseServiceClient();

    log.debug("Getting hubspot list", {
        workspace_id: workspaceId,
        hubspot_list_id: hubspotListId,
    });

    const { data, error } = await supabase
        .from("hubspot_contact_lists")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", hubspotListId)
        .single();

    if (error) {
        log.error("Failed to get hubspot list", {
            error,
            hubspotListId,
        });

        throw error;
    }

    log.debug("Got hubspot list", {
        hubspot_list: data,
    });

    return data;
}

export async function getHubspotListContacts(
    workspaceId: string,
    // This is the hubspot list id, not the database id
    hubspotListId: number,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("hubspot_contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("list_id", hubspotListId);

    if (error) {
        log.error("Failed to retrieve contacts from list", {
            error,
            hubspotListId,
        });

        throw error;
    }

    return data;
}

export async function getTopJobTitlesBySourceType(
    workspaceId: string,
    sourceType: CampaignLeadListType,
    listId: string,
    limit: number = 10,
): Promise<string[]> {
    const supabase = createSupabaseServiceClient();
    let result:
        | null
        | {
              job_title: string;
          }[];
    let errorResult: PostgrestError | null;
    switch (sourceType) {
        case "CSV": {
            // Use SQL procedure to get top job titles - much more efficient for large datasets
            const { data, error } = await supabase.rpc(
                "get_top_csv_job_titles",
                {
                    p_workspace_id: workspaceId,
                    p_list_id: listId,
                    p_limit: limit,
                },
            );
            result = data;
            errorResult = error;
            break;
        }
        case "Salesforce": {
            // First get the Salesforce campaign to get the campaign_id
            const salesforceCampaign = await getSalesforceCampaign(
                workspaceId,
                listId,
            );

            // Use SQL procedure to get top job titles
            const { data, error } = await supabase.rpc(
                "get_top_salesforce_job_titles",
                {
                    p_workspace_id: workspaceId,
                    p_campaign_id: salesforceCampaign.campaign_id,
                    p_limit: limit,
                },
            );

            result = data;
            errorResult = error;
            break;
        }
        case "Hubspot": {
            // First get the HubSpot list to get the list_id
            const hubspotList = await getHubspotList(workspaceId, listId);

            // Use SQL procedure to get top job titles
            const { data, error } = await supabase.rpc(
                "get_top_hubspot_job_titles",
                {
                    p_workspace_id: workspaceId,
                    p_list_id: hubspotList.list_id,
                    p_limit: limit,
                },
            );
            result = data;
            errorResult = error;
            break;
        }
        default: {
            throw new Error(`Unknown source type: ${sourceType}`);
        }
    }

    if (errorResult) {
        log.error(`Failed to retrieve top job titles from ${sourceType}`, {
            error: errorResult,
            sourceType,
            listId,
            workspaceId,
        });
        throw errorResult;
    }

    // Extract job titles from the result based on source type
    let jobTitles: string[] = [];
    if (result && Array.isArray(result)) {
        jobTitles = result.map((item) => item.job_title);
    }

    // Filter out any null/empty values that might have slipped through
    return jobTitles;
}

export interface VisitorContactWithPageCount {
    visitorContacts: VisitorContactRow[];
    count: number;
}

export async function getAllVisitorContacts(
    workspaceId: string,
    listId: string,
    pagination: PaginationSearchParam,
    searchQuery: string = "",
): Promise<VisitorContactWithPageCount> {
    const supabase = createSupabaseServiceClient();

    const { from, to } = getPagination(
        parseInt(pagination.page.toString()),
        parseInt(pagination.page_size.toString()),
    );

    let query = supabase
        .from("visitor_contacts")
        .select("*", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("visitor_list_id", listId);

    if (searchQuery) {
        query = query.or(
            `first_name.ilike.%${searchQuery}%,` +
                `last_name.ilike.%${searchQuery}%,` +
                `full_name.ilike.%${searchQuery}%,` +
                `email.ilike.%${searchQuery}%`,
        );
    }

    const { count } = await query;

    let dataQuery = supabase
        .from("visitor_contacts")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("visitor_list_id", listId)
        .order("created_at", { ascending: false });

    if (searchQuery) {
        dataQuery = dataQuery.or(
            `first_name.ilike.%${searchQuery}%,` +
                `last_name.ilike.%${searchQuery}%,` +
                `full_name.ilike.%${searchQuery}%,` +
                `email.ilike.%${searchQuery}%`,
        );
    }

    const { data, error } = await dataQuery.range(from, to - 1);

    if (error) {
        log.error("Failed to retrieve visitor contacts", {
            error,
            listId,
            workspaceId,
        });
        throw error;
    }

    return {
        visitorContacts: data,
        count: count as number,
    };
}

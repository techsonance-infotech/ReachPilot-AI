import { PaginationSearchParam } from "@/common/models/common";
import {
    HubspotAuthUpdate,
    hubspotContactsWithPageCount,
    HubspotContactsWithPageCount,
    WithId,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { getPagination } from "@/server/utils/pagination";
import { HubspotContactListRowWithCount } from "@/common/models/api/hubspotContactLists/relationships";

export const getHubspotContactLists = async (
    workspaceId: string,
): Promise<HubspotContactListRowWithCount[]> => {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("hubspot_contact_lists")
        .select("*")
        .eq("workspace_id", workspaceId);

    if (error) {
        throw error;
    }

    const { data: countData, error: countError } = await supabase
        .from("hubspot_contacts")
        .select("list_id")
        .eq("workspace_id", workspaceId);

    if (countError) {
        log.warn("Error counting hubspot contacts", {
            workspaceId,
            error: countError,
        });
    }

    const countAggregate = countData?.reduce(
        (acc, curr) => {
            if (!curr.list_id) {
                return acc;
            }

            if (acc[curr.list_id] === undefined) {
                acc[curr.list_id] = 1;
            } else {
                acc[curr.list_id] += 1;
            }
            return acc;
        },
        {} as Record<string, number>,
    );

    return data.map((contact) => {
        return {
            ...contact,
            count: countAggregate?.[contact.list_id.toString()] ?? 0,
        };
    });
};

export async function getHubspotListContacts(
    workspaceId: string,
    listId: string,
    pagination?: PaginationSearchParam,
    search?: string,
) {
    const supabase = createSupabaseServiceClient();

    let query = supabase
        .from("hubspot_contacts")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("list_id", parseInt(listId, 10));

    if (search) {
        query = query.or(
            `email.ilike.%${search}%,firstname.ilike.%${search}%,lastname.ilike.%${search}%,company.ilike.%${search}%,jobtitle.ilike.%${search}%,phone.ilike.%${search}%,address.ilike.%${search}%,city.ilike.%${search}%,state.ilike.%${search}%,zip.ilike.%${search}%,linkedin_url.ilike.%${search}%`,
        );
    }

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );

        query = query.range(from, to - 1);
    }

    const { data, error, count } = await query;

    if (error) {
        log.error("Error getting hubspot contacts", {
            workspaceId,
            listId,
            pagination,
            error,
        });

        throw error;
    }

    const hubspotListWithPageCount = {
        hubspotContacts: data,
        count: count as number,
    } satisfies HubspotContactsWithPageCount;

    const parsed = hubspotContactsWithPageCount.safeParse(
        hubspotListWithPageCount,
    );

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function updateHubspotConfiguration(
    hubspotAuth: WithId<HubspotAuthUpdate>,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("hubspot_auth")
        .update(hubspotAuth)
        .eq("id", hubspotAuth.id);

    if (error) {
        log.error("Error updating hubspot configuration", {
            hubspotAuth,
            error,
        });

        throw error;
    }

    return data;
}

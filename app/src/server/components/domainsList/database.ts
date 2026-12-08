import { PaginationSearchParam } from "@/common/models/common";
import { ImportedDomainsWithPageCount } from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { getPagination } from "@/server/utils/pagination";
import log from "@/server/utils/log";

export async function getAllImportedDomains(
    workspaceId: string,
    listId: string,
    pagination?: PaginationSearchParam,
    search?: string,
) {
    const supabase = createSupabaseServiceClient();

    const query = supabase
        .from("imported_domains")
        .select("*", { count: "exact" })
        .eq("workspace_id", workspaceId)
        .eq("list_id", listId);

    if (search) {
        query.ilike("name", `%${search}%`);
    }

    if (pagination) {
        const { from, to } = getPagination(
            parseInt(pagination.page),
            parseInt(pagination.page_size),
        );

        query.range(from, to - 1);
    }

    const { data, error, count } = await query;

    if (error) {
        log.error("Error fetching imported domains", {
            error,
            workspaceId,
            listId,
            pagination,
            search,
        });

        throw error;
    }

    const importedDomainsWithPageCount = {
        importedDomains: data,
        count: count as number,
    } satisfies ImportedDomainsWithPageCount;

    return importedDomainsWithPageCount;
}

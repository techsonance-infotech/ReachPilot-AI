import apiClient from "@/client/services/api";
import { ImportedDomainsWithPageCount } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const domainsListApi = createQueryKeys("importedDomains", {
    all: (
        listId: string,
        {
            page,
            pageSize,
            search,
        }: { page: number; pageSize: number; search?: string },
    ) => ({
        queryKey: ["domainsList", listId, page, search],
        queryFn: function () {
            return apiClient.get<ImportedDomainsWithPageCount>(
                `/lists/${listId}/domains?page=${page}&page_size=${pageSize}${search ? `&search=${search}` : ""}`,
            );
        },
    }),
});

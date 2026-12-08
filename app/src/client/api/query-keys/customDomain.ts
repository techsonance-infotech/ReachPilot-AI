import apiClient from "@/client/services/api";
import { CustomDomainRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const customDomainApi = createQueryKeys("customDomains", {
    byWorkspace: (workspaceId: string) => ({
        queryKey: [workspaceId],
        queryFn: function () {
            return apiClient.get<CustomDomainRow[]>(
                `/custom-domains?workspace_id=${workspaceId}`,
            );
        },
    }),
    single: (domainId: string) => ({
        queryKey: [domainId],
        queryFn: function () {
            return apiClient.get<CustomDomainRow>(
                `/custom-domains/${domainId}`,
            );
        },
    }),
});

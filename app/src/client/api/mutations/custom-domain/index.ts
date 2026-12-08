import { customDomainApi } from "@/client/api/query-keys/customDomain";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { CustomDomainRow } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export function useCreateCustomDomain() {
    return useMutation({
        mutationFn: ({
            workspaceId,
            domain,
        }: {
            workspaceId: string;
            domain: string;
        }) =>
            apiClient.post<CustomDomainRow>("/custom-domains", {
                workspace_id: workspaceId,
                domain,
            }),
        onSuccess: (newDomain) => {
            queryClient.invalidateQueries({
                queryKey: customDomainApi.byWorkspace(newDomain.workspace_id)
                    .queryKey,
            });
        },
    });
}

export function useDeleteCustomDomain() {
    return useMutation({
        mutationFn: ({
            customDomainId,
        }: {
            customDomainId: string;
            workspaceId: string;
        }) => apiClient.delete<void>(`/custom-domains/${customDomainId}`),
        onSuccess: (_, variables) => {
            queryClient.invalidateQueries({
                queryKey: customDomainApi.byWorkspace(variables.workspaceId)
                    .queryKey,
            });
        },
    });
}

export function useCheckDomainExists() {
    return useMutation({
        mutationFn: (domain: string) =>
            apiClient.get<{ exists: boolean }>(
                `/custom-domains/check?domain=${domain}`,
            ),
    });
}

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import apiClient from "@/client/services/api";

export function useColumnPreferences(workspaceId: string, tableName: string) {
    const queryClient = useQueryClient();

    const {
        data: columnSettings,
        isLoading,
        error,
    } = useQuery({
        queryKey: ["column-preferences", workspaceId, tableName],
        queryFn: async () => {
            const response = await apiClient.get(
                `/crm/column-preferences?table=${tableName}`,
            );
            return response as { [key: string]: boolean };
        },
        enabled: !!workspaceId && !!tableName,
    });

    const updatePreferencesMutation = useMutation({
        mutationFn: async (columnSettings: { [key: string]: boolean }) => {
            return apiClient.put(`/crm/column-preferences?table=${tableName}`, {
                column_settings: columnSettings,
            });
        },
        onSuccess: () => {
            // Invalidate and refetch immediately
            queryClient.invalidateQueries({
                queryKey: ["column-preferences", workspaceId, tableName],
            });
            queryClient.refetchQueries({
                queryKey: ["column-preferences", workspaceId, tableName],
            });
        },
    });

    return {
        columnSettings: columnSettings || {},
        isLoading,
        error,
        updateColumnSettings: updatePreferencesMutation.mutateAsync,
        isUpdating: updatePreferencesMutation.isPending,
    };
}

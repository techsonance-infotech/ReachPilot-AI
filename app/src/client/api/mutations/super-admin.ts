import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { useMutation } from "@tanstack/react-query";

export function useSuperAdminChangeWorkspace() {
    return useMutation({
        mutationFn: async (workspaceId: string) => {
            return apiClient.put("/workspaces/super-admin/switch-workspace", {
                id: workspaceId,
            });
        },
        onSuccess: () => {
            // Invalidate all queries to refresh the UI
            queryClient.invalidateQueries();
        },
    });
}

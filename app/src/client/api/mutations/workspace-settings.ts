import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { WorkspaceSettingRow } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";
import { UpdateWorkspaceSettingsBody } from "@/common/models/api/workspace-settings/crud";
import { workspaceSettingsApi } from "@/client/api/query-keys/workspaceSettings";

export function useUpdateWorkspaceSettings() {
    return useMutation({
        mutationFn: async (body: UpdateWorkspaceSettingsBody) => {
            return apiClient.patch<
                WorkspaceSettingRow,
                UpdateWorkspaceSettingsBody
            >("/workspace-settings", body);
        },
        onSuccess: (workspaceSettings) => {
            queryClient.setQueryData(
                workspaceSettingsApi.current.queryKey,
                workspaceSettings,
            );
        },
    });
}

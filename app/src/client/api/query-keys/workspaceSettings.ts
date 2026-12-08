import apiClient from "@/client/services/api";
import { WorkspaceSettingRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const workspaceSettingsApi = createQueryKeys("workspaceSettings", {
    current: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceSettingRow>("/workspace-settings");
        },
    },
});

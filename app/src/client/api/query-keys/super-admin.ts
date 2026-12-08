import apiClient from "@/client/services/api";
import { WorkspaceRow, WorkspaceWithRole } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const superAdminApi = createQueryKeys("super-admin", {
    status: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<{ isSuperAdmin: boolean }>(
                "/workspaces/super-admin/status",
            );
        },
    },

    allWorkspaces: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceRow[]>(
                "/workspaces/super-admin/all-workspaces",
            );
        },
    },

    allMyWorkspaces: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceWithRole[]>(
                "/workspaces/super-admin/all-my-workspaces",
            );
        },
    },

    workspaceOwnership: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<{
                isViewingOwnWorkspace: boolean;
                currentWorkspace: {
                    id: string;
                    name: string;
                    owner: {
                        email: string;
                    };
                };
                superAdminWorkspaces: WorkspaceWithRole[];
            }>("/workspaces/super-admin/workspace-ownership");
        },
    },
});

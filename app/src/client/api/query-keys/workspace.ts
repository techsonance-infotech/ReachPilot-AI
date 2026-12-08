import apiClient from "@/client/services/api";
import { WorkspaceRow, WorkspaceWithRole } from "@reachpilot-ai/db";
import { WorkspaceUserRowWithRelationships } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const workspaceApi = createQueryKeys("workspaces", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceRow[]>("/workspaces");
        },
    },

    single: (workspaceId: string) => ({
        queryKey: [workspaceId],
        queryFn: function () {
            return apiClient.get<WorkspaceRow[]>("/workspaces");
        },
        contextQueries: {
            users: {
                queryKey: ["users"],
                queryFn: function () {
                    return apiClient.get<WorkspaceUserRowWithRelationships[]>(
                        `/workspaces/${workspaceId}/users`,
                    );
                },
            },
        },
    }),

    current: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceRow>("/workspaces/current");
        },
    },

    myWorkspaces: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<WorkspaceWithRole[]>(
                "/workspaces/my-workspaces",
            );
        },
    },
});

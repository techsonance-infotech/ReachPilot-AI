import { workspaceApi } from "@/client/api/query-keys/workspace";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import {
    WorkspaceRow,
    WorkspaceUserRowWithRelationships,
    WorkspaceRole,
} from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export function useChangeCurrentWorkspace() {
    return useMutation({
        mutationFn: async (workspaceId: string) => {
            return apiClient.put("/workspaces/current", {
                id: workspaceId,
            });
        },
        onSuccess: () => {
            // Invalidate all queries
            queryClient.invalidateQueries();
        },
    });
}

export function useCreateWorkspace() {
    return useMutation({
        mutationFn: async (workspaceName: string) => {
            return apiClient.post<WorkspaceRow>("/workspaces", {
                name: workspaceName,
            });
        },
    });
}

export function useRemoveAccessFromWorkspace() {
    return useMutation({
        mutationFn: async ({
            userId,
            workspaceId,
        }: {
            userId: string;
            workspaceId: string;
        }) => {
            return apiClient.delete(
                `/workspaces/${workspaceId}/users/${userId}`,
            );
        },
        onSuccess: (_, { userId, workspaceId }) => {
            queryClient.setQueryData(
                workspaceApi.single(workspaceId)._ctx.users.queryKey,
                (workspaceUsers: WorkspaceUserRowWithRelationships[]) =>
                    workspaceUsers.filter(
                        (workspaceUser) => workspaceUser.user_id !== userId,
                    ),
            );
        },
    });
}

export function useDeleteWorkspace() {
    return useMutation({
        mutationFn: async (workspaceId: string) => {
            return apiClient.delete(`/workspaces/${workspaceId}`);
        },
        onSuccess: () => {
            // Invalidate all queries
            queryClient.invalidateQueries();
        },
    });
}

type WorkspaceUserRoleUpdate = {
    userId: string;
    workspaceId: string;
    role: WorkspaceRole;
};

export function useUpdateUserRole() {
    return useMutation({
        mutationFn: async ({
            userId,
            workspaceId,
            ...body
        }: WorkspaceUserRoleUpdate) => {
            return apiClient.patch<WorkspaceUserRowWithRelationships>(
                `/workspaces/${workspaceId}/users/${userId}`,
                body,
            );
        },
        onMutate: ({ role, userId, workspaceId }) => {
            const previousWorkspaceUsers = queryClient.getQueryData<
                WorkspaceUserRowWithRelationships[]
            >(workspaceApi.single(workspaceId)._ctx.users.queryKey);

            queryClient.setQueryData(
                workspaceApi.single(workspaceId)._ctx.users.queryKey,
                (workspaceUsers: WorkspaceUserRowWithRelationships[]) =>
                    workspaceUsers.map((workspaceUser) => {
                        if (workspaceUser.user_id === userId) {
                            return {
                                ...workspaceUser,
                                role,
                            };
                        }

                        return workspaceUser;
                    }),
            );

            return { previousWorkspaceUsers };
        },
        onError: (_, { workspaceId }, context) => {
            if (!context) {
                return;
            }

            queryClient.setQueryData(
                workspaceApi.single(workspaceId)._ctx.users.queryKey,
                context.previousWorkspaceUsers,
            );
        },
    });
}

export function useUpdateWorkspace() {
    return useMutation({
        mutationFn: async ({
            workspaceId,
            name,
        }: {
            workspaceId: string;
            name: string;
        }) => {
            return apiClient.patch<WorkspaceRow>(`/workspaces/${workspaceId}`, {
                name,
            });
        },
        onSuccess: () => {
            // Invalidate all queries
            queryClient.invalidateQueries();
        },
    });
}

export function useUpdateOnboardingSteps() {
    return useMutation({
        mutationFn: async ({
            workspaceId,
            skipped_onboarding_steps,
            name,
        }: {
            workspaceId: string;
            skipped_onboarding_steps: string[];
            name: string;
        }) => {
            return apiClient.patch<WorkspaceRow>(`/workspaces/${workspaceId}`, {
                name,
                skipped_onboarding_steps,
            });
        },
        onSuccess: () => {
            // Invalidate all queries
            queryClient.invalidateQueries();
        },
    });
}

import { invitationApi } from "@/client/api/query-keys/invitation";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import {
    InvitationTokenParam,
    InviteUserToWorkspace,
} from "@/common/models/api/invitations/crud";
import { WorkspaceRow, InvitationRow } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export function useJoinWorkspace() {
    return useMutation({
        mutationFn: async ({ token }: InvitationTokenParam) => {
            return apiClient.post<WorkspaceRow>(
                "/workspaces/join",
                {},
                {
                    params: { token },
                },
            );
        },
    });
}

export function useInviteUserToWorkspace() {
    return useMutation({
        mutationFn: async (body: InviteUserToWorkspace) => {
            return apiClient.post<InvitationRow>(
                "/workspaces/invitations",
                body,
            );
        },
        onSuccess: (createdInvitation: InvitationRow) => {
            queryClient.setQueryData(
                invitationApi.all.queryKey,
                (invitations: InvitationRow[]) =>
                    invitations.concat(createdInvitation),
            );
        },
    });
}

export function useDeleteInvitation() {
    return useMutation({
        mutationFn: async (invitationId: string) => {
            return apiClient.delete(`/workspaces/invitations/${invitationId}`);
        },
        onSuccess: (_, invitationId) => {
            queryClient.setQueryData(
                invitationApi.all.queryKey,
                (invitations: InvitationRow[]) =>
                    invitations.filter(
                        (invitation) => invitation.id !== invitationId,
                    ),
            );
        },
    });
}

export function useResendInvitation() {
    return useMutation({
        mutationFn: async (invitationId: string) => {
            return apiClient.post<InvitationRow>(
                `/workspaces/invitations/${invitationId}/resend`,
            );
        },
        onSuccess: (updatedInvitation: InvitationRow) => {
            // Update the invitation in the cache with the new data
            queryClient.setQueryData(
                invitationApi.all.queryKey,
                (invitations: InvitationRow[]) =>
                    invitations.map((invitation) =>
                        invitation.id === updatedInvitation.id
                            ? updatedInvitation
                            : invitation,
                    ),
            );
        },
    });
}

export function useUpdateInvitation() {
    return useMutation({
        mutationFn: async (body: { role: string; id: string }) => {
            return apiClient.patch<InvitationRow>(
                `/workspaces/invitations/${body.id}`,
                body,
            );
        },
        onMutate: ({ role, id }) => {
            const previousInvitations = queryClient.getQueryData<
                InvitationRow[]
            >(invitationApi.all.queryKey);

            queryClient.setQueryData(
                invitationApi.all.queryKey,
                (invitations: InvitationRow[]) =>
                    invitations.map((invitation) => {
                        if (invitation.id === id) {
                            return {
                                ...invitation,
                                role,
                            };
                        }

                        return invitation;
                    }),
            );

            return { previousInvitations };
        },
        onError: (_, {}, context) => {
            if (!context) {
                return;
            }

            queryClient.setQueryData(
                invitationApi.all.queryKey,
                context.previousInvitations,
            );
        },
    });
}

import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import {
    GenerateSellerPersonaBody,
    SellerPersonaDeleteResponse,
    SellerPersonaUpdateBody,
    CreateSellerPersonaWithMailboxBody,
    UpdateMailBoxSellerPersonas,
    CreateMailBoxSellerPersonas,
    GenerateSellerPersonaResponse,
    UpdateLinkedinSellerPersonas,
    CreateLinkedinSellerPersonas,
    DeleteLinkedinSellerPersonas,
    GrabSellerPersonaProfilePic,
    GrabSellerPersonaProfilePicResponse,
} from "@/common/models/api/sellerPersonas/generate";
import { SellerPersonaRow } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";

export const useGenerateSellerPersona = () => {
    return useMutation({
        mutationKey: ["generate-persona"],
        mutationFn: (body: GenerateSellerPersonaBody) =>
            apiClient.post<
                GenerateSellerPersonaResponse,
                GenerateSellerPersonaBody
            >("seller-personas/generate", body),
    });
};

export const useCreateSellerPersona = () => {
    return useMutation({
        mutationFn: (body: CreateSellerPersonaWithMailboxBody) =>
            apiClient.post<
                SellerPersonaRow,
                CreateSellerPersonaWithMailboxBody
            >("/seller-personas", body),
    });
};
export const useGrabSellerPersonaProfilePic = () => {
    return useMutation({
        mutationFn: (body: GrabSellerPersonaProfilePic) =>
            apiClient.post<GrabSellerPersonaProfilePicResponse>(
                "/seller-personas/profile-pic",
                body,
            ),
    });
};

export const useUpdateSellerPersona = () => {
    return useMutation({
        mutationFn: (body: SellerPersonaUpdateBody) =>
            apiClient.patch<SellerPersonaRow, SellerPersonaUpdateBody>(
                `/seller-personas/${body.id}`,
                body,
            ),
        onSuccess: (sellerPersonas) => {
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.single(sellerPersonas.id).queryKey,
            });
        },
    });
};

export const useDeleteSellerPersona = () => {
    return useMutation({
        mutationFn: (id: string) =>
            apiClient.delete<SellerPersonaDeleteResponse, { id: string }>(
                `/seller-personas/${id}`,
            ),
        onSuccess: (_, sellerPersonaId) => {
            queryClient.setQueryData(
                sellerPersonaApi.all.queryKey,
                (sellerPersonas: SellerPersonaRow[]) => {
                    return sellerPersonas.filter(
                        (persona) => persona.id !== sellerPersonaId,
                    );
                },
            );

            queryClient.removeQueries({
                queryKey: sellerPersonaApi.single(sellerPersonaId).queryKey,
                exact: true,
            });
        },
    });
};

export const useUpdateMailboxSellerPersona = (sellerPersonaId: string) => {
    return useMutation({
        mutationFn: (body: UpdateMailBoxSellerPersonas) =>
            apiClient.put(`/seller-personas/mailbox`, body),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.single(sellerPersonaId).queryKey,
            });
        },
    });
};

export const useCreateMailboxSellerPersona = () => {
    return useMutation({
        mutationFn: (body: CreateMailBoxSellerPersonas) =>
            apiClient.post(`/seller-personas/mailbox`, body),
    });
};

export const useUpdateLinkedinSellerPersona = (
    userId?: string,
    workspaceId?: string,
) => {
    return useMutation({
        mutationFn: (body: UpdateLinkedinSellerPersonas) =>
            apiClient.put(`/seller-personas/linkedin`, body),
        onSuccess: () => {
            if (userId && workspaceId) {
                queryClient.invalidateQueries({
                    queryKey: linkedinApi.getUser(userId, workspaceId).queryKey,
                });
            }
            queryClient.invalidateQueries({
                queryKey: linkedAccountApi.all.queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.all.queryKey,
            });
        },
    });
};

export const useDeleteLinkedinSellerPersona = (
    userId?: string,
    workspaceId?: string,
) => {
    return useMutation({
        mutationFn: (body: DeleteLinkedinSellerPersonas) =>
            apiClient.delete(`/seller-personas/linkedin`, { data: body }),
        onSuccess: () => {
            if (userId && workspaceId) {
                queryClient.invalidateQueries({
                    queryKey: linkedinApi.getUser(userId, workspaceId).queryKey,
                });
            }
            queryClient.invalidateQueries({
                queryKey: linkedAccountApi.all.queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.all.queryKey,
            });
        },
    });
};

export const useCreateLinkedinSellerPersona = (
    userId?: string,
    workspaceId?: string,
) => {
    return useMutation({
        mutationFn: (body: CreateLinkedinSellerPersonas) =>
            apiClient.post(`/seller-personas/linkedin`, body),
        onSuccess: () => {
            if (userId && workspaceId) {
                queryClient.invalidateQueries({
                    queryKey: linkedinApi.getUser(userId, workspaceId).queryKey,
                });
            }
            queryClient.invalidateQueries({
                queryKey: linkedAccountApi.all.queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.all.queryKey,
            });
        },
    });
};

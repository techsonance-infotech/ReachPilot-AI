import { apiTokenApi } from "@/client/api/query-keys/apiToken";
import { queryClient } from "@/client/components/LayoutClient";
import {
    regenerateApiToken,
    createApiToken,
    deleteApiToken,
} from "@/server/components/api-tokens/database";
import { ApiTokenRow, ApiTokenInsert } from "@reachpilot-ai/db";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";

export const useRegenerateApiToken = (
    options?: UseMutationOptions<ApiTokenRow, Error, string>,
) => {
    return useMutation({
        mutationFn: (tokenId: string) => regenerateApiToken(tokenId),
        ...options,
    });
};

export const useCreateApiToken = (
    options?: UseMutationOptions<ApiTokenRow, Error, ApiTokenInsert>,
) => {
    return useMutation({
        mutationFn: (body: ApiTokenInsert) => createApiToken(body),
        onSuccess: (newToken) => {
            queryClient.setQueryData(
                apiTokenApi.all(newToken.workspace_id).queryKey,
                (oldTokens: ApiTokenRow[]) => {
                    return [newToken, ...oldTokens];
                },
            );
        },
        ...options,
    });
};

export const useDeleteApiToken = (
    options?: UseMutationOptions<{ success: boolean }, Error, string>,
) => {
    return useMutation({
        mutationFn: (tokenId: string) => deleteApiToken(tokenId),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["api-tokens"],
            });
        },
        ...options,
    });
};

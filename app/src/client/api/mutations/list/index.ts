import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { CreateListBody } from "@/common/models/api/lists/crud";
import { ListRow, ListUpdate } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";
import { listApi } from "@/client/api/query-keys/list";

export const useCreateList = () => {
    return useMutation({
        mutationFn: (body: CreateListBody) =>
            apiClient.post<ListRow, CreateListBody>("/lists", body),
    });
};

export const useUpdateList = () => {
    return useMutation({
        mutationFn: (body: ListUpdate & { id: string }) =>
            apiClient.patch<ListRow, ListUpdate & { id: string }>(
                `/lists/${body.id}`,
                body,
            ),
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: ["lists"],
            });
        },
    });
};

export const useDeleteList = () => {
    return useMutation({
        mutationFn: (id: string) => apiClient.delete(`/lists/${id}`),
        onSuccess: (_, deletedListId) => {
            // First, remove the specific list query from the cache to prevent refetching
            queryClient.removeQueries({
                queryKey: listApi.single(deletedListId).queryKey,
                exact: true,
            });

            // Then invalidate the lists collection to refresh the list
            queryClient.invalidateQueries({
                queryKey: ["lists"],
            });

            // Finally invalidate any other related queries
            queryClient.invalidateQueries({
                queryKey: ["importedContacts"],
            });
        },
    });
};

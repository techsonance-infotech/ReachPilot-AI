import apiClient from "@/client/services/api";
import { ListRowWithCount } from "@/common/models/api/lists/relationships";
import { ListRow, ListType } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const listApi = createQueryKeys("lists", {
    all: (searchText: string = "", type: ListType | "" = "") => ({
        queryKey: [searchText, type],
        queryFn: function () {
            return apiClient.get<ListRowWithCount[]>(
                `/lists?searchText=${searchText}&type=${type}`,
            );
        },
    }),

    single: (listId: string) => ({
        queryKey: [listId],
        queryFn: function () {
            return apiClient.get<ListRow>(`/lists/${listId}`);
        },
    }),
});

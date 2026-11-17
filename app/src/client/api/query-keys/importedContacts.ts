import apiClient from "@/client/services/api";
import { ImportedContactWithPageCount } from "@/common/models/api/importedContacts/relationships";
import { createQueryKeys } from "@lukemorales/query-key-factory";
import { VisitorContactWithPageCount } from "@/server/components/contactLists/database";

export const importedContactApi = createQueryKeys("importedContacts", {
    all: (listId: string, { page, pageSize, search = "" }) => ({
        queryKey: ["leadsList", listId, page, search],
        queryFn: function () {
            return apiClient.get<ImportedContactWithPageCount>(
                `/lists/${listId}/contacts?page=${page}&page_size=${pageSize}${search ? `&search=${encodeURIComponent(search)}` : ""}`,
            );
        },
    }),
});

export const visitorContactApi = createQueryKeys("visitorContacts", {
    all: (listId: string, { page, pageSize, search = "" }) => ({
        queryKey: ["visitorContactsList", listId, page, search],
        queryFn: function () {
            return apiClient.get<VisitorContactWithPageCount>(
                `/lists/${listId}/visitor-contacts?page=${page}&page_size=${pageSize}${search ? `&search=${encodeURIComponent(search)}` : ""}`,
            );
        },
    }),
});

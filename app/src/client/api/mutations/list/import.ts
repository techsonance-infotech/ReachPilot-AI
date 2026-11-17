import apiClient from "@/client/services/api";
import {
    ImportContactsBody,
    ImportDomainsBody,
} from "@/common/models/api/lists/crud";
import { useMutation } from "@tanstack/react-query";

export function useImportDomains() {
    return useMutation({
        mutationFn: (body: ImportDomainsBody & { listId: string }) =>
            apiClient.post(`/lists/${body.listId}/domains/import`, body),
    });
}

export function useImportContacts() {
    return useMutation({
        mutationFn: (body: ImportContactsBody & { listId: string }) =>
            apiClient.post(`/lists/${body.listId}/contacts/import`, body),
    });
}

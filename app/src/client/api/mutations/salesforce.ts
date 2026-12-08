import apiClient from "@/client/services/api";
import { SalesforceAuthRow, SalesforceAuthUpdate } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export const useSyncSalesforceData = () => {
    return useMutation({
        mutationFn: () => apiClient.post("/salesforce/sync"),
    });
};

export const useUpdateSalesforceAuth = () =>
    useMutation({
        mutationFn: (salesforceAuth: SalesforceAuthUpdate) =>
            apiClient.patch<SalesforceAuthRow>(`/salesforce`, salesforceAuth),
    });

export const useLogoutSalesforce = () =>
    useMutation({
        mutationFn: () => apiClient.delete(`/salesforce`),
    });

import apiClient from "@/client/services/api";
import { HubspotAuthRow, HubspotAuthUpdate } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export const useSyncHubspotData = () => {
    return useMutation({
        mutationFn: () => apiClient.post("/hubspot/sync"),
    });
};

export const useUpdateHubspotAuth = () =>
    useMutation({
        mutationFn: (hubspotAuth: HubspotAuthUpdate) =>
            apiClient.patch<HubspotAuthRow>(`/hubspot`, hubspotAuth),
    });

export const useLogoutHubspot = () =>
    useMutation({
        mutationFn: () => apiClient.delete(`/hubspot`),
    });

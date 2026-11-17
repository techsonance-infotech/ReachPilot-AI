import apiClient from "@/client/services/api";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export interface LinkedInCreditsResponse {
    campaignId: string;
    workspace_id: string;
    subscription_id: string;
    liEmail?: string;
    linkedin_credits: {
        campaigns: {
            allocated: number;
            used: number;
            remaining: number;
        };
        seats: {
            allocated: number;
            used: number;
            remaining: number;
        };
        connects_per_day: {
            allocated: number;
            used: number;
            remaining: number;
        };
        messages_per_day: {
            allocated: number;
            used: number;
            remaining: number;
        };
        interacts_per_day: {
            allocated: number;
            used: number;
            remaining: number;
        };
        follows_per_day: {
            allocated: number;
            used: number;
            remaining: number;
        };
        leadsearch_per_day: {
            allocated: number;
            used: number;
            remaining: number;
        };
        lead_credits: {
            allocated: number;
            used: number;
            remaining: number;
        };
    };
}

export const linkedinCreditsApi = createQueryKeys("linkedinCredits", {
    usage: (params: {
        workspaceId: string;
        campaignId: string;
        liEmail?: string;
    }) => ({
        queryKey: [params.workspaceId, params.campaignId, params.liEmail],
        queryFn: () =>
            apiClient.post<LinkedInCreditsResponse>(
                "/linkedin-credits/usage",
                params,
            ),
    }),
});

import apiClient from "@/client/services/api";
import { createQueryKeys } from "@lukemorales/query-key-factory";

type RawLinkedinCredits = {
    linkedin_campaigns: number;
    linkedin_seats: number;
    linkedin_connects_per_day: number;
    linkedin_messages_per_day: number;
    linkedin_interacts_per_day: number;
    linkedin_follows_per_day: number;
    linkedin_leadsearch_per_day: number;
    linkedin_lead_credits: number;
};

export const subscriptionLinkedinCreditsApi = createQueryKeys(
    "subscriptionLinkedinCredits",
    {
        workspace: (workspaceId: string) => ({
            queryKey: [workspaceId],
            queryFn: function () {
                return apiClient.get<RawLinkedinCredits>(
                    `/subscriptions/${workspaceId}/linkedin-credits`,
                );
            },
        }),
    },
);

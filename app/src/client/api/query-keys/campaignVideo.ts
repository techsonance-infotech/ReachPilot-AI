import apiClient from "@/client/services/api";
import { CampaignVideoWithRelationships } from "@instasdr/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const campaignVideoApi = createQueryKeys("campaignVideos", {
    single: (campaignVideoId: string) => ({
        queryKey: [campaignVideoId],
        queryFn: function () {
            return apiClient.get<CampaignVideoWithRelationships>(
                `/campaign-videos/${campaignVideoId}`,
            );
        },
    }),
});

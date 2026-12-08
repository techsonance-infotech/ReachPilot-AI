import apiClient from "@/client/services/api";
import { VideoLandingPageApiResponse } from "@/common/models/api/video-landing-page-settings/types";
import { VideoLandingPageSettingsRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const videoLandingPageApi = createQueryKeys("videoLandingPages", {
    all: (pagination?: { page?: number; limit?: number }) => ({
        queryKey: [
            "videoLandingPages",
            pagination
                ? { page: pagination?.page, limit: pagination?.limit }
                : undefined,
        ],
        queryFn: function () {
            return apiClient.get<VideoLandingPageApiResponse>(
                "/video-landing-page-settings",
                {
                    params: {
                        page: pagination?.page,
                        limit: pagination?.limit,
                    },
                },
            );
        },
    }),
    single: (videoLandingPageId: string) => ({
        queryKey: [videoLandingPageId],
        queryFn: function () {
            return apiClient.get<VideoLandingPageSettingsRow>(
                `/video-landing-page-settings/${videoLandingPageId}`,
            );
        },
    }),
});

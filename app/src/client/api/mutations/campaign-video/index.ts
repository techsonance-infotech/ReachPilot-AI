import apiClient from "@/client/services/api";
import { useMutation } from "@tanstack/react-query";
import {
    CampaignVideoInsert,
    CampaignVideoRow,
    CampaignVideoUpdate,
} from "@reachpilot-ai/db";

export function useCreateCampaignVideo() {
    return useMutation({
        mutationFn: (body: CampaignVideoInsert & { campaign_id: string }) =>
            apiClient.post<CampaignVideoRow>("/campaign-videos", body),
    });
}

export function useUpdateCampaignVideo() {
    return useMutation({
        mutationFn: (body: CampaignVideoUpdate & { id: string }) =>
            apiClient.patch<CampaignVideoRow>(
                `/campaign-videos/${body.id}`,
                body,
            ),
    });
}

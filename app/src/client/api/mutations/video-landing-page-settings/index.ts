import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { useMutation } from "@tanstack/react-query";
import { VideoLandingPageType } from "@/common/models/api/video-landing-page-settings/types";
import {
    CreateVideoLandingPageSettingsBody,
    UpdateVideoLandingPageSettingsBody,
} from "@/common/models/api/video-landing-page-settings/types";
import { videoLandingPageApi } from "@/client/api/query-keys/video-landing-page-settings";
import { VideoLandingPageSettingsRow } from "@reachpilot-ai/db";

export function useCreateVideoLandingSetting() {
    return useMutation({
        mutationFn: (data: CreateVideoLandingPageSettingsBody) =>
            apiClient.post<VideoLandingPageSettingsRow>(
                "/video-landing-page-settings",
                data,
            ),
        onSuccess: (newSetting) => {
            queryClient.setQueryData(
                videoLandingPageApi.single(newSetting.id).queryKey,
                newSetting,
            );
            queryClient.invalidateQueries({
                queryKey: videoLandingPageApi.all().queryKey,
            });
        },
    });
}

export function useUpdateVideoLandingSetting() {
    return useMutation({
        mutationFn: ({
            id,
            ...data
        }: UpdateVideoLandingPageSettingsBody & { id: string }) =>
            apiClient.put<VideoLandingPageSettingsRow>(
                `/video-landing-page-settings/${id}`,
                data,
            ),
        onSuccess: (updatedSetting) => {
            queryClient.setQueryData(
                videoLandingPageApi.single(updatedSetting.id).queryKey,
                updatedSetting,
            );
            queryClient.invalidateQueries({
                queryKey: videoLandingPageApi.all().queryKey,
            });
        },
    });
}

export function useDeleteVideoLandingSetting() {
    return useMutation({
        mutationFn: (id: string) =>
            apiClient.delete<VideoLandingPageType>(
                `/video-landing-page-settings/${id}`,
            ),
        onSuccess: (_, id) => {
            queryClient.removeQueries({
                queryKey: videoLandingPageApi.single(id).queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: videoLandingPageApi.all().queryKey,
            });
        },
    });
}

export const useUploadImageFile = () => {
    return useMutation<
        { url: string },
        Error,
        { imageType: string; file: File }
    >({
        mutationFn: async ({ imageType, file }) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("imageType", imageType);

            return await apiClient.post<{ url: string }>(
                `/video-landing-page-settings/upload`,
                formData,
            );
        },
    });
};

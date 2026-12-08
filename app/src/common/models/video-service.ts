import { z } from "zod";
import { videoJobStatus } from "@reachpilot-ai/db";

export const videoJobLeadInfo = z.object({
    email: z.string(),
    websiteUrl: z.string(),
    bannerMsg: z.string(),
    video_status: videoJobStatus,
    campaign_id: z.string(),
    workspace_id: z.string(),
    banner_text: z.string(),
    title: z.string(),
    priority: z.string(),
});
export type VideoJobLeadInfo = z.infer<typeof videoJobLeadInfo>;

export const videoJobDetails = z.object({
    jobTaskId: z.string(),
    email: z.string(),
    outputVideoS3Url: z.string().nullable(),
    outputGifS3Url: z.string().nullable(),
    startTime: z.string().nullable(),
    endTime: z.string().nullable(),
    status: videoJobStatus,
    error: z.string().nullable(),
});
export type VideoJobDetails = z.infer<typeof videoJobDetails>;

export const startVideoGenerationJobBody = z.object({
    requestId: z.string(),
    appVideoUrl: z.string(),
    userVideoUrl: z.string(),
    leads: z.array(videoJobLeadInfo),
});
export type StartVideoGenerationJobBody = z.infer<
    typeof startVideoGenerationJobBody
>;

export const videoGenerationJobResponse = z.object({
    jobId: z.string(),
    requestId: z.string(),
    startTime: z.string(),
    endTime: z.string().nullable(),
    status: videoJobStatus,
    details: z.array(videoJobDetails),
});
export type VideoGenerationJobResponse = z.infer<
    typeof videoGenerationJobResponse
>;

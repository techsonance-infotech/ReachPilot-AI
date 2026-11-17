import { z } from "zod";

export const jobStatus = z.enum([
    "NOT_STARTED",
    "PROCESSING",
    "SUCCESS",
    "ERROR",
    "PARTIAL_SUCCESS",
    "RETRYING",
    "TIMEOUT",
]);
export type JobStatus = z.infer<typeof jobStatus>;

export const leadTargetsSchema = z.object({
    email: z.string(),
    websiteUrl: z.string(),
    bannerMsg: z.string(),
});

export type LeadTargets = z.infer<typeof leadTargetsSchema>;

export const generateVideosInputSchema = z.object({
    requestId: z.string(),
    appVideoUrl: z.string(),
    userVideoUrl: z.string(),
    leads: z.array(leadTargetsSchema),
    priority: z.string(),
});

export type GenerateVideosInput = z.infer<typeof generateVideosInputSchema>;

export const jobStatusResponseSchema = z.object({
    jobId: z.string(),
    requestId: z.string(),
    startTime: z.string(),
    endTime: z.string(),
    status: z.string(),
    error: z.string().optional(),
    priority: z.string().optional(),
});

export type JobStatusResponse = z.infer<typeof jobStatusResponseSchema>;

export const jobDetailsResponseSchema = z.object({
    jobTaskId: z.string(),
    email: z.string(),
    outputVideoS3Url: z.string().optional(),
    outputGifS3Url: z.string().optional(),
    startTime: z.string().optional(),
    endTime: z.string().optional(),
    error: z.string().optional(),
    status: z.string(),
});

export type JobDetailsResponse = z.infer<typeof jobDetailsResponseSchema>;

export const videoRequestMsgBodySchema = z.object({
    jobId: z.string(),
    requestId: z.string(),
    appVideoUrl: z.string(),
    userVideoUrl: z.string(),
    email: z.string(),
    websiteUrl: z.string(),
    bannerMsg: z.string(),
});

export type VideoRequestMsgBody = z.infer<typeof videoRequestMsgBodySchema>;

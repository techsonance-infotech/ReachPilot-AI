import { videoGenerationJobResponse } from "@/common/models/video-service";
import { z } from "zod";

export const getVideoJobStatusResponse = videoGenerationJobResponse.pick({
    details: true,
});

export type GetVideoJobStatusResponse = z.infer<
    typeof getVideoJobStatusResponse
>;

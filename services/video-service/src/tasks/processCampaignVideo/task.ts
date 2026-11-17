import { task } from "@/utils/tasks";
import { z } from "zod";
import { getCampaignVideo } from "@/tasks/processCampaignVideo/database";
import { processCampaignVideoMessage } from "@/tasks/processCampaignVideo/controller";
import { jobStatus } from "@/models/jobs";

export const processCampaignVideoPayload = z.object({
    campaignVideoId: z.string(),
});
export type ProcessCampaignVideoPayload = z.infer<
    typeof processCampaignVideoPayload
>;

export const processCampaignVideoTask = task(
    { body: processCampaignVideoPayload },
    async function (payload, { logger }) {
        const campaignVideo = await getCampaignVideo(payload.campaignVideoId);
        if (!campaignVideo) {
            logger.error("Campaign video not found", {
                campaignVideoId: payload.campaignVideoId,
            });
            return;
        }
        // TODO: Add "QUEUED" status
        if (campaignVideo.video_status !== jobStatus.Values.PROCESSING) {
            logger.warn("Campaign video is not processing", {
                campaignVideoId: payload.campaignVideoId,
            });
            return;
        }
        await processCampaignVideoMessage(campaignVideo);
    },
);

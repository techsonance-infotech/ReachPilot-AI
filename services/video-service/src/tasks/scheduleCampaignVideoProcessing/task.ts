import { task } from "@/utils/tasks";
import { getProcessingCampaignVideos } from "@/tasks/scheduleCampaignVideoProcessing/database";
import { JobTypes } from "@/workers";

export const scheduleCampaignVideoProcessingTask = task(
    {},
    async (_, { logger, jobHelpers }) => {
        const campaignVideos = await getProcessingCampaignVideos();

        for (const campaignVideo of campaignVideos) {
            if (!campaignVideo.campaign_id) {
                logger.warn("Campaign video has no campaign id", {
                    campaignVideo,
                });
                continue;
            }

            await jobHelpers.addJob(
                JobTypes.ProcessCampaignVideo,
                {
                    campaignVideoId: campaignVideo.id,
                },
                {
                    jobKey: campaignVideo.id,
                    jobKeyMode: "unsafe_dedupe",
                },
            );
        }
    },
);

import { getCampaignById } from "@/components/launcher/database";
import { task } from "@/utils/tasks";
import { isVideoCampaign } from "@/tasks/base.task";
import { processJob } from "@/tasks/submitVideoBatch/controller";
import { z } from "zod";
import { scheduleEmailGenerationTask } from "@/tasks/enrichLeads/controller";
import { isIntentCampaign, isLinkedInCampaignType } from "@reachpilot-ai/db";

export const submitVideoBatchPayload = z.object({
    campaignId: z.string(),
});
export type SubmitVideoBatchPayload = z.infer<typeof submitVideoBatchPayload>;

export const submitVideoBatchTask = task(
    { body: submitVideoBatchPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            campaignId: payload.campaignId,
        });
        log.info("Submitting request to generate campaign videos");

        const campaign = await getCampaignById(payload.campaignId);
        if (!campaign) {
            log.error("Campaign not found");
            return;
        }

        if (isIntentCampaign(campaign.type)) {
            log.info("Skipping legacy submitVideoBatchTask for intent campaign");
            return;
        }

        if (!isVideoCampaign(campaign)) {
            log.info("Not a video campaign", {
                pitch_video_url: campaign.pitch_video_url,
                intro_video_url: campaign.intro_video_url,
            });
            return;
        }

        await processJob(campaign, logger);
        if (!isLinkedInCampaignType(campaign.type)) {
            await scheduleEmailGenerationTask(campaign);
        }
    },
);

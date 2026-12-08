import { z } from "zod";
import { getCampaignById } from "@/components/launcher/database";
import { task } from "@/utils/tasks";
import {
    generateLeadsForCampaign,
    scheduleCampaignEnrichment,
} from "@/tasks/generateCampaignLeads/controller";
import {
    CampaignRow,
    campaignType,
    isIntentCampaign,
    isLinkedInCampaignType,
} from "@reachpilot-ai/db";
import {
    scheduleEmailGenerationTask,
    scheduleVideoGenerationTask,
} from "@/tasks/enrichLeads/controller";
import { isVideoCampaign } from "@/tasks/base.task";

const generateCampaignLeadsPayload = z.object({
    campaignId: z.string(),
});

export const generateCampaignLeadsTask = task(
    { body: generateCampaignLeadsPayload },
    async function (payload, { logger }) {
        const campaignId = payload.campaignId;

        const campaign = await getCampaignById(campaignId);
        if (!campaign) {
            logger.error("Campaign not found", {
                campaignId,
            });
            return;
        }

        if (isIntentCampaign(campaign.type)) {
            logger.info(
                "Skipping legacy generateCampaignLeadsTask for intent campaign",
                { campaignId },
            );
            return;
        }

        await generateLeadsForCampaign(campaign, logger);
        await queueNextTask(campaign);
    },
);

async function queueNextTask(campaign: CampaignRow) {
    if (campaign.type === campaignType.Values["Existing leads"]) {
        if (isVideoCampaign(campaign)) {
            await scheduleVideoGenerationTask(campaign);
        } else {
            await scheduleEmailGenerationTask(campaign);
        }
    } else if (!isLinkedInCampaignType(campaign.type)) {
        await scheduleCampaignEnrichment(campaign);
    }
}

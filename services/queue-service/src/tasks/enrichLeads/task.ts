import {
    getAllRunningCampaigns,
    getCampaignById,
} from "@/components/launcher/database";
import { z } from "zod";
import { task } from "@/utils/tasks";
import {
    enrichLeadsForCampaign,
    scheduleEmailGenerationTask,
    scheduleVideoGenerationTask,
} from "@/tasks/enrichLeads/controller";
import { splitIntoChunks } from "@/utils/array";
import { isVideoCampaign } from "@/tasks/base.task";
import { isIntentCampaign, isLinkedInCampaignType } from "@reachpilot-ai/db";

const enrichLeadsPayload = z.object({
    campaignId: z.string().optional(),
});

export const enrichLeadsTask = task(
    {
        body: enrichLeadsPayload,
    },
    async function (payload, { logger }) {
        const campaignId = payload.campaignId;
        if (campaignId) {
            const campaign = await getCampaignById(campaignId);
            if (!campaign) {
                logger.error("Campaign not found", {
                    campaignId,
                });
                return;
            }
            if (isIntentCampaign(campaign.type)) {
                logger.info(
                    "Skipping legacy enrichLeadsTask for intent campaign",
                    { campaignId },
                );
                return;
            }
            if (!isLinkedInCampaignType(campaign.type)) {
                await enrichLeadsForCampaign(campaign, logger);
            }

            if (isVideoCampaign(campaign)) {
                await scheduleVideoGenerationTask(campaign);
                return;
            }
            if (!isLinkedInCampaignType(campaign.type)) {
                await scheduleEmailGenerationTask(campaign);
            }
            return;
        }

        const campaigns = await getAllRunningCampaigns();
        logger.info(`Retrieved ${campaigns.length} active campaigns`);

        const campaignChunks = splitIntoChunks(campaigns, 5);
        for (const campaignChunk of campaignChunks) {
            await Promise.allSettled(
                campaignChunk.map(async (campaign) => {
                    if (isIntentCampaign(campaign.type)) {
                        return;
                    }
                    if (!isLinkedInCampaignType(campaign.type)) {
                        await enrichLeadsForCampaign(campaign, logger);
                    }

                    if (isVideoCampaign(campaign)) {
                        await scheduleVideoGenerationTask(campaign);
                        return;
                    }
                    if (!isLinkedInCampaignType(campaign.type)) {
                        await scheduleEmailGenerationTask(campaign);
                    }
                }),
            );
        }
    },
);

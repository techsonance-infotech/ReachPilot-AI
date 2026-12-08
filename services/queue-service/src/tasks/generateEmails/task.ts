import {
    getAllRunningCampaigns,
    getCampaignById,
} from "@/components/launcher/database";
import { generateEmailsForCampaign } from "@/tasks/generateEmails/controller";
import { task } from "@/utils/tasks";
import { isIntentCampaign } from "@reachpilot-ai/db";
import { z } from "zod";

const generateEmailsPayload = z.object({
    campaignId: z.string().optional(),
});

export const generateEmailsTask = task(
    {
        body: generateEmailsPayload,
    },
    async function (payload, { logger }) {
        if (payload.campaignId) {
            const campaign = await getCampaignById(payload.campaignId, logger);
            if (!campaign) {
                logger.error("Campaign not found", {
                    campaignId: payload.campaignId,
                });

                return;
            }

            if (isIntentCampaign(campaign.type)) {
                logger.info(
                    "Skipping legacy generateEmailsTask for intent campaign",
                    { campaignId: campaign.id },
                );
                return;
            }

            await generateEmailsForCampaign(campaign, logger);

            return;
        }

        const campaigns = await getAllRunningCampaigns();
        for (const campaign of campaigns) {
            if (isIntentCampaign(campaign.type)) {
                continue;
            }
            await generateEmailsForCampaign(campaign, logger);
        }
    },
);

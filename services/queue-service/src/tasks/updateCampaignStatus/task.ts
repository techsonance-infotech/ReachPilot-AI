import { processCampaigns } from "@/tasks/updateCampaignStatus/controller";
import { task } from "@/utils/tasks";

export const updateCampaignStatus = task({}, async function (_, { logger }) {
    await processCampaigns(logger);
});

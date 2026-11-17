import { z } from "zod";
import { task } from "@/utils/tasks";
import { addLeadsToExistingCampaignController } from "./controller";

const addLeadsToExistingCampaignPayload = z.object({
    campaignId: z.string(),
    leadSource: z.enum(["CSV", "ABM"]),
    listId: z.string().optional(),
    domainListId: z.string().optional(),
    excludeDomainListId: z.string().optional(),
});

export const addLeadsToExistingCampaignTask = task(
    { body: addLeadsToExistingCampaignPayload },
    async function (payload, { logger }) {
        await addLeadsToExistingCampaignController(payload, logger);
    },
);

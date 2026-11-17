import { z } from "zod";
import { task } from "@/utils/tasks";
import { addContactToCampaign } from "./controller";

const addContactToCampaignPayload = z.object({
    campaignId: z.string(),
    contactId: z.string(),
    workspaceId: z.string(),
    delayMs: z.number().optional(),
});

export const addContactToCampaignTask = task(
    { body: addContactToCampaignPayload },
    async function (payload, { logger }) {
        const { campaignId, contactId, workspaceId, delayMs } = payload;

        logger.info("Adding contact to campaign", {
            campaignId,
            contactId,
            workspaceId,
            delayMs,
        });

        try {
            await addContactToCampaign(
                campaignId,
                contactId,
                workspaceId,
                delayMs,
                logger,
            );
            logger.info("Successfully added contact to campaign", {
                campaignId,
                contactId,
                delayMs,
            });
        } catch (error) {
            logger.error("Failed to add contact to campaign", {
                campaignId,
                contactId,
                delayMs,
                error,
            });
            throw error;
        }
    },
);

// Keep the old task name for backward compatibility
export const addContactToTriggerCampaignTask = addContactToCampaignTask;

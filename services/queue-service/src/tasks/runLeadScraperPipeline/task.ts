import { z } from "zod";
import config from "@/config";
import { runPipelineForWorkspace } from "@/lead-scraper";
import { task } from "@/utils/tasks";

const pipelinePayloadSchema = z.object({
    workspaceId: z.string().uuid().optional(),
    triggerType: z.enum(["cron", "manual"]).default("cron"),
    batchSize: z.number().int().positive().max(20).optional(),
    maxBatches: z.number().int().positive().max(50).optional(),
});

export const runLeadScraperPipelineTask = task(
    { body: pipelinePayloadSchema },
    async (payload, { logger }) => {
        const triggerType = payload.triggerType ?? "cron";

        if (triggerType === "cron" && !config.scraper.enabled) {
            logger.debug(
                "Scheduled lead scraper pipeline skipped because SCRAPER_ENABLED is false",
            );
            return;
        }

        const workspaceId = payload.workspaceId || config.scraper.workspaceId;
        if (!workspaceId) {
            logger.warn(
                "Lead scraper pipeline skipped: no workspaceId provided and SCRAPER_WORKSPACE_ID is unset",
            );
            return;
        }

        await runPipelineForWorkspace({
            workspaceId,
            triggerType,
            batchSize: payload.batchSize ?? 5,
            maxBatches: payload.maxBatches ?? 5,
        });
    },
);

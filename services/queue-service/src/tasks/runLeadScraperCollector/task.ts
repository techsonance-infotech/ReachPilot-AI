import { z } from "zod";
import config from "@/config";
import {
    runCollectorForWorkspace,
    runPipelineForWorkspace,
} from "@/lead-scraper";
import { JobTypes } from "@/models/jobs";
import { task } from "@/utils/tasks";

const collectorPayloadSchema = z.object({
    source: z.enum(["all", "product_hunt", "techcrunch", "hacker_news"]),
    workspaceId: z.string().uuid().optional(),
    triggerType: z.enum(["cron", "manual"]).default("cron"),
    streams: z
        .array(z.enum(["seeking_freelancer", "who_is_hiring", "show_hn"]))
        .optional(),
    windowDays: z.number().int().positive().max(60).optional(),
    maxItems: z.number().int().positive().max(500).optional(),
    runPipelineNow: z.boolean().default(true),
});

export const runLeadScraperCollectorTask = task(
    { body: collectorPayloadSchema },
    async (payload, { jobHelpers, logger }) => {
        const triggerType = payload.triggerType ?? "cron";

        if (triggerType === "cron" && !config.scraper.enabled) {
            logger.debug(
                "Scheduled lead scraper skipped because SCRAPER_ENABLED is false",
                { source: payload.source },
            );
            return;
        }

        const workspaceId = payload.workspaceId || config.scraper.workspaceId;
        if (!workspaceId) {
            logger.warn(
                "Lead scraper collector skipped: no workspaceId provided and SCRAPER_WORKSPACE_ID is unset",
                { source: payload.source },
            );
            return;
        }

        const sources: Array<"techcrunch" | "hacker_news" | "product_hunt"> =
            payload.source === "all"
                ? ["techcrunch", "hacker_news", "product_hunt"]
                : [payload.source];

        let totalNewItems = 0;

        for (const source of sources) {
            try {
                const summary = await runCollectorForWorkspace({
                    workspaceId,
                    source,
                    triggerType,
                    options: {
                        streams:
                            source === "hacker_news"
                                ? payload.streams
                                : undefined,
                        windowDays: payload.windowDays,
                        maxItems: payload.maxItems,
                    },
                });
                totalNewItems += summary.itemsNew;
            } catch (error) {
                // In "all" manual mode, continue remaining sources even if one (e.g. missing PH token) fails
                if (payload.source !== "all") {
                    throw error;
                }
                logger.warn("Collector source failed during multi-source run", {
                    source,
                    error:
                        error instanceof Error ? error.message : String(error),
                });
            }
        }

        if (payload.runPipelineNow && (totalNewItems > 0 || triggerType === "manual")) {
            if (triggerType === "manual") {
                await runPipelineForWorkspace({
                    workspaceId,
                    triggerType: "manual",
                });
            } else {
                await jobHelpers.addJob(
                    JobTypes.RunLeadScraperPipeline,
                    { workspaceId, triggerType: "cron" },
                    {
                        queueName: `${JobTypes.RunLeadScraperPipeline}-${workspaceId}`,
                        jobKey: `${JobTypes.RunLeadScraperPipeline}-${workspaceId}`,
                    },
                );
            }
        }
    },
);

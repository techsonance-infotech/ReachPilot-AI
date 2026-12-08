import { z } from "zod";
import { route } from "@/server/utils/routes";
import { triggerInstantScrape } from "@/server/components/scraper/controller";

const triggerBodySchema = z.object({
    mode: z.enum(["collect_and_process", "pipeline_only"]).optional(),
    source: z
        .enum(["all", "product_hunt", "techcrunch", "hacker_news"])
        .optional(),
    streams: z
        .array(z.enum(["seeking_freelancer", "who_is_hiring", "show_hn"]))
        .optional(),
    windowDays: z.number().int().positive().max(60).optional(),
    maxItems: z.number().int().positive().max(200).optional(),
    runPipelineNow: z.boolean().optional(),
});

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: triggerBodySchema,
    },
    async function ({ workspace, body }) {
        return triggerInstantScrape(workspace.id, body);
    },
);

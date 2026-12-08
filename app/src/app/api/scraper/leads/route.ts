import { z } from "zod";
import { route } from "@/server/utils/routes";
import { listScraperLeads } from "@/server/components/scraper/controller";

const listSearchParamsSchema = z.object({
    tier: z.enum(["A", "B", "C"]).nullable().optional(),
    source: z
        .enum(["product_hunt", "techcrunch", "hacker_news"])
        .nullable()
        .optional(),
    status: z
        .enum(["active", "new", "ready", "queued", "sent", "replied", "skip"])
        .nullable()
        .optional(),
    funded: z.enum(["true", "false"]).nullable().optional(),
    hasEmail: z.enum(["true", "false"]).nullable().optional(),
    minScore: z.coerce.number().int().min(0).max(100).nullable().optional(),
    search: z.string().nullable().optional(),
    page: z.coerce.number().int().min(1).nullable().optional(),
    limit: z.coerce.number().int().min(1).max(100).nullable().optional(),
});

type SearchParamKeys =
    | "tier"
    | "source"
    | "status"
    | "funded"
    | "hasEmail"
    | "minScore"
    | "search"
    | "page"
    | "limit";

export const GET = route<never, never, SearchParamKeys>(
    {
        auth: "required",
        searchParams: listSearchParamsSchema,
    },
    async function ({ workspace, searchParams }) {
        const parsed = listSearchParamsSchema.parse(searchParams);
        return listScraperLeads(workspace.id, {
            tier: parsed.tier ?? undefined,
            source: parsed.source ?? undefined,
            status: parsed.status ?? undefined,
            funded: parsed.funded === "true" ? true : undefined,
            hasEmail: parsed.hasEmail === "true" ? true : undefined,
            minScore: parsed.minScore ?? undefined,
            search: parsed.search ?? undefined,
            page: parsed.page ?? undefined,
            limit: parsed.limit ?? undefined,
        });
    },
);

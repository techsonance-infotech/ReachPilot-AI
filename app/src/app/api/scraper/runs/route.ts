import { route } from "@/server/utils/routes";
import { getScraperRunsAndQueueStatus } from "@/server/components/scraper/controller";

export const dynamic = "force-dynamic";

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        return getScraperRunsAndQueueStatus(workspace.id);
    },
);

import { z } from "zod";
import { route } from "@/server/utils/routes";
import { pushScraperLeadsToCampaign } from "@/server/components/scraper/controller";

const pushBodySchema = z.object({
    leadIds: z.array(z.string().uuid()).min(1),
    campaignId: z.string().uuid(),
    buyerPersonaName: z.string().optional(),
});

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: pushBodySchema,
    },
    async function ({ workspace, body }) {
        return pushScraperLeadsToCampaign(workspace.id, body);
    },
);

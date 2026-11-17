import { z } from "zod";

export const launchCampaignMessage = z.object({
    campaign_id: z.string(),
});

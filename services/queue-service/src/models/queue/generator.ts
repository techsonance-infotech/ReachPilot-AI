import { z } from "zod";

export const generateCampaignMessage = z.object({
    campaignId: z
        .string()
        .describe("The identifier for the campaign to generate"),
});
export type GenerateCampaignMessage = z.infer<typeof generateCampaignMessage>;

import { salesforceCampaignRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const salesforceCampaignRowWithCount = salesforceCampaignRow.extend({
    count: z.number(),
});

export type SalesforceCampaignRowWithCount = z.infer<
    typeof salesforceCampaignRowWithCount
>;

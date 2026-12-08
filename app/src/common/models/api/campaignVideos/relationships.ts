import { campaignVideoRow, contactRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const campaignVideoRowWithRelationships = campaignVideoRow.extend({
    contacts: contactRow,
});
export type CampaignVideoWithRelationships = z.infer<
    typeof campaignVideoRowWithRelationships
>;

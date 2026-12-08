import { salesforceCampaignMemberRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const salesforceCampaignMembersRowsWithCount = z.object({
    campaignMembers: z.array(salesforceCampaignMemberRow),
    count: z.number(),
});

export type SalesforceCampaignMembersRowsWithCount = z.infer<
    typeof salesforceCampaignMembersRowsWithCount
>;

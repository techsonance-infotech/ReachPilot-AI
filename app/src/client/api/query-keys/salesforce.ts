import apiClient from "@/client/services/api";
import { SalesforceCampaignRowWithCount } from "@/common/models/api/salesforceCampaigns/relationships";
import { SalesforceCampaignMembersRowsWithCount } from "@/common/models/api/salesforceCampaignMembers/relationships";
import { SalesforceAuthRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const salesforceApi = createQueryKeys("salesforce", {
    auth: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<SalesforceAuthRow | null>("/salesforce");
        },
    },
    campaigns: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<SalesforceCampaignRowWithCount[]>(
                "/salesforce/campaigns",
            );
        },
    },
    campaignMembers: (campaignId: string, { page, pageSize, search }) => ({
        queryKey: [campaignId, page, search],
        queryFn: function () {
            return apiClient.get<SalesforceCampaignMembersRowsWithCount>(
                `/salesforce/campaigns/${campaignId}/campaign_members`,
                {
                    params: {
                        page,
                        page_size: pageSize,
                        search,
                    },
                },
            );
        },
    }),
});

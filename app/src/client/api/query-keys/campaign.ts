import apiClient from "@/client/services/api";
import {
    CampaignRowWithRelationships,
    CampaignRowWithContacts,
} from "@/common/models/api/campaigns/relationships";
import {
    CampaignRowWithSellerPersonas,
    CampaignRowLightweight,
    EmailPromptCardRow,
} from "@reachpilot-ai/db";
import { SellerPersonaRow } from "@reachpilot-ai/db";
import {
    CampaignRow,
    CampaignWithStats,
    EnhancedCampaignWithStats,
} from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";
import { QueryClient } from "@tanstack/react-query";

export const campaignApi = createQueryKeys("campaigns", {
    all: (options?: { excludeDrafts?: boolean; lightweight?: boolean }) => ({
        queryKey: [
            "allCampaignList",
            options?.lightweight ? "lightweight" : "full",
        ],
        queryFn: function () {
            const params = new URLSearchParams();

            if (options?.excludeDrafts) {
                params.set("excludeDrafts", options?.excludeDrafts.toString());
            }
            if (options?.lightweight) {
                params.set("lightweight", options?.lightweight.toString());
            }
            const query = params.toString();
            return apiClient.get<
                CampaignRowWithSellerPersonas[] | CampaignRowLightweight[]
            >(`/campaigns${query ? `?${query}` : ""}`);
        },
    }),
    withStats: {
        queryKey: ["campaignsWithStats"],
        queryFn: function () {
            return apiClient.get<CampaignWithStats[]>(
                "/campaigns/campaignwithstats",
            );
        },
    },
    enhancedStats: {
        queryKey: ["enhancedCampaignsWithStats"],
        queryFn: function () {
            return apiClient.get<EnhancedCampaignWithStats[]>(
                "/campaigns/enhanced-stats",
            );
        },
    },
    single: (campaignId: string) => ({
        queryKey: [campaignId],
        queryFn: function () {
            return apiClient.get<CampaignRowWithRelationships>(
                `/campaigns/${campaignId}`,
            );
        },
        contextQueries: {
            sellerPersona: {
                queryKey: null,
                queryFn: function () {
                    return apiClient.get<SellerPersonaRow[]>(
                        `/campaigns/${campaignId}/seller-personas`,
                    );
                },
            },

            contacts: ({ pageSize, page, sentiments }) => {
                return {
                    queryKey: ["contacts", pageSize, page, sentiments],
                    queryFn: function () {
                        return apiClient.get<CampaignRowWithContacts>(
                            `/campaigns/${campaignId}/contacts?sentiments=${sentiments}&page=${page}&page_size=${pageSize}`,
                        );
                    },
                };
            },

            filteredContacts: ({ pageSize, page, filter, sequence }) => {
                const sequenceParam = sequence ? `&sequence=${sequence}` : "";
                return {
                    queryKey: [
                        "filteredContacts",
                        pageSize,
                        page,
                        filter,
                        sequence,
                    ],
                    queryFn: function () {
                        return apiClient.get<CampaignRowWithContacts>(
                            `/campaigns/${campaignId}/filtered-contacts?filter=${filter}&page=${page}&page_size=${pageSize}${sequenceParam}`,
                        );
                    },
                };
            },

            organizations: () => ({
                queryKey: ["organizations"],
                queryFn: function () {
                    return apiClient.get<unknown[]>(
                        `/campaigns/${campaignId}/organizations`,
                    );
                },
            }),
            emailPrompts: () => ({
                queryKey: ["emailPrompts"],
                queryFn: function () {
                    return apiClient.get<EmailPromptCardRow[]>(
                        `/campaigns/${campaignId}/email-prompts`,
                    );
                },
            }),
            emailPrompt: (promptId: string) => ({
                queryKey: ["emailPrompt", promptId],
                queryFn: function () {
                    return apiClient.get<EmailPromptCardRow>(
                        `/campaigns/${campaignId}/email-prompts/${promptId}`,
                    );
                },
            }),
            campaignPrompts: () => ({
                queryKey: ["campaignPrompts"],
                queryFn: function () {
                    return apiClient.get<CampaignRow>(
                        `/campaigns/${campaignId}/email-prompts/campaign-prompts`,
                    );
                },
            }),
        },
    }),
    enhancedStatsSingle: (campaignId: string) => ({
        queryKey: ["enhancedCampaignStats", campaignId],
        queryFn: function () {
            return apiClient.get<EnhancedCampaignWithStats>(
                `/campaigns/${campaignId}/enhanced-stats`,
            );
        },
    }),
    emailPrompt: (campaignId: string, promptId: string) => ({
        queryKey: ["emailPrompt", campaignId, promptId],
        queryFn: function () {
            return apiClient.get<EmailPromptCardRow>(
                `/campaigns/${campaignId}/email-prompts/${promptId}`,
            );
        },
    }),
});

/**
 * Invalidates all campaign list queries (both lightweight and full modes).
 * Use this when campaign data changes to ensure all components are updated.
 */
export const invalidateAllCampaignQueries = (queryClient: QueryClient) => {
    // Invalidate both lightweight and full campaign queries
    queryClient.invalidateQueries({
        queryKey: ["allCampaignList"],
        exact: false, // This will match all queries starting with ["allCampaignList"]
    });
};

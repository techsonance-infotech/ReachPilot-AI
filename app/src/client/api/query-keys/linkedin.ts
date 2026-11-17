import liApiClient from "@/client/services/api/linkedinAPIClient";
import {
    linkedInCampaignByIdResponse,
    LinkedInCampaignResponse,
    linkedinStatsResponse,
    LinkedinUserAccount,
    GetProspectsByStatusResponse,
    LinkedInWorkflowsResponse,
    WorkflowByIdResponse,
    LinkedInPromptAnalyticsResponse,
} from "@/types/linkedin";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const linkedinApi = createQueryKeys("campaigns", {
    getUser: (clientId, current_workspace_id) => ({
        queryKey: [clientId, current_workspace_id],
        queryFn: async function () {
            return liApiClient.get<LinkedinUserAccount>(
                `v1/users/${clientId}/${current_workspace_id}`,
            );
        },
    }),
    getCampaigns: (clientId, current_workspace_id) => ({
        queryKey: [clientId, current_workspace_id],
        queryFn: async function () {
            return liApiClient.get<LinkedInCampaignResponse>(
                `v1/campaigns?clientId=${clientId}&current_workspace_id=${current_workspace_id}`,
            );
        },
    }),
    getLinkedinStats: (
        clientId,
        current_workspace_id,
        filter = "last7days",
    ) => ({
        queryKey: ["linkedinStats", clientId, current_workspace_id, filter],
        queryFn: async function () {
            return liApiClient.get<linkedinStatsResponse>(
                `v1/campaigns/stats/prospect-based/workspace/${current_workspace_id}?filter=${filter}`,
            );
        },
    }),
    getCampaignById: (campaignId: string) => ({
        queryKey: [campaignId],
        queryFn: async function () {
            return liApiClient.get<linkedInCampaignByIdResponse>(
                `v1/campaigns/${campaignId}/internal`,
            );
        },
    }),
    // New API endpoint for single LinkedIn campaign statistics
    getCampaignStats: (workspaceId: string, campaignId: string) => ({
        queryKey: ["campaignStats", workspaceId, campaignId],
        queryFn: async function () {
            return liApiClient.get<linkedinStatsResponse>(
                `v1/campaigns/stats/prospect-based/workspace/${workspaceId}/campaign/${campaignId}`,
            );
        },
    }),
    // New API endpoint for LinkedIn campaign prompt analytics
    getCampaignPromptAnalytics: (campaignId: string, workspaceId: string) => ({
        queryKey: ["campaignPromptAnalytics", campaignId, workspaceId],
        queryFn: async function () {
            return liApiClient.get<LinkedInPromptAnalyticsResponse>(
                `v1/campaigns/${campaignId}/prompt-analytics?workspaceId=${workspaceId}`,
            );
        },
    }),
    getWorkflows: (
        workspaceId: string,
        page: number = 1,
        limit: number = 10,
    ) => ({
        queryKey: ["workflows", workspaceId, page, limit],
        queryFn: async function () {
            return liApiClient.get<LinkedInWorkflowsResponse>(`v1/workflows`, {
                params: { workspaceId, page, limit, includeDefaults: false },
            });
        },
    }),
    getDefaultTemplates: () => ({
        queryKey: ["default-templates"],
        queryFn: async function () {
            return liApiClient.get<LinkedInWorkflowsResponse>(
                `v1/workflows/templates/default`,
            );
        },
    }),
    getWorkflowById: (workflowId: string) => ({
        queryKey: ["workflow", workflowId],
        queryFn: async function () {
            return liApiClient.get<WorkflowByIdResponse>(
                `v1/workflows/${workflowId}`,
            );
        },
    }),
    getProspectsByStatus: (
        campaignId: string,
        {
            page,
            pageSize,
            status,
        }: {
            page: number;
            pageSize: number;
            status: string;
        },
    ) => ({
        queryKey: ["prospectsInfo", campaignId, { page, pageSize, status }],
        queryFn: () =>
            liApiClient.get<GetProspectsByStatusResponse>(
                `v1/campaigns/${campaignId}/prospectsInfo`,
                {
                    params: {
                        page: page + 1,
                        limit: pageSize,
                        status: status === "All" ? undefined : status,
                    },
                },
            ),
    }),
});

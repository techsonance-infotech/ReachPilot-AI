import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import liApiClient from "@/client/services/api/linkedinAPIClient";
import {
    deleteLinkedInCampaignResponse,
    DeleteLinkedinUserBody,
    DeleteLinkedinUserResponse,
    GenerateLinkedInCampaignBody,
    GenerateLinkedInCampaignResponse,
    LinkedInLeadSearchBody,
    LinkedInPostEngagementSearchBody,
    PausedLinkedInCampaignResponse,
    ResumeLinkedInCampaignResponse,
    StartLinkedInCampaignBody,
} from "@/types/linkedin";
import { useMutation } from "@tanstack/react-query";
import { LinkedinAccountInsert, LinkedinAccountRow } from "@reachpilot-ai/db";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { CustomLinkedInWorkflow } from "@/types/linkedin-workflow";

export interface WorkflowSavePayload {
    name: string;
    description: string;
    workspaceId: string;
    rootStep: WorkflowStep;
    frontendWorkflow: CustomLinkedInWorkflow;
}

export interface WorkflowStep {
    type: string;
    triggerType: string | null;
    noDelay?: {
        timeUnit: string;
        value: number;
    };
    yesDelay?: {
        timeUnit: string;
        value: number;
    };
    yes?: WorkflowStep;
    no?: WorkflowStep;
    branches?: {
        // Added for conditional nodes
        true: string[];
        false: string[];
    };
}

export interface WorkflowSaveResponse {
    _id: string;
    name: string;
    description: string;
    version: string;
    templateName: string;
    templateType: string;
    workspaceId: string;
    rootStep: WorkflowStep; // Keep existing rootStep structure
    frontendWorkflow: CustomLinkedInWorkflow; // Add complete frontend workflow
    metadata: {
        category: string;
        estimatedDuration: string;
        successRate: string;
        features: string[];
    };
    isActive: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
}

export interface WorkflowSaveApiResponse {
    success: boolean;
    data: WorkflowSaveResponse;
    message: string;
}

export const useDeleteLinkedinUser = () => {
    return useMutation({
        mutationFn: (body: DeleteLinkedinUserBody) =>
            liApiClient.delete<DeleteLinkedinUserResponse>(
                `/v1/linkedin/${body.liEmail}?workspaceId=${body.workspaceId}`,
            ),
        onSuccess: () => {
            // Invalidate subscription query to refresh LinkedIn seat usage
            queryClient.invalidateQueries({
                queryKey: subscriptionApi.current.queryKey,
            });
        },
    });
};
export const useDeleteLinkedinAccount = (
    userId?: string,
    workspaceId?: string,
) => {
    return useMutation({
        mutationFn: (id: string) => apiClient.delete<void>(`/linkedin/${id}`),
        onSuccess: () => {
            if (userId && workspaceId) {
                queryClient.invalidateQueries({
                    queryKey: linkedinApi.getUser(userId, workspaceId).queryKey,
                });
            }
            queryClient.invalidateQueries({
                queryKey: linkedAccountApi.all.queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.all.queryKey,
            });
            // Invalidate subscription query to refresh LinkedIn seat usage
            queryClient.invalidateQueries({
                queryKey: subscriptionApi.current.queryKey,
            });
        },
    });
};

export interface AccountDisassociationPreview {
    sellerPersonas: Array<{
        id: string;
        name?: string;
        campaigns: Array<{
            id: string;
            name?: string;
            status: string;
            action: "pause_and_remove" | "remove_only";
        }>;
    }>;
    actions: {
        campaignsToPause: number;
        campaignsToRemoveFrom: number;
        personasToDisassociate: number;
    };
}

export interface AccountDisassociationResult {
    success: true;
    actionsPerformed: string[];
}

export const useGetAutomatedDeletionPreview = () => {
    return useMutation({
        mutationFn: (id: string) =>
            apiClient.get<AccountDisassociationPreview>(
                `/linkedin/${id}/check-account-associations`,
            ),
    });
};

export const useDeleteLinkedinAccountAutomated = (
    userId?: string,
    workspaceId?: string,
) => {
    return useMutation({
        mutationFn: (id: string) =>
            apiClient.post<AccountDisassociationResult>(
                `/linkedin/${id}/disassociate-account`,
            ),
        onSuccess: () => {
            if (userId && workspaceId) {
                queryClient.invalidateQueries({
                    queryKey: linkedinApi.getUser(userId, workspaceId).queryKey,
                });
            }
            queryClient.invalidateQueries({
                queryKey: linkedAccountApi.all.queryKey,
            });
            queryClient.invalidateQueries({
                queryKey: sellerPersonaApi.all.queryKey,
            });
            // Invalidate subscription query to refresh LinkedIn seat usage
            queryClient.invalidateQueries({
                queryKey: subscriptionApi.current.queryKey,
            });
        },
    });
};

export const useGenerateLinkedInCampaign = () => {
    return useMutation({
        mutationFn: (body: GenerateLinkedInCampaignBody) =>
            liApiClient.post<GenerateLinkedInCampaignResponse>(
                "/v1/campaigns",
                body,
            ),
    });
};
export const useCreateLinkedinAccount = () => {
    return useMutation({
        mutationFn: (body: LinkedinAccountInsert) =>
            apiClient.post<LinkedinAccountRow>("/linkedin", body),
        onSuccess: () => {
            // Invalidate subscription query to refresh LinkedIn seat usage
            queryClient.invalidateQueries({
                queryKey: subscriptionApi.current.queryKey,
            });
        },
    });
};
export const useStartLinkedInCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            body,
        }: {
            campaignId: string;
            body: StartLinkedInCampaignBody;
        }) => liApiClient.post(`v1/campaigns/${campaignId}/start`, body),
    });
};

export const useLinkedInLeadSearch = () => {
    return useMutation({
        mutationFn: (body: LinkedInLeadSearchBody) =>
            liApiClient.post("v1/campaigns/leadsearch", body),
    });
};

export const useLinkedInSalesNavigatorLeadSearch = () => {
    return useMutation({
        mutationFn: (body: LinkedInLeadSearchBody) =>
            liApiClient.post("v1/campaigns/snleadsearch", body),
    });
};

export const useLinkedInPostEngagementSearch = () => {
    return useMutation({
        mutationFn: (body: LinkedInPostEngagementSearchBody) =>
            liApiClient.post("v1/campaigns/postengagementsearch", body),
    });
};

export const useDeleteLinkedInCampaign = () => {
    return useMutation({
        mutationFn: ({ campaignId }: { campaignId: string }) =>
            liApiClient.delete<deleteLinkedInCampaignResponse>(
                `v1/campaigns/${campaignId}`,
            ),
        onSuccess: (res) => {
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getCampaigns(
                    res.deletedCampaign.clientId,
                    res.deletedCampaign.current_workspace_id,
                ).queryKey,
            });
        },
    });
};
export const usePauseLinkedInCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            body,
        }: {
            campaignId: string;
            body: { campaignId: string; liEmail: string };
        }) =>
            liApiClient.post<PausedLinkedInCampaignResponse>(
                `v1/campaigns/${campaignId}/pause`,
                body,
            ),
        onSuccess: (res) => {
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getCampaigns(
                    res.pausedCampaign.clientId,
                    res.pausedCampaign.current_workspace_id,
                ).queryKey,
            });
        },
    });
};
export const useResumeLinkedInCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            body,
        }: {
            campaignId: string;
            body: { campaignId: string; liEmail: string };
        }) =>
            liApiClient.post<ResumeLinkedInCampaignResponse>(
                `v1/campaigns/${campaignId}/resume`,
                body,
            ),
        onSuccess: (res) => {
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getCampaigns(
                    res.resumedCampaign.clientId,
                    res.resumedCampaign.current_workspace_id,
                ).queryKey,
            });
        },
    });
};
export const useSaveLinkedInWorkflow = () => {
    return useMutation({
        mutationFn: (payload: WorkflowSavePayload) =>
            liApiClient.post<WorkflowSaveApiResponse>("v1/workflows", payload),
        onSuccess: (res) => {
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getWorkflows(res?.data?.workspaceId)
                    .queryKey,
            });
        },
    });
};

export const useUpdateLinkedInWorkflow = () => {
    return useMutation({
        mutationFn: ({
            workflowId,
            payload,
        }: {
            workflowId: string;
            payload: WorkflowSavePayload;
        }) =>
            liApiClient.put<WorkflowSaveApiResponse>(
                `v1/workflows/${workflowId}`,
                payload,
            ),
        onSuccess: (res) => {
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getWorkflows(res?.data?.workspaceId)
                    .queryKey,
            });
        },
    });
};

export const useDeleteLinkedInWorkflow = () => {
    return useMutation({
        mutationFn: ({
            workflowId,
            workspaceId,
        }: {
            workflowId: string;
            workspaceId: string;
        }) =>
            liApiClient.delete<void>(
                `v1/workflows/${workflowId}?workspaceId=${workspaceId}`,
            ),
        onSuccess: (_, { workspaceId }) => {
            // Invalidate workflows query to refresh the list
            queryClient.invalidateQueries({
                queryKey: linkedinApi.getWorkflows(workspaceId).queryKey,
            });
        },
    });
};

export const useUpdateLinkedInCampaign = () => {
    return useMutation({
        mutationFn: ({
            linkedInCampaignId,
            payload,
        }: {
            linkedInCampaignId: string;
            payload: { workflowId: string };
        }) =>
            liApiClient.patch<{ campaign: unknown }>(
                `v1/campaigns/${linkedInCampaignId}`,
                payload,
            ),
        onSuccess: (_, { linkedInCampaignId }) => {
            // Invalidate campaign query to refresh the campaign data
            queryClient.invalidateQueries({
                queryKey:
                    linkedinApi.getCampaignById(linkedInCampaignId).queryKey,
            });
        },
    });
};

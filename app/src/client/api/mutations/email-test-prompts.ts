import { campaignApi } from "@/client/api/query-keys/campaign";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import { GenerateTestEmailBody } from "@/common/models/api/campaigns/generate";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
    CampaignRow,
    EmailPromptInsert,
    EmailPromptRow,
    EmailPromptUpdate,
} from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export const useDeleteTestEmail = () => {
    return useMutation({
        mutationFn: (req: { campaignId: string; testEmailId: string }) =>
            apiClient.delete<EmailPromptRow>(
                `/campaigns/${req.campaignId}/email-prompts/${req.testEmailId}`,
            ),
    });
};

export const useAddTestEmailPrompts = () => {
    return useMutation({
        mutationFn: (body: EmailPromptInsert) => {
            return apiClient.post<EmailPromptRow, EmailPromptInsert>(
                `/campaigns/${body.campaign_id}/email-prompts`,
                body,
            );
        },
    });
};
export const useUpdateTestEmail = () => {
    return useMutation({
        mutationFn: (body: EmailPromptUpdate) =>
            apiClient.put<EmailPromptRow, EmailPromptUpdate>(
                `/campaigns/${body.campaign_id}/email-prompts/${body.id}`,
                body,
            ),
    });
};

export const useGenerateTestEmail = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: GenerateTestEmailBody & {
            campaignId: string;
        }) => {
            return apiClient.post<CampaignRow, GenerateTestEmailBody>(
                `/campaigns/${campaignId}/email-prompts/campaign-prompts`,
                body,
            );
        },
        onSuccess: (updatedCampaign) => {
            queryClient.setQueryData(
                campaignApi.single(updatedCampaign.id).queryKey,
                (
                    oldCampaign: CampaignRowWithRelationships,
                ): CampaignRowWithRelationships => ({
                    ...oldCampaign,
                    ...updatedCampaign,
                }),
            );
        },
    });
};

/**
 * Hook to generate bulk test email previews for AB testing.
 * This initiates sequential generation of the first 9 emails in the background.
 * The mutation completes immediately while emails are generated sequentially on the backend.
 */
export const useGenerateBulkTestEmails = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: {
            campaignId: string;
            job_title: string;
            emailType?: string;
            modelName?: string;
            enhanceWithPerplexity?: boolean;
        }) => {
            return apiClient.post<CampaignRow>(
                `/campaigns/${campaignId}/email-prompts/bulk-test-emails`,
                body,
            );
        },
        onSuccess: (updatedCampaign) => {
            queryClient.setQueryData(
                campaignApi.single(updatedCampaign.id).queryKey,
                (
                    oldCampaign: CampaignRowWithRelationships,
                ): CampaignRowWithRelationships => ({
                    ...oldCampaign,
                    ...updatedCampaign,
                }),
            );
        },
    });
};

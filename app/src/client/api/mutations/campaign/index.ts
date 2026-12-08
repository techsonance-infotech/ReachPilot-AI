import { campaignApi } from "@/client/api/query-keys/campaign";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import {
    AddLeadsToCampaignBody,
    AddLeadsToCampaignResponse,
    CloneCampaignResponse,
    CreateIntentCampaignBody,
    UpdateCampaignSellerPersonas,
} from "@/common/models/api/campaigns/crud";
import {
    GenerateDemoCampaignBody,
    GenerateDemoCampaignResponse,
    GenerateCampaignBody,
    GenerateCampaignResponse,
    RegenerateCampaignEmailsResponse,
    GenerateBuyerPersonasBody,
    VideoUploadBody,
    VideoUploadResponse,
    RegenerateDemoCampaignBody,
    RegenerateDemoCampaignResponse,
    ImageUploadResponse,
    UploadImageBody,
    GenerateAccountFitAnalysisBody,
    GenerateVideoPreviewResponse,
    GenerateVideoPreviewBody,
    GenerateLeadFitAnalysisBody,
    GenerateBuyerPersonasResponse,
    DeletePersonaFromOfferBody,
    StopSequenceForLeadBody,
} from "@/common/models/api/campaigns/generate";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
    CampaignUpdate,
    CampaignRow,
    CampaignCompanyRow,
    CampaignCompanyUpdate,
    SellerPersonaRow,
    WithId,
} from "@reachpilot-ai/db";
import { useMutation, UseMutationOptions } from "@tanstack/react-query";

export function useLaunchCampaign() {
    return useMutation({
        mutationFn: (params: {
            campaignId: string;
            searchParams?: URLSearchParams;
        }) =>
            apiClient.post<CampaignRow>(
                `/campaigns/${params.campaignId}/launch`,
                null,
                {
                    params: params.searchParams,
                },
            ),
        onSuccess: (campaign) => {
            queryClient.setQueryData(
                campaignApi.single(campaign.id).queryKey,
                (oldCampaign: CampaignRowWithRelationships) => ({
                    ...oldCampaign,
                    ...campaign,
                }),
            );
        },
    });
}

export const useUpdateCampaign = () => {
    return useMutation({
        mutationFn: (body: WithId<CampaignUpdate>) =>
            apiClient.put<CampaignRow, CampaignUpdate>(
                `/campaigns/${body.id}`,
                body,
            ),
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

export const useDeleteCampaign = () => {
    return useMutation({
        mutationFn: (id: string) =>
            apiClient.delete<CampaignRow, CampaignUpdate>(`/campaigns/${id}`),
        onSuccess: () => {
            // Invalidate the general campaigns query
            queryClient.invalidateQueries({ queryKey: ["campaigns"] });
            queryClient.invalidateQueries({ queryKey: ["activityCounts"] });
            queryClient.invalidateQueries({ queryKey: ["featureCheck"] });
        },
    });
};

export const useGenerateDemoCampaign = () => {
    return useMutation({
        mutationFn: (body: GenerateDemoCampaignBody) =>
            apiClient.post<
                GenerateDemoCampaignResponse,
                GenerateDemoCampaignBody
            >("/campaign/generate/demo", body),
    });
};

export const useRegenerateDemoCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: RegenerateDemoCampaignBody & { campaignId: string }) =>
            apiClient.post<
                RegenerateDemoCampaignResponse,
                RegenerateDemoCampaignBody
            >(`/campaigns/${campaignId}/regenerate/demo`, body),
        onSuccess: (generatedCampaignInfo) => {
            queryClient.setQueryData(
                campaignApi.single(generatedCampaignInfo.campaign.id).queryKey,
                generatedCampaignInfo.campaign,
            );

            queryClient.setQueryData(
                sellerPersonaApi.all.queryKey,
                (prevSellerPersonas: SellerPersonaRow[]) => {
                    if (
                        !prevSellerPersonas ||
                        prevSellerPersonas.length === 0
                    ) {
                        return generatedCampaignInfo.campaign.seller_personas;
                    }

                    const newSellerPersonas =
                        generatedCampaignInfo.campaign.seller_personas.filter(
                            (sellerPersona) =>
                                !prevSellerPersonas.some(
                                    (prevSellerPersona) =>
                                        prevSellerPersona.id ===
                                        sellerPersona.id,
                                ),
                        );

                    return [...prevSellerPersonas, ...newSellerPersonas];
                },
            );
        },
    });
};

export const useGenerateCampaign = () => {
    return useMutation({
        mutationFn: (body: GenerateCampaignBody) =>
            apiClient.post<GenerateCampaignResponse, GenerateCampaignBody>(
                "/campaign/generate",
                body,
            ),
        onSuccess: (generatedCampaignInfo) => {
            queryClient.setQueryData(
                campaignApi.single(generatedCampaignInfo.id).queryKey,
                generatedCampaignInfo,
            );

            queryClient.setQueryData(
                sellerPersonaApi.all.queryKey,
                (prevSellerPersonas: SellerPersonaRow[]) => {
                    if (
                        !prevSellerPersonas ||
                        prevSellerPersonas.length === 0
                    ) {
                        return generatedCampaignInfo.seller_personas;
                    }

                    const newSellerPersonas =
                        generatedCampaignInfo.seller_personas.filter(
                            (sellerPersona) =>
                                !prevSellerPersonas.some(
                                    (prevSellerPersona) =>
                                        prevSellerPersona.id ===
                                        sellerPersona.id,
                                ),
                        );

                    return [...prevSellerPersonas, ...newSellerPersonas];
                },
            );
        },
    });
};

export const useRegenerateCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: GenerateCampaignBody & { campaignId: string }) =>
            apiClient.post<GenerateCampaignResponse, GenerateCampaignBody>(
                `/campaigns/${campaignId}/regenerate`,
                body,
            ),
        onSuccess: (generatedCampaignInfo) => {
            queryClient.setQueryData(
                campaignApi.single(generatedCampaignInfo.id).queryKey,
                generatedCampaignInfo,
            );

            queryClient.setQueryData(
                sellerPersonaApi.all.queryKey,
                (prevSellerPersonas: SellerPersonaRow[]) => {
                    if (
                        !prevSellerPersonas ||
                        prevSellerPersonas.length === 0
                    ) {
                        return generatedCampaignInfo.seller_personas;
                    }

                    const newSellerPersonas =
                        generatedCampaignInfo.seller_personas.filter(
                            (sellerPersona) =>
                                !prevSellerPersonas.some(
                                    (prevSellerPersona) =>
                                        prevSellerPersona.id ===
                                        sellerPersona.id,
                                ),
                        );

                    return [...prevSellerPersonas, ...newSellerPersonas];
                },
            );
        },
    });
};

// TODO: create a factory for mutation keys
export const useGenerateEmailSequence = () => {
    return useMutation({
        mutationFn: (body: unknown) =>
            apiClient.post<RegenerateCampaignEmailsResponse>(
                "/campaign/emails/generate",
                body,
            ),
        mutationKey: ["generate-email-sequence"],
    });
};

export const useGenerateEmailSequences = () => {
    return useMutation({
        mutationFn: (campaignId: string) =>
            apiClient.post<RegenerateCampaignEmailsResponse>(
                `/campaigns/${campaignId}/emails/generate`,
            ),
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

export function useGenerateVideoPreview() {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: GenerateVideoPreviewBody & { campaignId: string }) =>
            apiClient.post<GenerateVideoPreviewResponse>(
                `/campaigns/${campaignId}/videos`,
                body,
            ),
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
}

export const useUpdateCampaignCompany = () => {
    return useMutation({
        mutationFn: (
            body: CampaignCompanyUpdate & {
                campaign_id: string;
                id: string;
            },
        ) =>
            apiClient.put<CampaignCompanyRow, CampaignCompanyUpdate>(
                `/campaigns/${body.campaign_id}/campaign-companies`,
                body,
            ),
        onSuccess: async (updatedCampaignCompany, { campaign_id }) => {
            queryClient.setQueryData(
                campaignApi.single(campaign_id).queryKey,
                (oldData: CampaignRowWithRelationships | undefined) => {
                    if (!oldData) {
                        return oldData;
                    }

                    const updatedData = {
                        ...oldData,
                        campaign_company: {
                            ...oldData.campaign_company,
                            ...updatedCampaignCompany,
                            buyer_personas:
                                updatedCampaignCompany.buyer_personas,
                        },
                    };

                    // Force a new object reference to ensure React detects the change
                    return JSON.parse(JSON.stringify(updatedData));
                },
            );
        },
    });
};
export const useUpdateCampaignSellerPersonas = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            sellerPersonas,
        }: {
            campaignId: string;
            sellerPersonas: UpdateCampaignSellerPersonas;
        }) =>
            apiClient.put<SellerPersonaRow[], UpdateCampaignSellerPersonas>(
                `/campaigns/${campaignId}/seller-personas`,
                sellerPersonas,
            ),
        onSuccess: (updatedSellerPersonas, { campaignId }) => {
            queryClient.setQueryData(
                campaignApi.single(campaignId).queryKey,
                (
                    oldCampaign: CampaignRowWithRelationships,
                ): CampaignRowWithRelationships => ({
                    ...oldCampaign,
                    seller_personas: updatedSellerPersonas.map(
                        (sellerPersona) => {
                            return {
                                ...sellerPersona,
                                mailboxes:
                                    oldCampaign.seller_personas.find(
                                        (oldSellerPersona) =>
                                            oldSellerPersona.id ===
                                            sellerPersona.id,
                                    )?.mailboxes ?? [],
                            };
                        },
                    ),
                }),
            );
        },
    });
};

export const useUploadVideo = () => {
    return useMutation<VideoUploadResponse, Error, VideoUploadBody>({
        mutationFn: async ({ campaignId, file, videoType }) => {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("videoType", videoType);

            return apiClient.post<VideoUploadResponse>(
                `campaigns/${campaignId}/upload-video`,
                formData,
            );
        },
    });
};

export const useUploadImage = () => {
    return useMutation({
        mutationFn: async (body: UploadImageBody) => {
            const formData = new FormData();
            formData.append("file", body.file);

            return apiClient.post<ImageUploadResponse>("/upload", formData);
        },
    });
};

export const useSearchLeads = () => {
    return useMutation({
        mutationFn: (
            body: GenerateBuyerPersonasBody & { campaignId: string },
        ) => {
            return apiClient.post<GenerateBuyerPersonasResponse>(
                `/campaigns/${body.campaignId}/buyer-personas/generate`,
                body,
            );
        },
        onError: (_error) => {
            // Error is handled by the global error handler
        },
        onSuccess: (response: GenerateBuyerPersonasResponse) => {
            queryClient.setQueryData(
                campaignApi.single(response.id).queryKey,
                (
                    oldCampaign: CampaignRowWithRelationships | undefined,
                ): CampaignRowWithRelationships => {
                    if (!oldCampaign) {
                        return response as unknown as CampaignRowWithRelationships;
                    }

                    return {
                        ...oldCampaign,
                        ...response,
                    };
                },
            );

            // Manually trigger a refetch to ensure we get updated data
            queryClient.invalidateQueries({
                queryKey: campaignApi.single(response.id).queryKey,
            });
        },
    });
};

export const useCloneCampaign = () => {
    return useMutation({
        mutationFn: (campaignId: string) => {
            return apiClient.post<CloneCampaignResponse>(
                `/campaigns/${campaignId}/clone`,
            );
        },
    });
};

export const useUpdateCampaignPrompts = () => {
    return useMutation({
        mutationFn: (body: CampaignUpdate) => {
            return apiClient.put<CampaignRow, CampaignUpdate>(
                `/campaigns/${body.id}/email-prompts`,
                body,
            );
        },
    });
};

export function useGenerateAccountFitAnalysis() {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: GenerateAccountFitAnalysisBody & { campaignId: string }) => {
            return apiClient.post<CampaignRow, GenerateAccountFitAnalysisBody>(
                `/campaigns/${campaignId}/account-fit-analysis`,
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

            // Invalidate the organizations query to fetch fresh data from database
            queryClient.invalidateQueries({
                queryKey: campaignApi
                    .single(updatedCampaign.id)
                    ._ctx.organizations().queryKey,
            });
        },
    });
}

export function useGenerateLeadFitAnalysis() {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: GenerateLeadFitAnalysisBody & { campaignId: string }) => {
            return apiClient.post<CampaignRow, GenerateLeadFitAnalysisBody>(
                `/campaigns/${campaignId}/lead-fit-analysis`,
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
}

export function useUpdateCampaignMetadataField() {
    return useMutation({
        mutationFn: ({
            campaignId,
            field,
            value,
        }: {
            campaignId: string;
            field: string;
            value: unknown;
        }) => {
            return apiClient.patch<CampaignRow>(
                `/campaigns/${campaignId}/metadata`,
                {
                    field,
                    value,
                },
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
}

export const useDeletePersonaFromCampaignOffer = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: DeletePersonaFromOfferBody & { campaignId: string }) =>
            apiClient.delete<DeletePersonaFromOfferBody>(
                `/campaigns/${campaignId}/campaign-offer/buyer-persona`,
                {
                    data: body,
                },
            ),
        onSuccess: (_data, variables) => {
            // Manually trigger a refetch to ensure we get updated data
            queryClient.invalidateQueries({
                queryKey: campaignApi.single(variables.campaignId).queryKey,
            });
        },
    });
};

export const useStopSequenceForLead = (
    options?: UseMutationOptions<
        { success: boolean },
        Error,
        StopSequenceForLeadBody & { campaignId: string },
        unknown
    >,
) => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: StopSequenceForLeadBody & { campaignId: string }) => {
            return apiClient.post<{ success: boolean }>(
                `/campaigns/${campaignId}/stop-sequence-for-leads`,
                body,
            );
        },
        ...options,
    });
};

export const useAddLeadsToCampaign = () => {
    return useMutation({
        mutationFn: ({
            campaignId,
            ...body
        }: AddLeadsToCampaignBody & { campaignId: string }) => {
            return apiClient.post<AddLeadsToCampaignResponse>(
                `/campaigns/${campaignId}/leads`,
                body,
            );
        },
    });
};

export const useCreateIntentCampaign = () => {
    return useMutation({
        mutationFn: (body: CreateIntentCampaignBody) =>
            apiClient.post<CampaignRow, CreateIntentCampaignBody>(
                "/campaigns",
                body,
            ),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["campaigns"] });
        },
    });
};

import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { queryClient } from "@/client/components/LayoutClient";
import apiClient from "@/client/services/api";
import {
    CompanyDetailsLLMResponse,
    CompanyDetailsUpdateBody,
    CreateCompanyDetailsBody,
    GenerateCompanyDetailsBody,
} from "@/common/models/api/company/generate";
import { CompanyDetailRow } from "@reachpilot-ai/db";
import { useMutation } from "@tanstack/react-query";

export const useGenerateCompanyDetails = () => {
    return useMutation({
        mutationKey: ["generate-company-details"],
        mutationFn: (body: GenerateCompanyDetailsBody) =>
            apiClient.post<
                CompanyDetailsLLMResponse,
                GenerateCompanyDetailsBody
            >("company-details/generate", body),
    });
};

export const useCreateCompanyDetails = () => {
    return useMutation({
        mutationFn: (body: CreateCompanyDetailsBody) =>
            apiClient.post<CompanyDetailRow, CreateCompanyDetailsBody>(
                "/company-details",
                body,
            ),
        onSuccess: (companyDetail) => {
            queryClient.setQueryData(
                companyDetailApi.single.queryKey,
                () => companyDetail,
            );
        },
    });
};

export const useUpdateCompanyDetails = () => {
    return useMutation({
        mutationFn: (body: CompanyDetailsUpdateBody) =>
            apiClient.patch<CompanyDetailRow, CompanyDetailsUpdateBody>(
                `/company-details/${body.id}`,
                body,
            ),
        onSuccess: (companyDetail) => {
            queryClient.setQueryData(
                companyDetailApi.single.queryKey,
                () => companyDetail,
            );
        },
    });
};

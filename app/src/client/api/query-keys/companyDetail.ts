import apiClient from "@/client/services/api";
import { CompanyDetailRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const companyDetailApi = createQueryKeys("companyDetails", {
    single: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<CompanyDetailRow>("/company-details");
        },
    },
});

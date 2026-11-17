import { createQueryKeys } from "@lukemorales/query-key-factory";
import apiClient from "../../services/api";
import { FeatureCheckResponse } from "@/server/components/feature-check/database";

export const featureCheckApi = createQueryKeys("featureCheck", {
    check: (featureIds: string[]) => ({
        queryKey: ["check", featureIds],
        queryFn: function () {
            return apiClient.get<
                FeatureCheckResponse | Record<string, FeatureCheckResponse>
            >(`/feature-check?featureId=${featureIds.join(",")}`);
        },
    }),
});

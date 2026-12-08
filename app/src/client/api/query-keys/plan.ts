import apiClient from "@/client/services/api";
import { PricingPlanRow } from "@reachpilot-ai/db";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const pricingPlanApi = createQueryKeys("pricing-plans", {
    all: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<PricingPlanRow[]>("/pricing-plans");
        },
    },
});

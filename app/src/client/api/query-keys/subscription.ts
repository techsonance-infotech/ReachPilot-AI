import apiClient from "@/client/services/api";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const subscriptionApi = createQueryKeys("subscription", {
    current: {
        queryKey: null,
        queryFn: function () {
            return apiClient.get<SubscriptionWithUsage>("/subscriptions");
        },
    },
});

export type SubscriptionApiResponse = Awaited<
    ReturnType<typeof subscriptionApi.current.queryFn>
>;

import apiClient from "@/client/services/api";
import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";
import { createQueryKeys } from "@lukemorales/query-key-factory";

export const subscriptionCreditProductsApi = createQueryKeys(
    "subscriptionCreditProducts",
    {
        all: {
            queryKey: null,
            queryFn: function () {
                return apiClient.get<
                    Awaited<ReturnType<typeof getAllSubscriptionCreditProducts>>
                >("/subscription-credit-products");
            },
        },
    },
);

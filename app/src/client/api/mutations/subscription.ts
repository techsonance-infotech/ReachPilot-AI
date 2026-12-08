import { useMutation } from "@tanstack/react-query";
import apiClient from "@/client/services/api";
import { SubscriptionRowWithRelationships } from "@reachpilot-ai/db";
import {
    CreateStripeCheckoutBody,
    PurchaseCreditsBody,
    PurchaseCreditsResponse,
    purchaseCreditSuccess,
} from "@/common/models/api/subscriptions";
import { queryClient } from "@/client/components/LayoutClient";
import { subscriptionApi } from "@/client/api/query-keys/subscription";

export function useUpdateSubscriptionPlan() {
    return useMutation({
        mutationFn: async (body: CreateStripeCheckoutBody) => {
            return apiClient.post<{
                id: string;
                url: string;
            }>("/checkout_sessions", body);
        },
    });
}

export function usePurchaseCredits() {
    return useMutation({
        mutationFn: async (body: PurchaseCreditsBody) => {
            return apiClient.post<
                PurchaseCreditsResponse & purchaseCreditSuccess,
                PurchaseCreditsBody
            >("/subscription-credits/purchase", body);
        },
    });
}

export function useCancelSubscription() {
    return useMutation({
        mutationFn: async () => {
            return apiClient.patch<SubscriptionRowWithRelationships>(
                "/subscriptions/cancel",
            );
        },
        onSuccess: () => {
            queryClient.invalidateQueries({
                queryKey: subscriptionApi.current.queryKey,
            });
        },
    });
}

import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { useQuery } from "@tanstack/react-query";
import { useCallback } from "react";
import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { useNotEnoughCreditsModal } from "@/client/components/modals/not-enough-credits/useNotEnoughCreditsModal";
import { UNLIMITED_PLAN_CREDITS } from "@/common/constants";

export type CreditType =
    | "workspace_credits"
    | "seat_credits"
    | "email_credits"
    | "campaign_credits"
    | "lead_search_credits"
    | "lead_enrichment_credits"
    | "video_credits"
    | "customer_fit_credits"
    | "email_warmup_credits"
    | "linkedin_credits"
    | "linkedin_campaigns"
    | "linkedin_seats"
    | "linkedin_connects_per_day"
    | "linkedin_messages_per_day"
    | "linkedin_interacts_per_day"
    | "linkedin_follows_per_day"
    | "visitor_reveal_credits";

export type CreditRequirement = {
    type: CreditType;
    amount: number;
};

export type UseHasCreditsOptions = {
    isDisabledNewCampaign?: boolean;
    creditRequirements: CreditRequirement[];
    subscription?: SubscriptionWithUsage;
};

export function useHasCredits(options: UseHasCreditsOptions) {
    const { data: activePlan, isLoading: activePlanLoading } = useQuery({
        ...subscriptionApi.current,
        enabled: !options?.subscription,
    });

    const subscription = options?.subscription || activePlan;

    const { open: openNotEnoughCreditsModal } = useNotEnoughCreditsModal({
        title: "Not enough credits",
        creditRequirements: options.creditRequirements,
        subscription,
    });

    const hasEnoughCredits = useCallback(() => {
        if (!subscription || activePlanLoading) {
            return false;
        }

        // Check all specified credit requirements
        return options.creditRequirements.every((requirement) => {
            const usedCredits = subscription.usage?.[requirement.type] || 0;
            const totalCredits = subscription.credits?.[requirement.type] || 0;

            // Handle unlimited credits (represented as -1 or very large numbers)
            if (totalCredits === -1 || totalCredits >= UNLIMITED_PLAN_CREDITS) {
                return true;
            }

            // Check if we have enough credits
            return usedCredits + requirement.amount <= totalCredits;
        });
    }, [subscription, activePlanLoading, options?.creditRequirements]);

    return {
        hasEnoughCredits: hasEnoughCredits(),
        isLoading: options?.subscription ? false : activePlanLoading,
        openCreditsModal: () =>
            openNotEnoughCreditsModal({
                title: "Not enough credits",
                subscription,
            }),
        calculateEnoughCredits: (creditRequirements: CreditRequirement[]) => {
            if (!subscription || activePlanLoading) {
                return false;
            }

            return creditRequirements.every((requirement) => {
                const usedCredits = subscription.usage?.[requirement.type] || 0;
                const totalCredits =
                    subscription.credits?.[requirement.type] || 0;

                // Handle unlimited credits (represented as -1 or very large numbers)
                if (
                    totalCredits === -1 ||
                    totalCredits >= UNLIMITED_PLAN_CREDITS
                ) {
                    return true;
                }

                return usedCredits + requirement.amount <= totalCredits;
            });
        },
    };
}

import { SubscriptionWithUsage } from "@/common/models/api/subscriptions";
import { Database, PricingPlanRow } from "@reachpilot-ai/db";
import { QueryObserverResult } from "@tanstack/react-query";
import { LucideIcon } from "lucide-react";
import { CurrentUsage, DefaultAddonValues } from "./addons/type";
import { getAllSubscriptionCreditProducts } from "@/server/components/subscription-credit-products/database";

export interface stripeId {
    stripe_product_id: string;
}
export interface PlanCardsType {
    billingCycle: string;
    handleDowngrade: (id: string) => void;
    handleUpgrade: (id: string) => void;
    pricingPlans: Database["public"]["Tables"]["pricing_plans"]["Row"][];
    currentPlanId: string;
    refetchSubscription: () => Promise<QueryObserverResult<unknown>>;
    planPeriod: string;
    is_enterprise_plan?: boolean | null;
}

export interface Feature {
    id: number;
    text: string;
    included: boolean;
    tooltip: string;
}

export interface PricingPlanComponentDataTypes {
    id: string;
    name: string;
    mostPopular: boolean;
    price?: number;
    description: string;
    features: Feature[];
    icon: LucideIcon;
    cta: string;
    ctaAction: string | null;
    accentColor: string;
    discount?: number;
    planLevel: number;
    whatOthersCharge?: string | null;
}

export type CreditProductType = Awaited<
    ReturnType<typeof getAllSubscriptionCreditProducts>
>[number];

export interface UsageType {
    campaign_credits: number;
    workspace_credits: number;
    email_credits: number;
    seat_credits: number;
    lead_search_credits: number;
    lead_enrichment_credits: number;
    video_credits: number;
    customer_fit_credits: number;
    email_warmup_credits: number;
    linkedin_credits: number;
    // LinkedIn-specific usage
    linkedin_campaigns: number;
    linkedin_seats: number;
    linkedin_connects_per_day: number;
    linkedin_messages_per_day: number;
    linkedin_interacts_per_day: number;
    linkedin_follows_per_day: number;
    linkedin_leadsearch_per_day: number;
}

export interface addOnType extends UsageType {}

export interface SubscriptionCreditsType {
    email_credits: number;
    campaign_credits: number;
    lead_search_credits: number;
    lead_enrichment_credits: number;
    video_credits: number;
    customer_fit_credits: number;
    email_warmup_credits: number;
    workspace_credits: number;
    seat_credits: number;
    linkedin_credits: number;
    ai_research_credits: number;
    // LinkedIn-specific credits
    linkedin_campaigns: number;
    linkedin_seats: number;
    linkedin_connects_per_day: number;
    linkedin_messages_per_day: number;
    linkedin_interacts_per_day: number;
    linkedin_follows_per_day: number;
    linkedin_leadsearch_per_day: number;
    linkedin_lead_credits: number;
    visitor_reveal_credits: number;
}

export interface AddOnProductListType {
    id: string;
    allocated: string | number | null;
    used: number;
    oneTime: boolean;
    price: number;
    unit: string;
    name: string;
    description: string;
    icon: LucideIcon;
    color: string;
    unit_amount: number;
    minPurchase: number;
    isNew: boolean;
    customDescription: React.ReactElement | null;
    minimumRequiredPlan?: Pick<
        PricingPlanRow,
        "id" | "plan_name" | "plan_level"
    >;
    currentPlan: PricingPlanRow;
}

export interface UpgradePlanModalProps {
    isOpen: boolean;
    onClose: () => void;
    onConfirm: (planId: string, selectedAddons?: string[]) => void;
    isUpgrade: boolean;
    activeSubscription: SubscriptionWithUsage;
    plan: Omit<PricingPlanRow, "plan_level">;
    isChangingPlan: boolean;
    billingCycle: string;
    defaultAddonValues: DefaultAddonValues;
    renewalPeriod: string;
    currentUsage: CurrentUsage;
}

export interface PricingModalTypes {
    isModalOpen: boolean;
    planId: null | string;
    isUpgrade: boolean;
}

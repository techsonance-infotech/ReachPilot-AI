export type PopupType = "plan_upgrade_required" | "addon_required";

export type Feature = {
    id: string;
    name: string;
    description: string;
    requiresPlanUpgrade?: boolean;
    requiresAddon?: boolean;
    requiredAddonId?: string;
};

export type User = {
    id: string;
    name: string;
    firstName: string;
    plan: string;
};

export type Plan = {
    current: string;
    next: string | null;
};

export type CreditLimit = {
    limit: number;
    used: number;
};

export type Credits = {
    leadSearch: CreditLimit;
    videoEmail: CreditLimit;
    teamSeats: CreditLimit;
    linkedinCampaigns: CreditLimit;
};

export type StripeAddOn = {
    id: string;
    price: {
        id: string;
        product: string;
    };
    quantity: number;
};

export type SubscriptionData = {
    id: string;
    plan_id: string;
    workspace_id: string;
    stripe_subscription_id: string | null;
    status: string;
    start_date: string;
    end_date: string;
    renewal_date: string;
    renewal_period: string;
    is_default: boolean;
    pricing_plan: {
        plan_name: string;
        lead_search_credits: number;
        video_credits: number;
    } | null;
    usage: {
        lead_search_credits: number;
        video_credits: number;
        seat_credits: number;
        linkedin_credits: number;
        ai_research_credits: number;
    };
    credits: {
        seat_credits: number;
        linkedin_credits: number;
        ai_research_credits: number;
    } | null;
    stripeAddOns: StripeAddOn[];
};

export type FeatureCheckResponse = {
    allowed: boolean;
    reason?: string;
    feature: {
        id: string;
        name: string;
        description: string;
        internalName: string;
    };
    user: {};
    plan: Plan;
    credits: {
        limit: number;
        used: number;
        available: number;
        unlimited?: boolean;
    };
    addon?: {
        name: string;
        displayName: string;
        cost: string;
        costUnit: string;
        costText: string;
    } | null;
    addonCost?: number;
    subscription?: SubscriptionData;
    popupType?: PopupType;
    upgrade?: {
        requiredPlan: string;
        currentPlan: string;
        featureName: string;
        featureDescription: string;
        limitText?: string;
    };
    addOnCost: number;
};

interface Feature {
    id: string;
    name: string;
    description?: string;
    internalName: string;
}

interface PricingPlan {
    plan_name: string;
    level?: number;
    price?: number;
    features?: string[];
    ab_tests?: number;
    ai_research_credits?: number;
    advanced_analytics?: boolean;
    annual_price?: number;
    campaign_credits?: number;
    chat_support?: boolean;
    created_at?: string;
    customer_fit_credits?: number;
    email_warmup_credits?: number;
    export_csv_credits?: number;
    lead_enrichment_credits?: number;
    lead_search_credits?: number;
    linkedin_credits?: number;
    one_time_setup_credits?: number;
    seat_credits?: number;
    video_credits?: number;
    workspace_credits?: number;
    is_enterprise_plan?: boolean | null;
    [key: string]: string | number | boolean | null | string[] | undefined;
}

interface AddOnUnitInfo {
    unit: string;
}

interface FeatureRequirement {
    minimumPlan: string;
    limit?: boolean;
}

interface AddonMapping {
    [key: string]: string;
}

export const FEATURES: Record<string, Feature> = {
    exportCSV: {
        id: "exportCSV",
        name: "Export CSV",
        description:
            "Export your leads and data to CSV format for use in other tools",
        internalName: "export_csv_credits",
    },
    hubspotIntegration: {
        id: "hubspotIntegration",
        name: "Hubspot Integration",
        description:
            "Connect directly with Hubspot to sync your contacts and campaigns",
        internalName: "one_time_setup_credits",
    },
    salesforceIntegration: {
        id: "salesforceIntegration",
        name: "Salesforce Integration",
        description:
            "Connect directly with Salesforce to sync your contacts and campaigns",
        internalName: "one_time_setup_credits",
    },
    abTest: {
        id: "abTest",
        name: "A/B Testing",
        description:
            "Create and run A/B tests to optimize your email campaigns",
        internalName: "ab_tests",
    },
    linkedinCampaigns: {
        id: "linkedinCampaigns",
        name: "LinkedIn Campaigns",
        description: "Create and manage outreach campaigns on LinkedIn",
        internalName: "linkedin_credits",
    },
    linkedinSeats: {
        id: "linkedinSeats",
        name: "LinkedIn Seats",
        description: "Add LinkedIn accounts to your workspace",
        internalName: "linkedin_seats",
    },
    leadSearch: {
        id: "leadSearch",
        name: "Lead Search",
        description:
            "Search for potential leads that match your ideal customer profile",
        internalName: "lead_search_credits",
    },
    videoEmail: {
        id: "videoEmail",
        name: "Video Email",
        description: "Include personalized videos in your email campaigns",
        internalName: "video_credits",
    },
    teamSeats: {
        id: "teamSeats",
        name: "Team Seats",
        description: "Add team members to collaborate on campaigns",
        internalName: "seat_credits",
    },
    leadEnrichment: {
        id: "leadEnrichment",
        name: "Lead Enrichment",
        description:
            "Add additional data to your leads from our data providers",
        internalName: "lead_enrichment_credits",
    },
    accountFit: {
        id: "accountFit",
        name: "AI Research",
        description:
            "Analyze how well accounts match your ideal customer profile",
        internalName: "ai_research_credits",
    },
    leadFit: {
        id: "leadFit",
        name: "Lead Fit Analysis",
        description: "Analyze how well leads match your ideal customer profile",
        internalName: "customer_fit_credits",
    },
    premiumWarmup: {
        id: "premiumWarmup",
        name: "Premium Email Warmup",
        description: "Higher quality warmup service for email inboxes",
        internalName: "email_warmup_credits",
    },
    mailboxSetup: {
        id: "mailboxSetup",
        name: "Mailbox Setup",
        description:
            "Professional setup of email mailboxes for optimal deliverability",
        internalName: "one_time_setup_credits",
    },
    campaign: {
        id: "campaign",
        name: "Campaign",
        internalName: "campaign_credits",
    },
    workspace_credits: {
        id: "workspace_credits",
        name: "Workspace",
        internalName: "workspace_credits",
    },
};

export const getNextTierPlan = (
    currentPlan: string,
    pricingPlans: PricingPlan[],
): string | null => {
    const currentIndex = pricingPlans.findIndex(
        (plan) => plan.plan_name === currentPlan,
    );
    if (currentIndex === -1 || currentIndex === pricingPlans.length - 1) {
        return null;
    }

    return pricingPlans[currentIndex + 1]?.plan_name;
};

export const getAddOnUnitInfo: Record<string, AddOnUnitInfo> = {
    leadSearch: { unit: "per search" },
    videoEmail: { unit: "per video" },
    teamSeats: { unit: "per seat / month" },
    leadEnrichment: { unit: "per lead" },
    accountFit: { unit: "per account" },
    leadFit: { unit: "per analysis" },
    premiumWarmup: { unit: "per mailbox / month" },
    mailboxSetup: { unit: "per 10 mailboxes (one-time)" },
};

export const featureRequirements: Record<string, FeatureRequirement> = {
    exportCSV: { minimumPlan: "Starter Tier" },
    abTest: { minimumPlan: "Free Trial", limit: true },
    hubspotIntegration: { minimumPlan: "Pro Tier" },
    salesforceIntegration: { minimumPlan: "Pro Tier" },
    linkedinCampaigns: { minimumPlan: "Free Trial", limit: true },
    linkedinSeats: { minimumPlan: "Free Trial", limit: true },
};

export const addonMapping: AddonMapping = {
    leadSearch: "LeadSearchCredits",
    videoEmail: "VideoEmailCredits",
    teamSeats: "TeamSeats",
    leadEnrichment: "LeadEnrichment",
    accountFit: "AccountFitAnalysis",
    leadFit: "LeadFitAnalysis",
    premiumWarmup: "PremiumWarmup",
    mailboxSetup: "MailboxSetup",
};

export const planMeetsRequirement = (
    currentPlan: string,
    requiredPlan: string,
    pricingPlans: PricingPlan[],
): boolean => {
    const currentPlanLevel = pricingPlans?.find(
        (plan) => plan?.plan_name === currentPlan,
    )?.plan_level;
    const requiredPlanLevel = pricingPlans?.find(
        (plan) => plan?.plan_name === requiredPlan,
    )?.plan_level;

    return (currentPlanLevel ?? 0) >= (requiredPlanLevel ?? 0);
};

export const hasAvailableCredits = (limit: number, used: number): boolean => {
    const limitCredit = Number(limit);
    const usedCredit = Number(used);

    if (limitCredit === -1) {
        return true;
    }

    return usedCredit < limitCredit;
};

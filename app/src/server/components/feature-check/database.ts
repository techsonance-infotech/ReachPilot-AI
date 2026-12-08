import {
    FEATURES,
    getNextTierPlan,
    getAddOnUnitInfo,
    planMeetsRequirement,
    featureRequirements,
    hasAvailableCredits,
    addonMapping,
} from "./controller";
import { getAllSubscriptionCreditProducts } from "../subscription-credit-products/database";
import { getSubscriptionCredits } from "../subscription-usage/controller";
import { getSubscriptionUsage } from "../subscriptions/controller";
import * as db from "../subscriptions/database";
import { User } from "@supabase/supabase-js";
import { getAllPricingPlansSortByLevel } from "../plans/database";
import { WorkspaceRow } from "@reachpilot-ai/db";

interface Usage {
    export_csv_credits?: number;
    one_time_setup_credits: number;
    ab_tests?: number;
    linkedin_credits: number;
    lead_search_credits: number;
    video_credits: number;
    seat_credits: number;
    lead_enrichment_credits: number;
    customer_fit_credits: number;
    email_warmup_credits: number;
    campaign_credits: number;
    workspace_credits: number;
    salesforce_integration?: boolean;
    ai_research_credits: number;
    linkedin_campaigns?: number;
    linkedin_seats?: number;
    [key: string]: number | boolean | undefined;
}

interface Credit {
    [key: string]: number | boolean;
}

export interface FeatureCheckResponse {
    allowed: boolean;
    feature: { name: string; description?: string };
    user: {
        id: string;
        name: string;
    };
    plan: {
        current: string;
        next: string | null;
    };
    credits?: {
        limit: number;
        used: number;
        available: number;
        unlimited: boolean;
    } | null;
    reason?: string;
    upgrade?: {
        requiredPlan: string;
        currentPlan: string;
        limitText?: string;
    };
    addonCost?: number;
    addon?: {
        costText: string;
    } | null;
}

type FeatureId = keyof typeof FEATURES;

export async function checkFeatureAccess(
    featureId: FeatureId,
    user: User,
    workspace: WorkspaceRow,
): Promise<FeatureCheckResponse> {
    const subscription = await db.getActiveSubscriptionForWorkspace(workspace);
    const credit = await getSubscriptionCredits(subscription);
    const usage = await getSubscriptionUsage(subscription);

    const currentPlan = subscription?.pricing_plan?.plan_name ?? "Free Trial";
    const pricingPlans = await getAllPricingPlansSortByLevel();

    const nextTierPlan = getNextTierPlan(
        subscription?.pricing_plan?.plan_name,
        pricingPlans,
    );
    const used_credits = getUsedCredit(featureId, usage as Usage);
    const limit_credits = getCreditLimitValue(
        FEATURES[featureId].internalName,
        credit as Credit,
    );
    const AllAddonCostInfo = await getAllSubscriptionCreditProducts();

    const AddOnCostInfo = AllAddonCostInfo.find(
        (addOn) => addOn?.internal_name === FEATURES[featureId].internalName,
    );
    const addOnCost =
        AddOnCostInfo?.price_per_unit && AddOnCostInfo?.unit_amount
            ? AddOnCostInfo.price_per_unit / AddOnCostInfo.unit_amount
            : 0;

    type AddonFeatureId = keyof typeof addonMapping;
    const isAddonFeatureId = (id: string | number): id is AddonFeatureId =>
        typeof id === "string" && id in addonMapping;
    const addOnName = isAddonFeatureId(featureId)
        ? addonMapping[featureId]
        : undefined;
    const internalName = FEATURES[featureId]?.id;
    const costUnit =
        internalName in getAddOnUnitInfo
            ? getAddOnUnitInfo[internalName as keyof typeof getAddOnUnitInfo]
                  .unit
            : undefined;

    function getAddon() {
        if (!addOnName) {
            return null;
        }
        return {
            costText: `$${addOnCost} ${costUnit}`,
        };
    }

    const response: FeatureCheckResponse = {
        allowed: true,
        feature: {
            name: FEATURES[featureId].name,
            description: FEATURES[featureId].description,
        },
        user: {
            id: user.id,
            name:
                user.user_metadata?.full_name || user.user_metadata?.name || "",
        },
        plan: {
            current: currentPlan,
            next: nextTierPlan,
        },
    };

    // Check for paused subscription first for campaign-related features
    if (
        (featureId === "campaign" || featureId === "linkedinCampaigns") &&
        subscription?.status === "paused"
    ) {
        response.allowed = false;
        response.reason = "subscription_paused";
        response.upgrade = {
            requiredPlan: "Starter Tier",
            currentPlan: currentPlan,
            limitText:
                "Your free trial has ended and your subscription is currently paused. Please upgrade to a paid plan to resume creating campaigns.",
        };
        response.credits = null;
        return response;
    }

    // Check for cancelled subscription for campaign-related features
    if (
        (featureId === "campaign" || featureId === "linkedinCampaigns") &&
        subscription?.status === "cancelled"
    ) {
        response.allowed = false;
        response.reason = "subscription_cancelled";
        response.upgrade = {
            requiredPlan: "Starter Tier",
            currentPlan: currentPlan,
            limitText:
                "Your subscription has been cancelled. Please subscribe to a new plan to create campaigns.",
        };
        response.credits = null;
        return response;
    }

    switch (featureId) {
        case "exportCSV":
        case "hubspotIntegration":
        case "salesforceIntegration": {
            const requirement = featureRequirements[featureId];
            const hasRequiredPlan = planMeetsRequirement(
                currentPlan,
                requirement.minimumPlan,
                pricingPlans,
            );

            if (!hasRequiredPlan) {
                response.allowed = false;
                response.reason = "plan_upgrade_required";
                response.upgrade = {
                    requiredPlan: requirement.minimumPlan,
                    currentPlan: currentPlan,
                };
                response.credits = null;
                break;
            }
            // These features only require plan check, no credit limits
            break;
        }

        case "linkedinCampaigns": {
            const requirement = featureRequirements[featureId];
            const hasRequiredPlan = planMeetsRequirement(
                currentPlan,
                requirement.minimumPlan,
                pricingPlans,
            );

            if (!hasRequiredPlan) {
                response.allowed = false;
                response.reason = "plan_upgrade_required";
                response.upgrade = {
                    requiredPlan: requirement.minimumPlan,
                    currentPlan: currentPlan,
                };
                response.credits = null;
                break;
            }
            const used = usage["linkedin_campaigns"] || 0;
            const limit = credit["linkedin_campaigns"] || 0;
            const hasCredits = hasAvailableCredits(limit, used);
            if (!hasCredits) {
                response.allowed = false;
                response.reason = "limit_reached";
                response.upgrade = {
                    requiredPlan: nextTierPlan || "",
                    currentPlan: currentPlan,
                    limitText: `You've reached the limit of ${limit} LinkedIn Campaigns on the ${currentPlan} plan.`,
                };
                response.credits = {
                    limit: limit || 0,
                    used: used || 0,
                    available: limit === -1 ? -1 : Math.max(0, limit - used),
                    unlimited: limit === -1,
                };
                response.addonCost = addOnName ? addOnCost : 0;
                response.addon = getAddon();
            }
            break;
        }

        case "linkedinSeats": {
            const requirement = featureRequirements[featureId];
            const hasRequiredPlan = planMeetsRequirement(
                currentPlan,
                requirement.minimumPlan,
                pricingPlans,
            );

            if (!hasRequiredPlan) {
                response.allowed = false;
                response.reason = "plan_upgrade_required";
                response.upgrade = {
                    requiredPlan: requirement.minimumPlan,
                    currentPlan: currentPlan,
                };
                response.credits = null;
                break;
            }
            const used = usage["linkedin_seats"] || 0;
            const limit = credit["linkedin_seats"] || 0;
            const hasCredits = hasAvailableCredits(limit, used);
            if (!hasCredits) {
                response.allowed = false;
                response.reason = "limit_reached";
                response.upgrade = {
                    requiredPlan: nextTierPlan || "",
                    currentPlan: currentPlan,
                    limitText: `You've reached the limit of ${limit} LinkedIn Seats on the ${currentPlan} plan.`,
                };
                response.credits = {
                    limit: limit || 0,
                    used: used || 0,
                    available: limit === -1 ? -1 : Math.max(0, limit - used),
                    unlimited: limit === -1,
                };
                response.addonCost = addOnName ? addOnCost : 0;
                response.addon = getAddon();
            }
            break;
        }

        case "leadSearch":
        case "videoEmail":
        case "teamSeats":
        case "leadEnrichment":
        case "accountFit":
        case "leadFit":
        case "premiumWarmup":
        case "mailboxSetup":
        case "campaign":
        case "workspace_credits":
        case "abTest":
            const hasCredits = hasAvailableCredits(limit_credits, used_credits);

            if (!hasCredits) {
                response.allowed = false;
                response.reason = "limit_reached";
                response.upgrade = {
                    requiredPlan: nextTierPlan || "",
                    currentPlan: currentPlan,
                    limitText: `You've reached the limit of ${limit_credits} ${featureId} on the ${currentPlan} plan.`,
                };
                response.credits = {
                    limit: limit_credits || 0,
                    used: used_credits || 0,
                    available:
                        limit_credits === -1
                            ? -1
                            : Math.max(0, limit_credits - used_credits),
                    unlimited: limit_credits === -1,
                };
                response.addonCost = addOnName ? addOnCost : 0;
                response.addon = getAddon();
            }
            break;
        default:
            response.allowed = true;
    }

    return response;
}

function getUsedCredit(featureId: FeatureId, usage: Usage): number {
    switch (featureId) {
        case "exportCSV":
            return usage.export_csv_credits || 0;
        case "hubspotIntegration":
        case "salesforceIntegration":
            return usage.one_time_setup_credits;
        case "abTest":
            return usage.ab_tests || 0;
        case "linkedinCampaigns":
            return usage.linkedin_campaigns || 0;
        case "linkedinSeats":
            return usage.linkedin_seats || 0;
        case "leadSearch":
            return usage.lead_search_credits;
        case "videoEmail":
            return usage.video_credits;
        case "teamSeats":
            return usage.seat_credits;
        case "leadEnrichment":
            return usage.lead_enrichment_credits;
        case "accountFit":
            return usage.ai_research_credits;
        case "leadFit":
            return usage.customer_fit_credits;
        case "premiumWarmup":
            return usage.email_warmup_credits;
        case "mailboxSetup":
            return usage.one_time_setup_credits;
        case "campaign":
            return usage.campaign_credits;
        case "workspace_credits":
            return usage.workspace_credits;
        default:
            return 0;
    }
}

function getCreditLimitValue(internalName: string, credit: Credit): number {
    return credit.hasOwnProperty(internalName)
        ? Number(credit[internalName])
        : 0;
}

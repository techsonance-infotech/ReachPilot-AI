import { ApiError } from "@/common/models/api/ApiError";
import { getPricingPlan } from "@/server/components/plans/database";
import * as db from "@/server/components/subscriptions/database";
import {
    cancelStripeSubscription,
    getStripeSubscription,
    stripe,
} from "@/server/services/stripe";
import log from "@/server/utils/log";
import {
    SubscriptionRow,
    PricingPlanRow,
    subscriptionStatusType,
    WorkspaceRow,
    SubscriptionRowWithRelationships,
    SubscriptionUpdate,
    WithId,
    SubscriptionCreditColumn,
    subscriptionCreditSource,
    emailProxyStatus,
} from "@reachpilot-ai/db";
import dayjs from "@/common/utils/dayjs";
import {
    getAllWorkspacesBySubscription,
    getWorkspace,
    getWorkspaceBySubscriptionId,
    updateWorkspace,
} from "@/server/components/workspaces/database";
import {
    getCampaignsUsedInSubscription,
    getMailboxesUsedInSubscription,
    getEmailsUsedFromTransactions,
    getVideosUsedFromTransactions,
    getLinkedInCreditsUsedFromTransactions,
    getLinkedInCampaignsUsedInSubscription,
    getNumberOfImportedContactsFromTransactions,
    getNumberOfABTestsCreatedFromTransactions,
    getLeadSearchCreditsFromTransactions,
    getLeadEnrichmentCreditsFromTransactions,
    getWorkspacesUsedInSubscription,
    getPeopleUsedInSubscription,
    getPeopleInvitedFromSubscription,
    getCustomerFitCreditsFromTransactions,
    getBundleCreditsFromTransactions,
    getAiResearchCreditsFromTransactions,
    getEmailWarmupCreditsUsedFromTransactions,
    getLinkedInSeatsUsedInSubscription,
    getDedicatedIpsUsedInSubscription,
} from "@/server/components/subscription-usage/database";
import { StripeCheckoutSessionMetadata } from "@/app/api/webhook/route";
import { SubscriptionCredits } from "@/common/models/api/subscriptions";
import { getSubscriptionCredits } from "@/server/components/subscription-usage/controller";
import { getAllSubscriptionCreditProducts } from "../subscription-credit-products/database";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import Stripe from "stripe";
import config from "@/server/config";
import { autoResumePausedCampaigns } from "@/server/components/campaigns/database";
import { getLinkedInAccountsUsageForWorkspace } from "@/server/components/linkedin-accounts/credit-manager";
import { insertEmailProxy } from "@/server/components/email-proxies/database";

type CreateStripeCheckoutSessionOptions = {
    planId: string;
    isAnnual: boolean;
    workspaceId: string;
    selectedAddons: Array<{
        id: string;
        quantity?: number;
    }>;
};

type StripeLineItem = Stripe.InvoiceLineItem;

type StripeInvoiceEventData = Stripe.Invoice;

export async function createStripeCheckoutSession({
    planId,
    isAnnual,
    workspaceId,
    selectedAddons,
}: CreateStripeCheckoutSessionOptions) {
    try {
        const workspace = await getWorkspace(workspaceId);

        if (!workspace) {
            throw new ApiError({
                status: 404,
                message: "Workspace not found",
            });
        }

        // If the stripe_customer_id is not set in the workspace, try to get it from the stripe_subscription_id
        if (!workspace.stripe_customer_id) {
            const subscription =
                await db.getActiveSubscriptionForWorkspace(workspace);
            const stripeSubscriptionId = subscription.stripe_subscription_id;

            // Get the Stripe customer ID from the stripe_subscription_id and update the workspace with it
            if (stripeSubscriptionId) {
                const stripeSubscription =
                    await getStripeSubscription(stripeSubscriptionId);
                workspace.stripe_customer_id =
                    stripeSubscription.customer as string;
                await updateWorkspace({
                    id: workspace.id,
                    stripe_customer_id: workspace.stripe_customer_id,
                });
            }

            if (!workspace.stripe_customer_id) {
                log.warn("Workspace does not have a Stripe customer ID", {
                    workspaceId,
                    subscriptionId: subscription.id,
                });
            }
        }

        const pricingPlan = await getPricingPlan(planId);

        if (!pricingPlan) {
            throw new ApiError({
                status: 404,
                message: "Pricing plan not found",
            });
        }
        if (!pricingPlan.stripe_product_id) {
            log.error("Pricing plan invalid, missing stripe_product_id", {
                planId,
                plan: pricingPlan,
            });
            throw new ApiError({
                status: 500,
                message: "Pricing plan invalid",
            });
        }

        const currentSubscription =
            await db.getActiveSubscriptionForWorkspace(workspace);

        const currentIsAnnual = currentSubscription.renewal_period === "yearly";
        const isChangingBillingCycle = currentIsAnnual !== isAnnual;

        log.debug("Billing cycle status in checkout", {
            currentCycle: currentSubscription.renewal_period,
            newCycle: isAnnual ? "yearly" : "monthly",
            isChangingBillingCycle,
        });

        const prices = await stripe.prices.list({
            product: pricingPlan.stripe_product_id,
            active: true,
            recurring: { interval: isAnnual ? "year" : "month" },
        });

        if (prices.data.length === 0) {
            log.error("No prices found for the provided product ID.", {
                planId,
                pricingPlan,
            });
            throw new ApiError({
                status: 500,
                message: "Pricing plan invalid",
            });
        }

        const priceId = prices.data[0].id;
        const metadata: StripeCheckoutSessionMetadata = {
            id: pricingPlan.id,
            plan_id: planId,
            workspaceId,
            subscriptionId: workspace.subscription_id || "",
            preserveAddOns: isChangingBillingCycle ? "false" : "true",
        };

        const lineItems: { price: string; quantity: number }[] = [
            {
                price: priceId,
                quantity: 1,
            },
        ];

        if (
            !isChangingBillingCycle &&
            currentSubscription.stripe_subscription_id
        ) {
            try {
                const stripeSubscription = await getStripeSubscription(
                    currentSubscription.stripe_subscription_id,
                );

                if (stripeSubscription.items?.data) {
                    let mainPlanItemId = null;

                    if (pricingPlan.stripe_product_id) {
                        const mainPlanProduct = pricingPlan.stripe_product_id;
                        const mainPlanMatch =
                            stripeSubscription.items.data.find(
                                (item) =>
                                    item.price?.product === mainPlanProduct,
                            );
                        if (mainPlanMatch) {
                            mainPlanItemId = mainPlanMatch.id;
                        }
                    }

                    if (!mainPlanItemId) {
                        const currentPlan = await getPricingPlan(
                            currentSubscription.plan_id,
                        );
                        if (!currentPlan || !currentPlan.stripe_product_id) {
                            throw new ApiError({
                                status: 404,
                                message: "Current plan not found or invalid",
                            });
                        }

                        const freePlanMatch =
                            stripeSubscription.items.data.find(
                                (item) =>
                                    item.price?.product ===
                                    currentPlan.stripe_product_id,
                            );
                        if (freePlanMatch) {
                            mainPlanItemId = freePlanMatch.id;
                            log.debug("Found free plan as main plan", {
                                planId: currentPlan.id,
                                productId: currentPlan.stripe_product_id,
                            });
                        }
                    }
                    selectedAddons?.forEach((item) => {
                        lineItems.push({
                            price: item.id,
                            quantity: item.quantity ?? 1,
                        });
                    });
                }

                log.debug(
                    "Preserving add-ons when staying in same billing cycle",
                    {
                        addOnsCount: lineItems.length - 1,
                        billingCycle: isAnnual ? "yearly" : "monthly",
                    },
                );
            } catch (error) {
                log.error("Error retrieving add-ons for checkout session", {
                    error,
                    workspace,
                    currentSubscription,
                });
            }
        } else if (isChangingBillingCycle) {
            log.debug("Removing add-ons due to billing cycle change", {
                fromCycle: currentIsAnnual ? "yearly" : "monthly",
                toCycle: isAnnual ? "yearly" : "monthly",
            });
        }

        const session = await stripe.checkout.sessions.create({
            payment_method_types: ["card"],
            line_items: lineItems,
            customer: workspace.stripe_customer_id as string,
            mode: "subscription",
            metadata,
            subscription_data: {
                metadata,
            },
            success_url: `${config.app.URL}/settings/pricing?payment=success`,
            cancel_url: `${config.app.URL}/settings/pricing`,
            allow_promotion_codes: true,
        });

        return { id: session.id, url: session.url };
    } catch (error) {
        log.error("Stripe checkout error", {
            message: (error as Error).message || "Unknown error", // Cast error to Error type
        });

        throw new ApiError({
            status: 500,
            message:
                "An error occurred while creating a checkout session. Please try again.",
        });
    }
}

export type UpdateSubscriptionOptions = {
    subscription: SubscriptionRow;
    plan: PricingPlanRow;
    stripeSubscriptionId: string | null;
    newSubscriptionRenewalPeriod: "monthly" | "yearly";
};

export async function createFreePlanSubscriptionForWorkspace(
    workspace: WorkspaceRow,
    plan: PricingPlanRow,
) {
    const newSubscription = await db.insertSubscription({
        plan_id: plan.id,
        renewal_period: "monthly",
        renewal_date: dayjs().add(1, "month").toISOString(),
        start_date: dayjs().toISOString(),
        end_date: dayjs().add(1, "month").toISOString(),
        status: subscriptionStatusType.Values.active,
        auto_credit_topup: true,
        threshold: 90,
        topup_amount: 0,
        is_default: true,
    });

    await db.insertSubscriptionCredits({
        subscription_id: newSubscription.id,
        campaign_credits: plan.campaign_credits,
        email_credits: plan.email_credits,
        lead_search_credits: plan.lead_search_credits,
        lead_enrichment_credits: plan.lead_enrichment_credits,
        video_credits: plan.video_credits,
        customer_fit_credits: plan.customer_fit_credits,
        workspace_credits: plan.workspace_credits,
        seat_credits: plan.seat_credits,
        email_warmup_credits: plan.email_warmup_credits,
        linkedin_credits: plan.linkedin_credits,
        expires_at: dayjs().add(1, "month").toISOString(),
        bundle_credits: 0,
        one_time_setup_credits: 0,
        visitor_reveal_credits: plan.visitor_reveal_credits || 0,
        uploaded_contacts_per_month: plan.uploaded_contacts_per_month,
        reachpilot_leads_per_month: plan.reachpilot_leads_per_month,
        reachpilot_emails_per_month: plan.reachpilot_emails_per_month,
        ab_tests: plan.ab_tests,
        ai_research_credits: plan.ai_research_credits,
        chat_support: plan.chat_support,
        export_capabilities: plan.export_capabilities,
        advanced_analytics: plan.advanced_analytics,
        hubspot_integration: plan.hubspot_integration,
        salesforce_integration: plan.salesforce_integration,
        // LinkedIn-specific credits
        linkedin_campaigns: plan.linkedin_campaigns,
        linkedin_seats: plan.linkedin_seats,
        linkedin_connects_per_day: plan.linkedin_connects_per_day,
        linkedin_messages_per_day: plan.linkedin_messages_per_day,
        linkedin_interacts_per_day: plan.linkedin_interacts_per_day,
        linkedin_follows_per_day: plan.linkedin_follows_per_day,
        linkedin_leadsearch_per_day: plan.linkedin_leadsearch_per_day,
        linkedin_lead_credits: plan.linkedin_lead_credits || 0,
    });

    await updateWorkspace({
        id: workspace.id,
        subscription_id: newSubscription.id,
    });

    return newSubscription;
}

export async function renewSubscription(
    subscription: SubscriptionRowWithRelationships,
    // If the billing reason is subscription_cycle, set the expires_at to the renewal date
    // Otherwise, set it to null beacuse addon credits don't have an expiration date
    billing_reason?: string,
    eventData?: StripeInvoiceEventData,
) {
    log.debug("Renewing subscription", {
        subscriptionId: subscription.id,
        renewalDate: subscription.renewal_date,
        endDate: subscription.end_date,
        planName: subscription.pricing_plan.plan_name,
        period: subscription.renewal_period,
        billingReason: billing_reason,
    });
    const plan = subscription.pricing_plan;
    const isAnnual = plan.interval === "year";

    const updateData: WithId<SubscriptionUpdate> = {
        id: subscription.id,
        renewal_date: dayjs(subscription.renewal_date)
            .add(1, "month")
            .toISOString(),
        end_date: dayjs(subscription.end_date)
            .add(isAnnual ? 12 : 1, "month")
            .toISOString(),
    };

    await db.updateSubscription(updateData);

    const credits: Record<string, number> = {};

    // For subscription cycle renewals, add base plan credits
    if (billing_reason === "subscription_cycle") {
        log.debug("Adding base plan credits for subscription cycle renewal", {
            planId: plan.id,
            planName: plan.plan_name,
        });

        credits.campaign_credits = plan.campaign_credits;
        credits.email_credits = plan.email_credits;
        credits.lead_search_credits = plan.lead_search_credits;
        credits.lead_enrichment_credits = plan.lead_enrichment_credits;
        credits.video_credits = plan.video_credits;
        credits.customer_fit_credits = plan.customer_fit_credits;
        credits.workspace_credits = plan.workspace_credits;
        credits.seat_credits = plan.seat_credits;
        credits.email_warmup_credits = plan.email_warmup_credits;
        credits.linkedin_credits = plan.linkedin_credits;
        credits.uploaded_contacts_per_month = plan.uploaded_contacts_per_month;
        credits.reachpilot_leads_per_month = plan.reachpilot_leads_per_month;
        credits.reachpilot_emails_per_month = plan.reachpilot_emails_per_month;
        credits.ab_tests = plan.ab_tests;
        credits.ai_research_credits = plan.ai_research_credits;
        credits.dedicated_ip_credits = plan.dedicated_ip_credits || 0;
        // LinkedIn-specific credits
        credits.linkedin_campaigns = plan.linkedin_campaigns;
        credits.linkedin_seats = plan.linkedin_seats;
        credits.linkedin_connects_per_day = plan.linkedin_connects_per_day;
        credits.linkedin_messages_per_day = plan.linkedin_messages_per_day;
        credits.linkedin_interacts_per_day = plan.linkedin_interacts_per_day;
        credits.linkedin_follows_per_day = plan.linkedin_follows_per_day;
        credits.linkedin_leadsearch_per_day = plan.linkedin_leadsearch_per_day;
        credits.visitor_reveal_credits = plan.visitor_reveal_credits || 0;
    }

    if (eventData?.lines?.data) {
        const lineItemsBySubscriptionItem = new Map<string, StripeLineItem[]>();

        for (const lineItem of eventData.lines.data) {
            const subscriptionItem =
                typeof lineItem.subscription_item === "string"
                    ? lineItem.subscription_item
                    : lineItem.subscription_item?.id;

            if (!subscriptionItem) {
                continue;
            }

            if (!lineItemsBySubscriptionItem.has(subscriptionItem)) {
                lineItemsBySubscriptionItem.set(subscriptionItem, []);
            }
            lineItemsBySubscriptionItem.get(subscriptionItem)?.push(lineItem);
        }

        const creditProducts = await getAllSubscriptionCreditProducts();
        for (const [_, items] of lineItemsBySubscriptionItem) {
            const newItem = items.find((item) => item.amount > 0);
            const oldItem = items.find((item) => item.amount < 0);

            if (!newItem) {
                continue;
            }

            const priceId = newItem.price?.id;
            if (!priceId) {
                continue;
            }

            const newQuantity = newItem.quantity || 0;
            const oldQuantity = oldItem?.quantity || 0;
            const quantityDifference = newQuantity - oldQuantity;

            for (const product of creditProducts) {
                const price = await stripe.prices.retrieve(
                    product.stripe_price_id,
                );
                if (
                    priceId === product.stripe_price_id ||
                    price.product === newItem.price?.product
                ) {
                    // For addon credits, add to existing credits (don't override plan credits)
                    const currentAddonCredits =
                        credits[product.internal_name] || 0;
                    credits[product.internal_name] =
                        currentAddonCredits + quantityDifference;

                    log.debug("Adding addon credits", {
                        creditType: product.internal_name,
                        quantity: quantityDifference,
                        totalForType: credits[product.internal_name],
                    });
                    break;
                }
            }
        }
    }

    if (credits.dedicated_ip_credits > 0) {
        const workspace = await getWorkspaceBySubscriptionId(subscription.id);
        if (!workspace) {
            log.error("Workspace not found for subscription", {
                subscriptionId: subscription.id,
            });
            throw new ApiError({
                status: 500,
                message: "Workspace not found for subscription",
            });
        }

        for (let i = 0; i < credits.dedicated_ip_credits; i++) {
            await insertEmailProxy({
                workspace_id: workspace.id,
                status: emailProxyStatus.Values.Pending,
            });
        }
    }

    // Calculate expiration date
    const nextRenewalDate =
        updateData.renewal_date ||
        dayjs(subscription.renewal_date).add(1, "month").toISOString();

    await db.insertSubscriptionCredits({
        ai_research_credits: credits.ai_research_credits || 0,
        campaign_credits: credits.campaign_credits || 0,
        email_credits: credits.email_credits || 0,
        lead_search_credits: credits.lead_search_credits || 0,
        lead_enrichment_credits: credits.lead_enrichment_credits || 0,
        video_credits: credits.video_credits || 0,
        customer_fit_credits: credits.customer_fit_credits || 0,
        workspace_credits: credits.workspace_credits || 0,
        seat_credits: credits.seat_credits || 0,
        email_warmup_credits: credits.email_warmup_credits || 0,
        linkedin_credits: credits.linkedin_credits || 0,
        subscription_id: subscription.id,
        expires_at:
            billing_reason === "subscription_cycle" ? nextRenewalDate : null,
        bundle_credits: credits.bundle_credits || 0,
        one_time_setup_credits: credits.one_time_setup_credits || 0,
        visitor_reveal_credits: credits.visitor_reveal_credits || 0,
        uploaded_contacts_per_month: credits.uploaded_contacts_per_month || 0,
        reachpilot_leads_per_month: credits.reachpilot_leads_per_month || 0,
        reachpilot_emails_per_month: credits.reachpilot_emails_per_month || 0,
        ab_tests: credits.ab_tests || 0,
        chat_support: plan.chat_support,
        export_capabilities: plan.export_capabilities,
        advanced_analytics: plan.advanced_analytics,
        hubspot_integration: plan.hubspot_integration,
        salesforce_integration: plan.salesforce_integration,
        source:
            billing_reason === "subscription_cycle"
                ? subscriptionCreditSource.Values.Plan
                : subscriptionCreditSource.Values.Addon,
        dedicated_ip_credits: credits.dedicated_ip_credits || 0,
        // LinkedIn-specific credits
        linkedin_campaigns: credits.linkedin_campaigns || 0,
        linkedin_seats: credits.linkedin_seats || 0,
        linkedin_connects_per_day: credits.linkedin_connects_per_day || 0,
        linkedin_messages_per_day: credits.linkedin_messages_per_day || 0,
        linkedin_interacts_per_day: credits.linkedin_interacts_per_day || 0,
        linkedin_follows_per_day: credits.linkedin_follows_per_day || 0,
        linkedin_leadsearch_per_day: credits.linkedin_leadsearch_per_day || 0,
        linkedin_lead_credits: credits.linkedin_lead_credits || 0,
    });

    if (billing_reason === "subscription_cycle") {
        const result = await manageAddonCreditsOnRenewal(subscription);
        if (result) {
            return result;
        }
    }
}

const manageAddonCreditsOnRenewal = async (
    subscription: SubscriptionRowWithRelationships,
) => {
    const supabase = createSupabaseServiceClient();
    const nonCreditColumns = new Set([
        "id",
        "created_at",
        "updated_at",
        "subscription_id",
        "expires_at",
        "advanced_analytics",
        "chat_support",
        "export_capabilities",
        "hubspot_integration",
        "salesforce_integration",
    ]);

    try {
        const subscriptionId = subscription.id;
        const { data: credits, error: creditsError } = await supabase
            .from("subscription_credits")
            .select("*")
            .eq("subscription_id", subscriptionId)
            .order("created_at", { ascending: false });

        if (creditsError) {
            log.error("Error fetching subscription credits", {
                error: creditsError,
                subscriptionId,
            });
            throw creditsError;
        }

        const usages = await getSubscriptionUsage(subscription);

        const today = new Date();

        const addonCredits = credits.filter((c) => c.expires_at === null);

        const activeCreditTypes = new Set<keyof SubscriptionCreditColumn>();
        if (addonCredits.length > 0) {
            const allColumns = Object.keys(addonCredits[0]) as Array<
                keyof SubscriptionCreditColumn
            >;
            const validColumns = allColumns.filter(
                (column): column is keyof SubscriptionCreditColumn =>
                    !nonCreditColumns.has(column),
            );

            validColumns.forEach((column) => {
                if (
                    addonCredits.some((c) => {
                        const value = c[column];
                        return typeof value === "number" && value > 0;
                    })
                ) {
                    activeCreditTypes.add(column);
                }
            });
        }

        for (const creditType of activeCreditTypes) {
            const typeAddonCredits = addonCredits.filter((c) => {
                const value = c[creditType];
                return typeof value === "number" && value > 0;
            });

            const activeCredits = credits.filter((c) => {
                const value = c[creditType];
                return (
                    c.expires_at &&
                    new Date(c.expires_at) >= today &&
                    typeof value === "number" &&
                    value > 0
                );
            });

            const totalLimit = [...typeAddonCredits, ...activeCredits].reduce(
                (sum, credit) => {
                    const value = credit[creditType];
                    return sum + (typeof value === "number" ? value : 0);
                },
                0,
            );

            const totalUsage =
                (usages[creditType as keyof typeof usages] as number) || 0;

            const remainingCredits = totalLimit - totalUsage;

            for (const addonCredit of typeAddonCredits) {
                const currentValue = addonCredit[creditType];
                if (typeof currentValue !== "number") {
                    continue;
                }

                if (remainingCredits === 0) {
                    // Case 1: All credits have been used
                    const { error: updateError } = await supabase
                        .from("subscription_credits")
                        .update({ expires_at: today.toISOString() })
                        .eq("id", addonCredit.id);

                    if (updateError) {
                        log.error(
                            "Error updating subscription credit expiration",
                            {
                                error: updateError,
                                creditId: addonCredit.id,
                            },
                        );
                        throw updateError;
                    }
                } else if (remainingCredits < currentValue) {
                    // Case 2: Partially used credits
                    const { error: updateError } = await supabase
                        .from("subscription_credits")
                        .update({ [creditType]: remainingCredits })
                        .eq("id", addonCredit.id);

                    if (updateError) {
                        log.error("Error updating subscription credit amount", {
                            error: updateError,
                            creditId: addonCredit.id,
                        });
                        throw updateError;
                    }
                } else if (remainingCredits >= currentValue) {
                    // Case 3: fully available credits
                    const { error: updateError } = await supabase
                        .from("subscription_credits")
                        .update({ [creditType]: currentValue })
                        .eq("id", addonCredit.id);

                    if (updateError) {
                        log.error("Error updating subscription credit amount", {
                            error: updateError,
                            creditId: addonCredit.id,
                        });
                        throw updateError;
                    }
                }
            }

            return {
                success: true,
                message: "Subscription renewed successfully",
            };
        }
    } catch (error) {
        log.error("Error in subscription renewal", {
            error,
            subscriptionId: subscription.id,
        });
        throw error;
    }
};

export async function getSubscriptionUsage(
    subscription: SubscriptionRow,
): Promise<SubscriptionCredits> {
    const campaignsUsed = await getCampaignsUsedInSubscription(subscription);
    // const workspacesUsed =
    //     await getUsedWorkspacesFromTransactions(subscription);
    const workspacesUsed = await getWorkspacesUsedInSubscription(subscription);
    const emailsUsed = await getEmailsUsedFromTransactions(subscription);
    const peopleUsed = await getPeopleUsedInSubscription(subscription);
    const peopleInvited = await getPeopleInvitedFromSubscription(subscription);
    const leadSearchCreditsUsed =
        await getLeadSearchCreditsFromTransactions(subscription);
    const leadEnrichmentCreditsUsed =
        await getLeadEnrichmentCreditsFromTransactions(subscription);
    const videosUsed = await getVideosUsedFromTransactions(subscription);
    const emailWarmupCredits =
        await getEmailWarmupCreditsUsedFromTransactions(subscription);
    const linkedinCredits =
        await getLinkedInCreditsUsedFromTransactions(subscription);
    const numberOfImportedContacts =
        await getNumberOfImportedContactsFromTransactions(subscription);
    const numberOfABTestsCreated =
        await getNumberOfABTestsCreatedFromTransactions(subscription);
    const mailboxesUsed = await getMailboxesUsedInSubscription(subscription);
    const customerFitCredits =
        await getCustomerFitCreditsFromTransactions(subscription);
    const bundleCredits = await getBundleCreditsFromTransactions(subscription);
    const aiResearchSearchCredits =
        await getAiResearchCreditsFromTransactions(subscription);
    const dedicatedIpCredits =
        await getDedicatedIpsUsedInSubscription(subscription);

    // LinkedIn-specific usage tracking
    const linkedinCampaignsUsed =
        await getLinkedInCampaignsUsedInSubscription(subscription);
    const linkedinSeatsUsed =
        await getLinkedInSeatsUsedInSubscription(subscription);

    // Get LinkedIn account usage for workspace-based tracking
    const supabase = createSupabaseServiceClient();
    const { data: workspace, error: workspaceError } = await supabase
        .from("workspaces")
        .select("id")
        .eq("subscription_id", subscription.id)
        .single();

    let linkedinAccountUsage = {
        linkedin_connect_used: 0,
        linkedin_message_used: 0,
        linkedin_interact_used: 0,
        linkedin_follow_used: 0,
        linkedin_leadsearch_used: 0,
    };

    if (workspace && !workspaceError) {
        linkedinAccountUsage = await getLinkedInAccountsUsageForWorkspace(
            workspace.id,
        );
    }

    // Use LinkedIn account usage for the specific credit types
    const linkedinConnectsUsed = linkedinAccountUsage.linkedin_connect_used;
    const linkedinMessagesUsed = linkedinAccountUsage.linkedin_message_used;
    const linkedinInteractionsUsed =
        linkedinAccountUsage.linkedin_interact_used;
    const linkedinFollowsUsed = linkedinAccountUsage.linkedin_follow_used;
    const linkedinLeadsearchesUsed =
        linkedinAccountUsage.linkedin_leadsearch_used;

    const reachpilot_leads_per_month = 0;
    const reachpilot_emails_per_month = 0;

    return {
        campaign_credits: campaignsUsed,
        workspace_credits: workspacesUsed,
        email_credits: emailsUsed ?? 0,
        seat_credits: peopleUsed + peopleInvited.length,
        lead_search_credits: leadSearchCreditsUsed,
        lead_enrichment_credits: leadEnrichmentCreditsUsed,
        video_credits: videosUsed ?? 0,
        customer_fit_credits: customerFitCredits ?? 0,
        email_warmup_credits: emailWarmupCredits,
        linkedin_credits: linkedinCredits ?? 0,
        bundle_credits: bundleCredits ?? 0,
        one_time_setup_credits: mailboxesUsed,
        visitor_reveal_credits: 0,
        uploaded_contacts_per_month: numberOfImportedContacts ?? 0,
        reachpilot_leads_per_month,
        ai_research_credits: +(aiResearchSearchCredits ?? 0).toFixed(2),
        reachpilot_emails_per_month, // Need to confirm if this is a duplicate of email_credits
        ab_tests: numberOfABTestsCreated ?? 0,
        dedicated_ip_credits: dedicatedIpCredits ?? 0,
        // LinkedIn-specific usage
        linkedin_campaigns: linkedinCampaignsUsed,
        linkedin_seats: linkedinSeatsUsed,
        linkedin_connects_per_day: linkedinConnectsUsed,
        linkedin_messages_per_day: linkedinMessagesUsed,
        linkedin_interacts_per_day: linkedinInteractionsUsed,
        linkedin_follows_per_day: linkedinFollowsUsed,
        linkedin_leadsearch_per_day: linkedinLeadsearchesUsed,
        linkedin_lead_credits: 0,
    };
}

export async function processBoughtSubscription(
    workspaceId: string,
    stripeSubscriptionId: string,
    planId: string,
    metadata?: StripeCheckoutSessionMetadata,
) {
    log.debug("Handling bought subscription", {
        workspaceId,
        stripeSubscriptionId,
        metadata,
    });

    const workspace = await getWorkspace(workspaceId);
    if (!workspace) {
        log.error("Workspace not found", {
            workspaceId,
        });
        throw new Error("Workspace not found");
    }

    const currentUserSubscription =
        await db.getActiveSubscriptionForWorkspace(workspace);

    const currentPricingPlan = await getPricingPlan(
        currentUserSubscription.plan_id,
    );
    if (!currentPricingPlan) {
        log.error("Current pricing plan not found", {
            currentUserSubscription,
        });
        throw new Error("Plan Not Found");
    }

    const newPlanId = planId;
    const newPricingPlan = await getPricingPlan(newPlanId);
    if (!newPricingPlan) {
        log.error("New pricing plan not found", {
            newPlanId,
        });
        throw new Error("Plan Not Found");
    }

    const stripeSubscription =
        await getStripeSubscription(stripeSubscriptionId);
    log.debug("Got stripe subscription", {
        stripeSubscription,
    });

    const isAnnual = stripeSubscription.items.data[0].plan.interval === "year";
    const newSubscriptionRenewalPeriod = isAnnual ? "yearly" : "monthly";
    const subscriptionDurationInMonths =
        newSubscriptionRenewalPeriod === "monthly" ? 1 : 12;

    const shouldPreserveAddOns = metadata?.preserveAddOns === "true";

    const currentIsAnnual = currentUserSubscription.renewal_period === "yearly";
    const isChangingBillingCycle =
        (isAnnual && !currentIsAnnual) || (!isAnnual && currentIsAnnual);

    log.debug("Billing cycle and add-on status in processBoughtSubscription", {
        currentCycle: currentUserSubscription.renewal_period,
        newCycle: newSubscriptionRenewalPeriod,
        isChangingBillingCycle,
        shouldPreserveAddOns,
        metadataValue: metadata?.preserveAddOns,
    });

    // Reset plan based credits for the current subscription
    await db.resetPlanBasedCredits(currentUserSubscription.id);

    // If the user is upgrading to the same plan (monthly to yearly)
    const isUpgradingToSamePlan =
        newPricingPlan.id === currentPricingPlan.id &&
        newSubscriptionRenewalPeriod === "yearly";

    const status =
        (newPricingPlan.monthly_price || 0) >
            currentPricingPlan.monthly_price || isUpgradingToSamePlan
            ? "upgrade"
            : "downgrade";

    await db.updateSubscription({
        id: currentUserSubscription.id,
        is_default: false,
        status,
    });

    if (currentUserSubscription.stripe_subscription_id) {
        await cancelStripeSubscription(
            currentUserSubscription.stripe_subscription_id,
        );
    }

    const previousPlan = await getPricingPlan(currentUserSubscription.plan_id);
    if (!previousPlan) {
        throw new Error("Previous plan not found");
    }

    const newSubscription = await db.insertSubscription({
        plan_id: newPricingPlan.id,
        renewal_period: newSubscriptionRenewalPeriod,
        renewal_date: dayjs().add(1, "month").toISOString(),
        start_date: dayjs().toISOString(),
        end_date: dayjs()
            .add(subscriptionDurationInMonths, "month")
            .toISOString(),
        status: subscriptionStatusType.Values.active,
        auto_credit_topup: currentUserSubscription.auto_credit_topup,
        threshold: currentUserSubscription.threshold,
        topup_amount: currentUserSubscription.topup_amount,
        is_default: true,
        stripe_subscription_id: stripeSubscriptionId,
    });

    let addonCredits = {
        bundle_credits: 0,
        one_time_setup_credits: 0,
    };

    if (shouldPreserveAddOns) {
        const currentCredits = await getSubscriptionCredits(
            currentUserSubscription,
        );
        addonCredits = {
            bundle_credits: currentCredits.bundle_credits || 0,
            one_time_setup_credits: currentCredits.one_time_setup_credits || 0,
        };

        log.debug("Preserving add-on credits", {
            bundleCredits: addonCredits.bundle_credits,
            setupCredits: addonCredits.one_time_setup_credits,
        });
    }

    await db.insertSubscriptionCredits({
        subscription_id: newSubscription.id,
        campaign_credits: newPricingPlan.campaign_credits,
        email_credits: newPricingPlan.email_credits,
        lead_search_credits: newPricingPlan.lead_search_credits,
        lead_enrichment_credits: newPricingPlan.lead_enrichment_credits,
        video_credits: newPricingPlan.video_credits,
        customer_fit_credits: newPricingPlan.customer_fit_credits,
        workspace_credits: newPricingPlan.workspace_credits,
        seat_credits: newPricingPlan.seat_credits,
        email_warmup_credits: newPricingPlan.email_warmup_credits,
        linkedin_credits: newPricingPlan.linkedin_credits,
        expires_at: dayjs().add(1, "month").toISOString(),
        bundle_credits: addonCredits.bundle_credits,
        one_time_setup_credits: addonCredits.one_time_setup_credits,
        visitor_reveal_credits: newPricingPlan.visitor_reveal_credits || 0,
        uploaded_contacts_per_month: newPricingPlan.uploaded_contacts_per_month,
        reachpilot_leads_per_month: newPricingPlan.reachpilot_leads_per_month,
        reachpilot_emails_per_month: newPricingPlan.reachpilot_emails_per_month,
        ab_tests: newPricingPlan.ab_tests,
        ai_research_credits: newPricingPlan.ai_research_credits,
        chat_support: newPricingPlan.chat_support,
        export_capabilities: newPricingPlan.export_capabilities,
        advanced_analytics: newPricingPlan.advanced_analytics,
        hubspot_integration: newPricingPlan.hubspot_integration,
        salesforce_integration: newPricingPlan.salesforce_integration,
        // LinkedIn-specific credits
        linkedin_campaigns: newPricingPlan.linkedin_campaigns,
        linkedin_seats: newPricingPlan.linkedin_seats,
        linkedin_connects_per_day: newPricingPlan.linkedin_connects_per_day,
        linkedin_messages_per_day: newPricingPlan.linkedin_messages_per_day,
        linkedin_interacts_per_day: newPricingPlan.linkedin_interacts_per_day,
        linkedin_follows_per_day: newPricingPlan.linkedin_follows_per_day,
        linkedin_leadsearch_per_day: newPricingPlan.linkedin_leadsearch_per_day,
        linkedin_lead_credits: newPricingPlan.linkedin_lead_credits || 0,
    });

    await db.updateSubscriptionCreditsSubscriptionId(
        currentUserSubscription.id,
        newSubscription.id,
    );

    const workspaces = await getAllWorkspacesBySubscription(
        currentUserSubscription.id,
    );
    await Promise.all(
        workspaces.map((workspace) =>
            updateWorkspace({
                id: workspace.id,
                subscription_id: newSubscription.id,
            }),
        ),
    );

    // Auto-resume campaigns that were paused due to insufficient credits
    if (status === "upgrade") {
        try {
            log.info(
                "Plan upgrade detected, checking for paused campaigns to resume",
                {
                    workspaceId,
                    newPlanId: newPricingPlan.id,
                    previousPlanId: currentPricingPlan.id,
                    workspaceCount: workspaces.length,
                },
            );

            // Pass the new subscription ID directly to auto-resume campaigns
            const resumeResult = await autoResumePausedCampaigns(
                newSubscription.id,
                `Plan upgraded to ${newPricingPlan.plan_name}`,
            );

            log.info("Auto-resume campaigns completed", {
                workspaceId,
                ...resumeResult,
            });
        } catch (error) {
            log.error("Failed to auto-resume campaigns after plan upgrade", {
                error,
                workspaceId,
                newPlanId: newPricingPlan.id,
            });
        }
    }
}

export async function processBoughtBundle(
    workspaceId: string,
    bundle_credits: number,
) {
    const workspace = await getWorkspace(workspaceId);
    if (!workspace) {
        log.error("Workspace not found", {
            workspaceId,
        });
        throw new Error("Workspace not found");
    }

    const currentUserSubscription =
        await db.getActiveSubscriptionForWorkspace(workspace);

    if (!currentUserSubscription) {
        log.error("User Subscription not found", {
            currentUserSubscription,
        });
        throw new Error("User Subscription Not Found");
    }

    await db.insertSubscriptionCredits({
        subscription_id: currentUserSubscription.id,
        campaign_credits: 0,
        email_credits: 0,
        lead_search_credits: 0,
        lead_enrichment_credits: 0,
        video_credits: 0,
        customer_fit_credits: 0,
        workspace_credits: 0,
        seat_credits: 0,
        email_warmup_credits: 0,
        linkedin_credits: 0,
        bundle_credits,
        one_time_setup_credits: 0,
        expires_at: dayjs().add(1, "month").toISOString(),
        visitor_reveal_credits: 0,
        uploaded_contacts_per_month: 0,
        reachpilot_leads_per_month: 0,
        reachpilot_emails_per_month: 0,
        ab_tests: 0,
        ai_research_credits: 0,
        source: subscriptionCreditSource.Values.Addon,
        // LinkedIn-specific credits
        linkedin_campaigns: 0,
        linkedin_seats: 0,
        linkedin_connects_per_day: 0,
        linkedin_messages_per_day: 0,
        linkedin_interacts_per_day: 0,
        linkedin_follows_per_day: 0,
        linkedin_leadsearch_per_day: 0,
        linkedin_lead_credits: 0,
    });
}

export async function checkBundleBalance(
    subscription: SubscriptionRow,
): Promise<number> {
    const subscriptionCredits = await getSubscriptionCredits(subscription);
    if (+subscriptionCredits.bundle_credits <= 0) {
        return 0;
    }

    const creditUsage = await getSubscriptionUsage(subscription);

    let bundleCreditLeft = +subscriptionCredits.bundle_credits;

    const creditTypes: Array<keyof typeof subscriptionCredits> = [
        "campaign_credits",
        "workspace_credits",
        "email_credits",
        "seat_credits",
        "lead_search_credits",
        "lead_enrichment_credits",
        "video_credits",
        "customer_fit_credits",
        "email_warmup_credits",
        "linkedin_credits",
        "uploaded_contacts_per_month",
        "reachpilot_leads_per_month",
        "reachpilot_emails_per_month",
        "ab_tests",
        "ai_research_credits",
    ];

    creditTypes.forEach((creditType) => {
        if (
            typeof subscriptionCredits[creditType] === "boolean" ||
            typeof creditUsage[creditType] === "boolean" ||
            !subscriptionCredits[creditType] ||
            !creditUsage[creditType]
        ) {
            return;
        }
        const creditLeft =
            subscriptionCredits[creditType] - creditUsage[creditType];
        if (creditLeft < 0) {
            bundleCreditLeft -= creditLeft;
        }
    });

    return Math.max(bundleCreditLeft, 0);
}

export async function getLinkedInCreditsForWorkspace(
    workspaceId: string,
): Promise<{
    linkedin_campaigns: number;
    linkedin_seats: number;
    linkedin_connects_per_day: number;
    linkedin_messages_per_day: number;
    linkedin_interacts_per_day: number;
    linkedin_follows_per_day: number;
    linkedin_leadsearch_per_day: number;
    linkedin_lead_credits: number;
}> {
    const workspace = await getWorkspace(workspaceId);
    if (!workspace) {
        throw new ApiError({
            status: 404,
            message: "Workspace not found",
        });
    }

    const subscription = await db.getActiveSubscriptionForWorkspace(workspace);
    if (!subscription) {
        throw new ApiError({
            status: 404,
            message: "No active subscription found",
        });
    }

    const credits = await db.getSubscriptionCredits(subscription);
    if (!credits) {
        throw new ApiError({
            status: 404,
            message: "No credits found",
        });
    }

    // Return only LinkedIn-related fields
    return {
        linkedin_campaigns: credits.linkedin_campaigns,
        linkedin_seats: credits.linkedin_seats,
        linkedin_connects_per_day: credits.linkedin_connects_per_day,
        linkedin_messages_per_day: credits.linkedin_messages_per_day,
        linkedin_interacts_per_day: credits.linkedin_interacts_per_day,
        linkedin_follows_per_day: credits.linkedin_follows_per_day,
        linkedin_leadsearch_per_day: credits.linkedin_leadsearch_per_day,
        linkedin_lead_credits: credits.linkedin_lead_credits,
    };
}

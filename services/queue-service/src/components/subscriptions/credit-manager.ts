import {
    SubscriptionRow,
    CreditType,
    creditType,
    CampaignRow,
} from "@reachpilot-ai/db";
import dayjs from "dayjs";
import log from "@/utils/log";
import { createPaymentIntent } from "@/components/payments/payment-intent";
import {
    getCampaign,
    getSubscriptionCredits,
    insertCreditUsageTransaction,
    insertSubscriptionCredits,
    pauseCampaign,
    updateCampaign,
} from "@/components/subscriptions/database";
import {
    getSubscriptionUsage,
    SubscriptionCredits,
} from "@/components/subscriptions/controller";

interface CreditDeductionParams {
    creditType: CreditType;
    amount: number;
    description?: string;
    campaignId?: string;
}

interface CampaignCreditInfo {
    id: string;
    credit_limit: number | null;
    auto_purchased_credits: number;
    auto_purchase_bundle_credit: boolean;
}

const BUNDLE_COMPATIBLE_CREDITS = new Set<CreditType>([
    creditType.Values.lead_search_credits,
    creditType.Values.video_credits,
    creditType.Values.lead_enrichment_credits,
    creditType.Values.ai_research_credits,
    creditType.Values.customer_fit_credits,
    creditType.Values.linkedin_campaigns,
    creditType.Values.linkedin_seats,
    creditType.Values.visitor_reveal_credits,
]);

interface CreditAvailability {
    hasEnoughCredits: boolean;
    shouldUseBundleCredits: boolean;
    availableCredits: number;
    currentUsage: number;
    totalRequiredCredits: number;
    bundleCredits: number;
    bundleUsage: number;
    totalRequiredBundleCredits: number;
}

function checkCreditAvailability(
    _creditType: CreditType,
    amount: number,
    subscriptionCredits: SubscriptionCredits,
    subscriptionUsage: SubscriptionCredits,
): CreditAvailability {
    const creditKey = _creditType as keyof SubscriptionCredits;
    const availableCredits = Number(subscriptionCredits[creditKey]) || 0;
    const currentUsage = Number(subscriptionUsage[creditKey]) || 0;
    const totalRequiredCredits = currentUsage + amount;

    const bundleCredits = Number(subscriptionCredits.bundle_credits) || 0;
    const bundleUsage = Number(subscriptionUsage.bundle_credits) || 0;
    const totalRequiredBundleCredits = bundleUsage + amount;

    const canUseBundleCredits = BUNDLE_COMPATIBLE_CREDITS.has(_creditType);

    if (availableCredits >= totalRequiredCredits) {
        return {
            hasEnoughCredits: true,
            shouldUseBundleCredits: false,
            availableCredits,
            currentUsage,
            totalRequiredCredits,
            bundleCredits,
            bundleUsage,
            totalRequiredBundleCredits,
        };
    }

    if (canUseBundleCredits && bundleCredits >= totalRequiredBundleCredits) {
        return {
            hasEnoughCredits: true,
            shouldUseBundleCredits: true,
            availableCredits,
            currentUsage,
            totalRequiredCredits,
            bundleCredits,
            bundleUsage,
            totalRequiredBundleCredits,
        };
    }

    return {
        hasEnoughCredits: false,
        shouldUseBundleCredits: canUseBundleCredits,
        availableCredits,
        currentUsage,
        totalRequiredCredits,
        bundleCredits,
        bundleUsage,
        totalRequiredBundleCredits,
    };
}

function checkCampaignCreditLimit(campaign: CampaignRow, amount: number): void {
    if (campaign.credit_limit === 0 || campaign.credit_limit === null) {
        return;
    }

    const totalUsed = (campaign.auto_purchased_credits || 0) + amount;
    if (totalUsed > campaign.credit_limit) {
        log.warn("Campaign credit limit would be exceeded", {
            campaignId: campaign.id,
            creditLimit: campaign.credit_limit,
            currentUsed: campaign.auto_purchased_credits,
            attemptedAmount: amount,
            totalUsed,
        });
        throw new Error("Campaign credit limit would be exceeded");
    }
}

async function handleAutoPurchase(
    subscription: SubscriptionRow,
    campaign: CampaignRow,
    _creditType: CreditType,
    totalRequiredBundleCredits: number,
): Promise<number> {
    log.info("Auto-purchase enabled, creating payment intent", {
        campaignId: campaign.id,
        subscriptionId: subscription.id,
        creditType: _creditType,
    });

    const { purchaseAmount, shouldPause } =
        await calculatePurchaseAmount(campaign);

    if (shouldPause) {
        log.warn("Campaign should be paused due to credit limit", {
            campaignId: campaign.id,
            purchaseAmount,
        });
        await pauseCampaign(
            campaign.id,
            _creditType,
            "Campaign credit limit reached",
            log,
        );
        throw new Error("Campaign credit limit reached");
    }

    const result = await createAutoReplenishPaymentIntent(
        subscription,
        _creditType,
        purchaseAmount,
        { ...campaign },
    );

    if (!result.success) {
        log.error("Failed to auto-purchase credits", {
            campaignId: campaign.id,
            error: result.error,
        });
        throw new Error("Failed to auto-purchase credits");
    }

    const updatedSubscriptionCredits =
        await getSubscriptionCredits(subscription);
    const updatedBundleCredits =
        Number(updatedSubscriptionCredits.bundle_credits) || 0;

    log.info("Credits refreshed after auto-purchase", {
        campaignId: campaign.id,
        updatedBundleCredits,
        purchaseAmount,
    });

    if (updatedBundleCredits < totalRequiredBundleCredits) {
        log.error("Insufficient credits even after auto-purchase", {
            campaignId: campaign.id,
            bundleCredits: updatedBundleCredits,
            totalRequiredBundleCredits,
        });
        throw new Error("Insufficient credits even after auto-purchase");
    }

    return updatedBundleCredits;
}

async function handleInsufficientCredits(
    subscription: SubscriptionRow,
    campaign: CampaignRow | null,
    _creditType: CreditType,
    amount: number,
    availability: CreditAvailability,
): Promise<boolean> {
    const { shouldUseBundleCredits, totalRequiredBundleCredits } = availability;

    if (!shouldUseBundleCredits) {
        if (campaign) {
            log.warn("Insufficient credits, pausing campaign", {
                campaignId: campaign.id,
            });
            await pauseCampaign(
                campaign.id,
                _creditType,
                "Insufficient credits available",
                log,
            );
        }
        throw new Error("Insufficient credits available");
    }

    if (!campaign) {
        throw new Error(`Insufficient credits for ${_creditType}`);
    }

    log.info("Retrieved campaign data", {
        campaignId: campaign.id,
        creditLimit: campaign.credit_limit,
        autoPurchasedCredits: campaign.auto_purchased_credits,
        autoPurchaseEnabled: campaign.auto_purchase_bundle_credit,
    });

    checkCampaignCreditLimit(campaign, amount);

    if (
        campaign.auto_purchase_bundle_credit &&
        subscription.stripe_subscription_id
    ) {
        await handleAutoPurchase(
            subscription,
            campaign,
            _creditType,
            totalRequiredBundleCredits,
        );
        return true;
    }

    log.warn("Auto-purchase not enabled, pausing campaign", {
        campaignId: campaign.id,
        autoPurchaseEnabled: campaign.auto_purchase_bundle_credit,
    });
    await pauseCampaign(
        campaign.id,
        _creditType,
        "Auto-purchase is not enabled and insufficient credits available",
        log,
    );
    throw new Error(
        "Auto-purchase is not enabled and insufficient credits available",
    );
}

/**
 * Calculates the purchase amount based on credit limit and current usage
 */
async function calculatePurchaseAmount(
    campaign: CampaignCreditInfo | null,
): Promise<{ purchaseAmount: number; shouldPause: boolean }> {
    if (!campaign?.auto_purchase_bundle_credit) {
        log.info("Auto-purchase not enabled for campaign", {
            campaignId: campaign?.id,
            autoPurchaseEnabled: campaign?.auto_purchase_bundle_credit,
        });
        return { purchaseAmount: 0, shouldPause: true };
    }

    const remainingLimit = campaign.credit_limit
        ? campaign.credit_limit - (campaign.auto_purchased_credits || 0)
        : 50;
    const purchaseAmount = Math.min(50, remainingLimit);

    log.info("Calculated purchase amount for campaign", {
        campaignId: campaign.id,
        creditLimit: campaign.credit_limit,
        autoPurchasedCredits: campaign.auto_purchased_credits,
        remainingLimit,
        purchaseAmount,
        shouldPause: purchaseAmount <= 0,
    });

    return {
        purchaseAmount,
        shouldPause: purchaseAmount <= 0,
    };
}

/**
 * Converts dollar amount to cents for Stripe
 */
function dollarsToCents(dollars: number): number {
    const cents = Math.round(dollars * 100);
    log.debug("Converting dollars to cents", { dollars, cents });
    return cents;
}

/**
 * Creates a payment intent for auto-replenishing credits when they run low
 */
async function createAutoReplenishPaymentIntent(
    subscription: SubscriptionRow,
    creditType: CreditType,
    amount: number,
    campaignInfo: CampaignCreditInfo,
) {
    try {
        log.info("Starting auto-replenish payment intent creation", {
            subscriptionId: subscription.id,
            creditType,
            amount,
            campaignId: campaignInfo.id,
        });

        const { purchaseAmount, shouldPause } =
            await calculatePurchaseAmount(campaignInfo);

        if (shouldPause) {
            log.warn("Campaign should be paused due to credit limit", {
                campaignId: campaignInfo.id,
                purchaseAmount,
            });
            await pauseCampaign(
                campaignInfo.id,
                creditType,
                "Campaign credit limit reached",
                log,
            );
            return {
                success: false,
                error: "Campaign credit limit reached",
            };
        }

        // Create the payment intent with amount in cents
        const centsAmount = dollarsToCents(purchaseAmount);
        log.info("Creating payment intent for auto-replenish", {
            subscriptionId: subscription.id,
            creditType,
            purchaseAmount,
            centsAmount,
            campaignId: campaignInfo.id,
        });

        const result = await createPaymentIntent({
            amount: centsAmount,
            currency: "usd",
            metadata: {
                subscriptionId: subscription.id,
                creditType: creditType.toString(),
                creditAmount: purchaseAmount.toString(),
                isImmediateCharge: "true",
                campaignId: campaignInfo.id || "",
            },
            subscriptionId: subscription.stripe_subscription_id!,
        });

        if (!result.success) {
            log.error("Failed to create payment intent for auto-replenish", {
                subscriptionId: subscription.id,
                creditType,
                amount: purchaseAmount,
                error: result.error,
            });
            await pauseCampaign(
                campaignInfo.id,
                creditType,
                "Payment failed for auto-replenish credits",
                log,
            );
            throw new Error("Payment failed for auto-replenish credits");
        }

        // If payment was successful and this is a campaign purchase, update the campaign's auto_purchased_credits
        if (result.success && campaignInfo.id) {
            log.info(
                "Payment successful, updating campaign auto_purchased_credits",
                {
                    campaignId: campaignInfo.id,
                    purchaseAmount,
                },
            );

            const campaignData = await getCampaign(campaignInfo.id);
            if (!campaignData) {
                throw new Error(
                    `Campaign with id ${campaignInfo.id} not found`,
                );
            }

            const currentCredits = campaignData.auto_purchased_credits;
            const newTotal = currentCredits + purchaseAmount;

            log.info("Updating campaign auto_purchased_credits", {
                campaignId: campaignInfo.id,
                currentCredits,
                purchaseAmount,
                newTotal,
            });

            await updateCampaign({
                id: campaignInfo.id,
                auto_purchased_credits: newTotal,
            });

            log.info("Successfully updated campaign auto_purchased_credits", {
                campaignId: campaignInfo.id,
                newTotal,
            });

            log.info("Inserting new subscription credits record", {
                subscriptionId: subscription.id,
                amount: purchaseAmount,
            });

            await insertSubscriptionCredits(
                subscription.id,
                purchaseAmount,
                dayjs().add(1, "month").toISOString(),
            );

            log.info("Successfully inserted new subscription credits", {
                subscriptionId: subscription.id,
                amount: purchaseAmount,
            });
        }

        log.info("Created payment intent for auto-replenish", {
            subscriptionId: subscription.id,
            creditType,
            amount: purchaseAmount,
            paymentIntentId: result.paymentIntent?.id || "unknown",
            campaignId: campaignInfo.id,
        });

        return result;
    } catch (error) {
        log.error("Error creating auto-replenish payment intent", {
            error,
            subscriptionId: subscription.id,
            creditType,
            amount,
        });
        return {
            success: false,
            error: "Failed to create auto-replenish payment intent",
        };
    }
}

export async function deductCredits(
    subscription: SubscriptionRow,
    params: CreditDeductionParams,
) {
    const { creditType: _creditType, amount, description, campaignId } = params;

    const [subscriptionCredits, subscriptionUsage, campaign] =
        await Promise.all([
            getSubscriptionCredits(subscription),
            getSubscriptionUsage(subscription, _creditType),
            campaignId ? getCampaign(campaignId) : Promise.resolve(null),
        ]);

    log.info("Starting credit deduction", {
        subscriptionId: subscription.id,
        creditType: _creditType,
        amount,
        campaignId,
    });

    try {
        const availability = checkCreditAvailability(
            _creditType,
            amount,
            subscriptionCredits,
            subscriptionUsage,
        );

        log.info("Credit availability check", {
            subscriptionId: subscription.id,
            creditType: _creditType,
            ...availability,
        });

        let shouldUseBundleCredits = availability.shouldUseBundleCredits;

        if (!availability.hasEnoughCredits) {
            shouldUseBundleCredits = await handleInsufficientCredits(
                subscription,
                campaign,
                _creditType,
                amount,
                availability,
            );
        }

        const finalCreditType = shouldUseBundleCredits
            ? "bundle_credits"
            : _creditType;

        await insertCreditUsageTransaction(
            subscription.id,
            finalCreditType,
            amount,
            description ?? "",
        );

        log.info("Successfully recorded credit usage transaction", {
            subscriptionId: subscription.id,
            creditType: finalCreditType,
            amount,
        });

        return { success: true };
    } catch (error) {
        log.error("Error deducting credits", {
            error,
            subscriptionId: subscription.id,
            creditType: _creditType,
            amount,
        });
        throw error;
    }
}

export async function checkHasSufficientCredits(
    subscription: SubscriptionRow,
    params: {
        creditType: CreditType;
        amount: number;
        campaignId?: string;
    },
): Promise<boolean> {
    const { creditType: _creditType, amount, campaignId } = params;

    const [subscriptionCredits, subscriptionUsage, campaign] =
        await Promise.all([
            getSubscriptionCredits(subscription),
            getSubscriptionUsage(subscription, _creditType),
            campaignId ? getCampaign(campaignId) : Promise.resolve(null),
        ]);

    const availability = checkCreditAvailability(
        _creditType,
        amount,
        subscriptionCredits,
        subscriptionUsage,
    );

    if (availability.hasEnoughCredits) {
        return true;
    }

    if (
        availability.shouldUseBundleCredits &&
        campaign?.auto_purchase_bundle_credit
    ) {
        return true;
    }

    return false;
}

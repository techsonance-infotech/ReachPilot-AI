"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion } from "motion/react";
import { useRouter, useSearchParams } from "next/navigation";

import "./styles.css";
import { SelectBillingCycle } from "@/client/components/settings/pricing/SelectBillingCycle";
import { PricingCards } from "@/client/components/settings/pricing/pricingCard/PlanCards";
import { SummaryFooter } from "@/client/components/settings/pricing/addons/StickyFooter";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { pricingPlanApi } from "@/client/api/query-keys/plan";
import { subscriptionCreditProductsApi } from "@/client/api/query-keys/subscriptionCreditProducts";
import { useQuery } from "@tanstack/react-query";
import { Addons } from "@/client/components/settings/pricing/addons/Addons";
import { FeaturesComparisonTable } from "@/client/components/settings/pricing/FeaturesComparisonTable";
import CreditsUsageOverview from "@/client/components/settings/pricing/credits/CreditsUsageOverview";
import LinkedInCreditsOverview from "@/client/components/settings/pricing/credits/LinkedInCreditsOverview";
import {
  sortAddons,
  tranformAddOnCredits,
} from "@/client/components/settings/pricing/utils";
import {
  usePurchaseCredits,
  useUpdateSubscriptionPlan,
} from "@/client/api/mutations/subscription";
import PlanModal from "@/client/components/settings/pricing/PlanChangeModal";
import {
  PricingModalTypes,
  SubscriptionCreditsType,
  UsageType,
} from "@/client/components/settings/pricing/type";
import {
  AddonUsage,
  AddonValues,
  CurrentUsage,
  DefaultAddonValues,
  PendingChanges,
  PendingReduction,
} from "@/client/components/settings/pricing/addons/type";
import WizardHeader from "@/client/components/wizards/WizardHeader";
import CustomToast from "@/client/components/settings/pricing/CustomToast";
import toast from "react-hot-toast";
import Loader from "@/client/components/Loader";
import {
  MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
  YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
} from "@/common/constants";
import PaymentMethodModal from "@/client/components/settings/pricing/PaymentMethodModal";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import { linkedAccountApi } from "@/client/api/query-keys/linkedinAccounts";
import { subscriptionLinkedinCreditsApi } from "@/client/api/query-keys/subscriptionLinkedinCredits";
import log from "@/client/utils/log";

const FREE_FOREVER_PLAN_ID = "eae3cb1f-6dac-48e3-acb8-71e66113b0b8"; // Deprecated
const FREE_TRIAL_PLAN_ID = "d33a3876-6962-487a-bd44-65339a628918";
const STARTER_PLAN_ID = "91b0dafd-9946-44c7-a04c-7cf917662f90";
const PRO_PLAN_ID = "e1aeb64a-96b8-4a53-b3de-b411bb753760";
const PAY_FOR_PERFORMANCE_PLAN_ID = "3dd149ee-6cf2-4379-ba5b-49abc0d3700d";

const builtInPlans = [
  FREE_FOREVER_PLAN_ID,
  FREE_TRIAL_PLAN_ID,
  STARTER_PLAN_ID,
  PRO_PLAN_ID,
  PAY_FOR_PERFORMANCE_PLAN_ID,
];

export default function PricingPage() {
  const router = useRouter();

  //apiCalls
  const {
    data: subscription,
    isLoading: isSubscriptionLoading,
    refetch: refetchSubscription,
  } = useQuery(subscriptionApi.current);
  const { mutateAsync: purchaseCredits, isPending: purchasingCredit } =
    usePurchaseCredits();

  const { data: pricingPlans, isLoading: isPricingPlansLoading } = useQuery(
    pricingPlanApi.all,
  );
  const currentPricingPlan = pricingPlans?.find(
    (plan) => plan.id === subscription?.pricing_plan?.id,
  );

  const filteredPricingPlans = pricingPlans?.filter((plan) => {
    const isCurrentPlanFree =
      currentPricingPlan?.monthly_price === 0 &&
      currentPricingPlan?.annual_price === 0;
    const isFreeTrial = plan.id === FREE_TRIAL_PLAN_ID;

    // Do not show `Free Trial` plan if the current plan is paid plan
    if (!isCurrentPlanFree && isFreeTrial) {
      return false;
    }

    // If the plan is same as the current plan
    if (currentPricingPlan?.id === plan.id) {
      return true;
    }

    // If the plans is not deprecated and the plan level is different from the current plan
    // This is to show the new plans to the user and hide the deprecated plans
    if (
      !plan.is_deprecated &&
      currentPricingPlan?.plan_level !== plan.plan_level &&
      // If the plan is a built-in plan
      builtInPlans.includes(plan.id)
    ) {
      return true;
    }
  });

  const { mutateAsync: updateSubscriptionPlan, isPending: isChangingPlan } =
    useUpdateSubscriptionPlan();
  const {
    data: subscriptionCreditProducts,
    isLoading: isSubscriptionCreditProductsLoading,
  } = useQuery(subscriptionCreditProductsApi.all);
  const { data: currentWorkspace } = useQuery(workspaceApi.current);
  const { data: linkedinAccounts } = useQuery(linkedAccountApi.all);

  // Fetch LinkedIn credits from the new API
  const { data: rawLinkedinCredits, isLoading: isLinkedinCreditsLoading } =
    useQuery({
      ...subscriptionLinkedinCreditsApi.workspace(currentWorkspace?.id || ""),
      enabled: !!currentWorkspace?.id,
    });
  // Map the API response to the expected linkedinCredits prop shape
  const linkedinCredits =
    rawLinkedinCredits && linkedinAccounts
      ? {
          connects_per_day: {
            allocated: rawLinkedinCredits.linkedin_connects_per_day || 0,
            used: linkedinAccounts.reduce(
              (sum, account) => sum + (account.linkedin_connect_used || 0),
              0,
            ),
            remaining: Math.max(
              0,
              (rawLinkedinCredits.linkedin_connects_per_day || 0) -
                linkedinAccounts.reduce(
                  (sum, account) => sum + (account.linkedin_connect_used || 0),
                  0,
                ),
            ),
          },
          messages_per_day: {
            allocated: rawLinkedinCredits.linkedin_messages_per_day || 0,
            used: linkedinAccounts.reduce(
              (sum, account) => sum + (account.linkedin_message_used || 0),
              0,
            ),
            remaining: Math.max(
              0,
              (rawLinkedinCredits.linkedin_messages_per_day || 0) -
                linkedinAccounts.reduce(
                  (sum, account) => sum + (account.linkedin_message_used || 0),
                  0,
                ),
            ),
          },
          interacts_per_day: {
            allocated: rawLinkedinCredits.linkedin_interacts_per_day || 0,
            used: linkedinAccounts.reduce(
              (sum, account) => sum + (account.linkedin_interact_used || 0),
              0,
            ),
            remaining: Math.max(
              0,
              (rawLinkedinCredits.linkedin_interacts_per_day || 0) -
                linkedinAccounts.reduce(
                  (sum, account) => sum + (account.linkedin_interact_used || 0),
                  0,
                ),
            ),
          },
          follows_per_day: {
            allocated: rawLinkedinCredits.linkedin_follows_per_day || 0,
            used: linkedinAccounts.reduce(
              (sum, account) => sum + (account.linkedin_follow_used || 0),
              0,
            ),
            remaining: Math.max(
              0,
              (rawLinkedinCredits.linkedin_follows_per_day || 0) -
                linkedinAccounts.reduce(
                  (sum, account) => sum + (account.linkedin_follow_used || 0),
                  0,
                ),
            ),
          },
          leadsearch_per_day: {
            allocated: rawLinkedinCredits.linkedin_leadsearch_per_day || 0,
            used: linkedinAccounts.reduce(
              (sum, account) => sum + (account.linkedin_leadsearch_used || 0),
              0,
            ),
            remaining: Math.max(
              0,
              (rawLinkedinCredits.linkedin_leadsearch_per_day || 0) -
                linkedinAccounts.reduce(
                  (sum, account) =>
                    sum + (account.linkedin_leadsearch_used || 0),
                  0,
                ),
            ),
          },
          campaigns: {
            allocated: rawLinkedinCredits.linkedin_campaigns || 0,
            used: 0, // We don't have campaign usage data from accounts
            remaining: rawLinkedinCredits.linkedin_campaigns || 0,
          },
          seats: {
            allocated: rawLinkedinCredits.linkedin_seats || 0,
            used: 0, // We don't have seat usage data from accounts
            remaining: rawLinkedinCredits.linkedin_seats || 0,
          },
          lead_credits: {
            allocated: rawLinkedinCredits.linkedin_lead_credits || 0,
            used: 0, // We don't have lead credits usage data from accounts
            remaining: rawLinkedinCredits.linkedin_lead_credits || 0,
          },
        }
      : undefined;

  //states
  const searchParams = useSearchParams();
  const [toastData] = useState({ message: "", type: "" });
  const [showPaymentMethodModal, setShowPaymentMethodModal] =
    useState<boolean>(false);
  const [firstCreditType, setFirstCreditType] = useState<
    null | "addon" | "mailbox"
  >(null);

  const isMailboxSetup = (key: string) => key === "one_time_setup_credits";

  useEffect(() => {
    const paymentStatus = searchParams?.get("payment");
    if (!paymentStatus) {
      return;
    }

    if (paymentStatus === "success") {
      toast("Payment successful. Changes will be reflected soon. 🎉", {
        duration: 5000,
        style: {
          background: "#22c55e", // green-500
          color: "#fff",
        },
      });
    } else if (paymentStatus === "failure") {
      toast("Payment failed", {
        duration: 5000,
        style: {
          background: "#ef4444", // green-500
          color: "#fff",
        },
      });
    }
    const params = new URLSearchParams(Array.from(searchParams?.entries() ?? []));
    params.delete("payment");

    const queryString = params.toString();
    const newUrl = queryString
      ? `${window.location.pathname}?${queryString}`
      : window.location.pathname;
    router.replace(newUrl);
  }, [router, searchParams]);

  const [billingCycle, setBillingCycle] = useState<"annual" | "monthly">(
    "annual",
  );
  const [addonValues, setAddonValues] = useState<{} | AddonValues>({});
  const [defaultAddonValues, setDefaultAddOnValues] = useState<
    DefaultAddonValues | undefined
  >();
  const [currentUsage, setCurrentUsage] = useState<
    { [key: string]: AddonUsage } | {}
  >({});

  const [pricingModal, setPricingModal] = useState<PricingModalTypes>({
    isModalOpen: false,
    planId: null,
    isUpgrade: false,
  });
  const [pendingChanges, setPendingChanges] = useState<PendingChanges>({
    confirmed: false,
    reductions: {},
  });

  const [footerCollapsed, setFooterCollapsed] = useState<boolean>(false);
  const [showConfirmationMessage, setShowConfirmationMessage] =
    useState<boolean>(false);
  const [isPurchasingAddOns, setIsPurchasingAddOns] = useState<boolean>(false);

  const modelPricingPlan = filteredPricingPlans?.find(
    (data) => data.id == pricingModal.planId,
  );

  //memo and effect
  const nextBillingDate = useMemo<undefined | Date>(() => {
    if (!subscription) {
      return;
    }
    return new Date(subscription.end_date);
  }, [subscription]);

  useEffect(() => {
    if (
      !subscription ||
      !subscription.credits ||
      !subscription.usage ||
      !subscriptionCreditProducts
    ) {
      return;
    }

    const sortedSubscriptionCreditProducts = sortAddons(
      subscriptionCreditProducts,
    );
    const isAnnual = billingCycle === "annual";
    const processedCurrentUsage = sortedSubscriptionCreditProducts
      .filter((data) => data.internal_name !== "customer_fit_credits")
      .reduce((acc, data) => {
        return {
          ...acc,
          [data.internal_name]: tranformAddOnCredits(
            isAnnual,
            subscription,
            data,
            data.internal_name as keyof SubscriptionCreditsType &
              keyof UsageType,
          ),
        };
      }, {});

    const addOnkeys = subscriptionCreditProducts
      .filter((data) => data.internal_name !== "customer_fit_credits")
      .reduce((acc, data) => {
        return { ...acc, [data.internal_name]: 0 };
      }, {});

    const updatedAddOnKeys: Record<string, number> = { ...addOnkeys };

    subscription?.addOns?.forEach((addOn) => {
      const key = addOn.product.internal_name;
      const quantity = addOn.quantity;
      if (key && typeof quantity === "number") {
        updatedAddOnKeys[key] = quantity;
      }
    });

    if (subscription?.credits?.one_time_setup_credits) {
      const oneTimeSetupValue =
        subscription.credits.one_time_setup_credits ?? 0;
      updatedAddOnKeys["one_time_setup_credits"] = oneTimeSetupValue;
    }

    setAddonValues(updatedAddOnKeys);
    setDefaultAddOnValues(updatedAddOnKeys);

    setCurrentUsage(processedCurrentUsage);
  }, [subscription, subscriptionCreditProducts, billingCycle]);

  //functions
  async function purchaseAddOns() {
    setIsPurchasingAddOns(true);

    try {
      const currentUsageRecord: Record<string, AddonUsage> = {
        ...currentUsage,
      };

      const creditsToPurchase = Object.entries(addonValues).map(
        ([key, value]) => {
          const product = currentUsageRecord[key];
          if (product.oneTime) {
            const existingValue = defaultAddonValues?.[key] || 0;
            const newValue = Number(value);
            const difference = Math.max(0, newValue - existingValue);
            return {
              subscriptionCreditProductId: product.id as string,
              unitAmount: difference,
            };
          }
          return {
            subscriptionCreditProductId: product.id as string,
            unitAmount: Number(value),
          };
        },
      );
      const response = await purchaseCredits(creditsToPurchase);

      if (response && response?.success && defaultAddonValues && addonValues) {
        await refetchSubscription();
        toast.success("Add-ons purchased successfully!");
      }

      if (response.checkout_session_url) {
        router.push(response.checkout_session_url);
      }
    } catch (error) {
      log.error("Failed to purchase add-ons", { error });
      toast.error("Failed to purchase add-ons. Please try again.");
    } finally {
      setIsPurchasingAddOns(false);
    }
  }
  const handlePlanUpdate = async (
    planId: string,
    selectedAddons?: string[],
  ) => {
    try {
      const isFreePlan = filteredPricingPlans?.find(
        (p) => p.id === planId && p.monthly_price === 0 && p.annual_price === 0,
      );

      const addons = selectedAddons || [];
      const selectedAddonsList = (subscription?.addOns || [])
        ?.filter((item) => addons.includes(item.product.internal_name))
        ?.map((item) => ({
          id: item?.price?.id ?? "",
          quantity: item?.quantity ?? 1,
        }));

      const response = await updateSubscriptionPlan({
        planId: planId || "",
        isAnnual: isFreePlan ? false : billingCycle.toLowerCase() === "annual",
        selectedAddons: selectedAddonsList,
      });
      const { url } = response;
      if (url) {
        toast("Redirecting to checkout...", {
          duration: 5000,
          style: {
            background: "#22c55e", // green-500
            color: "#fff",
          },
        });
        router.push(url);
      }
    } catch (_error) {
      toast("Something went wrong.", {
        duration: 5000,
        style: {
          background: "#ef4444", // red-500
          color: "#fff",
        },
      });
    }
  };

  const handleUpgrade = (planId: string) => {
    setPricingModal({
      isModalOpen: true,
      planId: planId,
      isUpgrade: true,
    });
  };

  const handleDowngrade = (planId: string) => {
    setPricingModal({
      isModalOpen: true,
      planId: planId,
      isUpgrade: false,
    });
  };

  const getDiscountedPrice = (price: number) => {
    const discountPercent =
      subscription?.renewal_period === "monthly"
        ? MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT
        : YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT;
    return price * ((100 - discountPercent) / 100);
  };

  const calculateTotalCost = () => {
    const currentUsageRecord: Record<string, AddonUsage> = {
      ...currentUsage,
    };
    if (!currentUsage || !currentUsageRecord) {
      return 0;
    }

    const totalCost = Object.entries(addonValues).reduce(
      (total, [key, value]) => {
        if (currentUsageRecord[key].oneTime) {
          return total;
        }
        const additionalAmount = Math.max(
          0,
          defaultAddonValues ? value - defaultAddonValues[key] : -1,
        );
        return total + additionalAmount * currentUsageRecord[key].price;
      },
      0,
    );

    return getDiscountedPrice(totalCost);
  };

  const calculateRemovalSavings = () => {
    const currentUsageRecord: Record<string, AddonUsage> = {
      ...currentUsage,
    };
    if (!currentUsage || !currentUsageRecord) {
      return 0;
    }

    const totalSavings = Object.entries(addonValues).reduce(
      (total, [key, value]) => {
        if (currentUsageRecord[key].oneTime) {
          return total;
        }
        const reductionAmount = Math.max(
          0,
          defaultAddonValues ? defaultAddonValues[key] - value : -1,
        );
        return total + reductionAmount * currentUsageRecord[key].price;
      },
      0,
    );

    return getDiscountedPrice(totalSavings);
  };

  const calculateOneTimeCost = () => {
    const currentUsageRecord: Record<string, AddonUsage> = {
      ...currentUsage,
    };
    if (
      !currentUsage ||
      Object.keys(currentUsage).length === 0 ||
      !defaultAddonValues
    ) {
      return 0;
    }
    const totalCost = Object.entries(addonValues).reduce(
      (total, [key, value]) => {
        if (currentUsageRecord[key].oneTime) {
          const additionalAmount = Math.max(0, value - defaultAddonValues[key]);
          return total + additionalAmount * currentUsageRecord[key].price;
        }
        return total;
      },
      0,
    );

    return getDiscountedPrice(totalCost);
  };

  const calculateAddonTotalCost = () => {
    if (!defaultAddonValues || !currentUsage) {
      return 0;
    }
    const totalCost = Object.entries(defaultAddonValues)?.reduce(
      (total, [key, value]) => {
        const usage = (currentUsage as Record<string, AddonUsage>)[key];
        if (!usage || usage.oneTime) {
          return total;
        }
        return total + value * usage.price;
      },
      0,
    );

    return getDiscountedPrice(totalCost);
  };

  const hasReductions = () => {
    if (!defaultAddonValues) {
      return false;
    }
    return Object.entries(addonValues).some(
      ([key, value]) => value < defaultAddonValues[key],
    );
  };

  const hasAdditions = () => {
    if (!defaultAddonValues) {
      return false;
    }
    return Object.entries(addonValues).some(
      ([key, value]) => value > defaultAddonValues[key],
    );
  };

  const shouldShowFooter = () => {
    return hasAdditions() || hasReductions();
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    }).format(date);
  };

  const formatTime = (date: Date) => {
    return new Intl.DateTimeFormat("en-US", {
      hour: "numeric",
      minute: "numeric",
      timeZoneName: "short",
    }).format(date);
  };

  const handleDecrease = (
    key: string,
    decrementSize = 10,
    isOneTime: boolean,
  ) => {
    if (isPurchasingAddOns) {
      return;
    }

    const addOnVal: Record<string, number> = { ...addonValues };
    if (key === "bundleCredits") {
      const decreasedObj = {
        [key]: Math.max(0, addOnVal[key] - decrementSize),
      };
      setAddonValues((prev) => {
        const updated = { ...prev, ...decreasedObj };
        if (Object.values(updated).every((v) => v === 0)) {
          setFirstCreditType(null);
        }
        return updated;
      });
    } else {
      const step = isOneTime ? 1 : decrementSize;
      const decreasedObj = { [key]: Math.max(0, addOnVal[key] - step) };
      setAddonValues((prev) => {
        const updated = { ...prev, ...decreasedObj };
        if (Object.values(updated).every((v) => v === 0)) {
          setFirstCreditType(null);
        }
        return updated;
      });
    }
  };

  const handleIncrease = (
    key: string,
    incrementSize = 10,
    isOneTime: boolean,
  ) => {
    if (isPurchasingAddOns) {
      return;
    }

    const addOnVal: Record<string, number> = { ...addonValues };
    const hasPayment = !!currentWorkspace?.has_default_payment_method;
    const currentAddonType = isMailboxSetup(key) ? "mailbox" : "addon";

    if (!hasPayment) {
      if (firstCreditType === null) {
        setFirstCreditType(currentAddonType);
      } else if (firstCreditType !== currentAddonType) {
        setShowPaymentMethodModal(true);
        return;
      }
    }

    if (key === "bundleCredits") {
      const increasedObj = {
        [key]: Math.max(0, addOnVal[key] + incrementSize),
      };
      setAddonValues((prev) => ({
        ...prev,
        ...increasedObj,
      }));
    } else {
      const step = isOneTime ? 1 : incrementSize;
      const increasedObj = {
        [key]: Math.max(0, addOnVal[key] + step),
      };
      setAddonValues((prev) => ({
        ...prev,
        ...increasedObj,
      }));
    }
  };

  const handleUpdateBilling = () => {
    if (!currentUsage || purchasingCredit || isPurchasingAddOns) {
      return;
    }

    if (hasReductions()) {
      const pendingReductions: Record<string, PendingReduction> = {};
      const currentUsageRecord: Record<string, AddonUsage> = {
        ...currentUsage,
      };

      Object.entries(addonValues).forEach(([key, value]) => {
        if (
          defaultAddonValues &&
          value < defaultAddonValues[key] &&
          nextBillingDate
        ) {
          pendingReductions[key] = {
            name: currentUsageRecord[key].name,
            oldValue: defaultAddonValues[key],
            newValue: value,
            reduction: defaultAddonValues[key] - value,
            effectiveDate: new Date(nextBillingDate),
          };
        }
      });

      setPendingChanges({
        confirmed: true,
        reductions: pendingReductions,
        effectiveDate: new Date(nextBillingDate as Date),
      });

      setShowConfirmationMessage(true);

      setTimeout(() => {
        setShowConfirmationMessage(false);
      }, 5000);
    }

    purchaseAddOns();
  };

  if (
    isSubscriptionLoading ||
    isPricingPlansLoading ||
    isSubscriptionCreditProductsLoading ||
    !currentUsage
  ) {
    return <Loader position="relative" size={50} />;
  }

  return (
    <div className="flex min-h-screen bg-zinc-950 text-white">
      <div className="flex-1">
        <main className="m-0 px-0 py-0 pb-64">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}>
            <WizardHeader
              title="Pricing & Credits"
              subtext="Manage your subscription and monitor credit usage"
              stickyOnScroll={false}
              isViewOnly={false}
              campaignStatus={null}
            />

            <div className="mx-auto max-w-6xl px-6 pb-12 lg:px-12">
              <SelectBillingCycle
                setBillingCycle={setBillingCycle}
                billingCycle={billingCycle}
              />
              {filteredPricingPlans && (
                <PricingCards
                  billingCycle={billingCycle}
                  handleDowngrade={handleDowngrade}
                  handleUpgrade={handleUpgrade}
                  pricingPlans={filteredPricingPlans}
                  refetchSubscription={refetchSubscription}
                  currentPlanId={subscription?.plan_id || ""}
                  planPeriod={subscription?.renewal_period || ""}
                />
              )}

              {/* Credits usage */}
              {subscription && subscription.credits && subscription.usage && (
                <CreditsUsageOverview subscription={subscription} />
              )}

              {/* LinkedIn Account Credits */}
              {isLinkedinCreditsLoading ? (
                <Loader />
              ) : (
                linkedinAccounts &&
                linkedinAccounts.length > 0 &&
                linkedinCredits && (
                  <LinkedInCreditsOverview
                    linkedinAccounts={linkedinAccounts}
                    linkedinCredits={linkedinCredits}
                  />
                )
              )}

              {Object.keys(currentUsage).length > 0 && (
                <Addons
                  formatDate={formatDate}
                  formatTime={formatTime}
                  nextBillingDate={nextBillingDate as Date}
                  formatCurrency={formatCurrency}
                  defaultAddonValues={defaultAddonValues as DefaultAddonValues}
                  currentUsage={currentUsage}
                  pendingChanges={pendingChanges}
                  calculateTotalCost={calculateTotalCost}
                  calculateRemovalSavings={calculateRemovalSavings}
                  calculateOneTimeCost={calculateOneTimeCost}
                  calculateAddonTotalCost={calculateAddonTotalCost}
                  hasAdditions={hasAdditions}
                  addonValues={addonValues}
                  hasReductions={hasReductions}
                  handleDecrease={handleDecrease}
                  handleIncrease={handleIncrease}
                  showConfirmationMessage={showConfirmationMessage}
                  renewalPeriod={subscription?.renewal_period || "monthly"}
                  basePlanPrice={
                    subscription?.renewal_period === "monthly"
                      ? subscription?.pricing_plan?.monthly_price || 0
                      : Math.floor(
                          subscription?.pricing_plan?.annual_price ?? 0 / 12,
                        ) || 0
                  }
                  isPurchasingCredits={isPurchasingAddOns}
                />
              )}

              {/* Features Comparison Table */}
              {filteredPricingPlans && (
                <FeaturesComparisonTable pricingPlans={filteredPricingPlans} />
              )}
            </div>
          </motion.div>
        </main>

        {Boolean(shouldShowFooter()) && (
          <SummaryFooter
            footerCollapsed={footerCollapsed}
            setFooterCollapsed={setFooterCollapsed}
            hasReductions={hasReductions}
            addonValues={addonValues}
            defaultAddonValues={defaultAddonValues as DefaultAddonValues}
            currentUsage={currentUsage as CurrentUsage}
            hasAdditions={hasAdditions}
            formatCurrency={formatCurrency}
            calculateTotalCost={calculateTotalCost}
            calculateRemovalSavings={calculateRemovalSavings}
            calculateOneTimeCost={calculateOneTimeCost}
            calculateAddonTotalCost={calculateAddonTotalCost}
            handleUpdateBilling={handleUpdateBilling}
            purchasingCredit={isPurchasingAddOns}
            basePlanPrice={
              subscription?.renewal_period === "monthly"
                ? subscription?.pricing_plan?.monthly_price || 0
                : Math.floor(
                    subscription?.pricing_plan?.annual_price ?? 0 / 12,
                  ) || 0
            }
          />
        )}
        {modelPricingPlan && pricingModal.isModalOpen && subscription && (
          <PlanModal
            isOpen={pricingModal.isModalOpen}
            activeSubscription={subscription}
            defaultAddonValues={Object.fromEntries(
              Object.entries(defaultAddonValues as DefaultAddonValues).filter(
                ([key]) => key !== "one_time_setup_credits",
              ),
            )}
            renewalPeriod={subscription.renewal_period}
            currentUsage={currentUsage as CurrentUsage}
            onClose={() => {
              setPricingModal({
                isModalOpen: false,
                planId: null,
                isUpgrade: false,
              });
            }}
            isUpgrade={pricingModal.isUpgrade}
            isChangingPlan={isChangingPlan}
            onConfirm={handlePlanUpdate}
            billingCycle={billingCycle}
            plan={modelPricingPlan}
          />
        )}
        {toastData.message !== "" && (
          <CustomToast
            message={toastData.message}
            type={toastData.type}
            duration={3000}
          />
        )}

        {showPaymentMethodModal && (
          <PaymentMethodModal
            isOpen={showPaymentMethodModal}
            onClose={() => setShowPaymentMethodModal(false)}
          />
        )}
      </div>
    </div>
  );
}

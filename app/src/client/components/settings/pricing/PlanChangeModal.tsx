"use client";

import { cn } from "@/client/utils/cn";
import {
  MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
  YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
} from "@/common/constants";
import {
  ArrowDownCircle,
  ArrowUpCircle,
  CheckCircle,
  CreditCard,
  Info,
  AlertTriangle,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "../../ui/dialog";
import { UpgradePlanModalProps } from "./type";
import { useState } from "react";
import { Checkbox } from "../../ui/checkbox";
import { Spinner } from "../../ui/spinner";

export default function PlanModal({
  isOpen,
  onClose,
  onConfirm,
  isUpgrade,
  plan,
  activeSubscription,
  isChangingPlan,
  billingCycle,
  defaultAddonValues,
  renewalPeriod,
  currentUsage,
}: UpgradePlanModalProps) {
  const [selectedAddons, setSelectedAddons] = useState<Record<string, boolean>>(
    Object.fromEntries(
      Object.entries(defaultAddonValues || {}).map(([key, value]) => [
        key,
        value > 0,
      ]),
    ),
  );

  const isCurrentPlanBillingCycleMatch =
    (activeSubscription.renewal_period === "yearly" &&
      billingCycle === "annual") ||
    (activeSubscription.renewal_period === "monthly" &&
      billingCycle === "monthly");

  const handleAddonToggle = (addonKey: string) => {
    setSelectedAddons((prev) => ({
      ...prev,
      [addonKey]: !prev[addonKey],
    }));
  };

  const isMonthlyPlan = renewalPeriod === "monthly";

  const getAddonPriceBasedOnBillingPeriod = (price: number) => {
    const discountPercent = isMonthlyPlan
      ? MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT
      : YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT;

    return (price * (100 - discountPercent)) / 100;
  };

  const calculateAmount = () => {
    const planAmount =
      billingCycle === "monthly" ? plan.monthly_price : plan.annual_price;

    const addonTotal = Object.entries(defaultAddonValues).reduce(
      (sum, [key, quantity]) => {
        const isSelected = selectedAddons[key];
        if (
          !isSelected ||
          quantity <= 0 ||
          !isCurrentPlanBillingCycleMatch ||
          (plan.monthly_price === 0 && plan.annual_price === 0)
        ) {
          return sum;
        }

        const addon = currentUsage[key];
        if (!addon) {
          return sum;
        }

        const addonPrice = getAddonPriceBasedOnBillingPeriod(addon.price);
        return sum + quantity * addonPrice;
      },
      0,
    );

    const totalAmount = planAmount + addonTotal;
    return `${totalAmount.toFixed(2)}/${billingCycle === "monthly" ? "month" : "year"}`;
  };

  // Check if downgrade should be blocked due to usage exceeding limits
  const getExceedingResourcesForDowngrade = () => {
    if (isUpgrade) {
      return [];
    }

    const exceedingResources = [];

    if (activeSubscription.usage.campaign_credits > plan.campaign_credits) {
      exceedingResources.push("campaigns");
    }

    if (activeSubscription.usage.workspace_credits > plan.workspace_credits) {
      exceedingResources.push("workspaces");
    }

    if (activeSubscription.usage.seat_credits > plan.seat_credits) {
      exceedingResources.push("seats");
    }

    return exceedingResources;
  };

  const exceedingResources = getExceedingResourcesForDowngrade();
  const isDowngradeBlocked = !isUpgrade && exceedingResources.length > 0;

  const handleConfirm = () => {
    if (isDowngradeBlocked) {
      return;
    }

    const enabledAddons = Object.entries(selectedAddons)
      .filter(([_, value]) => value === true)
      .map(([key]) => key);

    onConfirm(plan.id, enabledAddons);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-screen max-w-3xl overflow-y-auto bg-gray-900 p-6 text-white">
        <DialogTitle></DialogTitle>
        <DialogDescription></DialogDescription>
        <div className="mb-4 flex flex-col items-center">
          <div
            className={cn(
              "rounded-full p-2.5",
              isUpgrade ? "bg-[#0f2b23]" : "bg-[#4A2618]",
            )}>
            {isUpgrade ? (
              <ArrowUpCircle className="h-6 w-6 text-green-400" />
            ) : (
              <ArrowDownCircle className="h-6 w-6 text-orange-200" />
            )}
          </div>
          <h2 className="mt-2 text-3xl font-bold">
            {isUpgrade
              ? `Upgrade to ${plan.plan_name} Plan`
              : `Downgrade to ${plan.plan_name}`}
          </h2>
          <p className="mt-1 text-center text-gray-400">
            You're about to{" "}
            {isUpgrade
              ? `upgrade from ${activeSubscription?.pricing_plan?.plan_name} to ${plan.plan_name} ($${billingCycle === "monthly" ? plan?.monthly_price : Math.floor(plan?.annual_price / 12)}/month)`
              : `downgrade from ${activeSubscription?.pricing_plan?.plan_name} to ${plan.plan_name}`}
          </p>
        </div>

        <div
          className={cn(
            "mb-4 rounded-lg border p-3",
            isUpgrade
              ? "border-[#224e3c] bg-[#122223]"
              : "border-[#70391b] bg-[#291a17]",
          )}>
          <div className="flex gap-2">
            {isUpgrade ? (
              <CheckCircle className="h-6 w-6 text-green-400" />
            ) : (
              <Info className="h-6 w-6 text-[#f5d664]" />
            )}
            <div>
              <p
                className={cn(
                  "font-semibold",
                  isUpgrade ? "text-green-200" : "text-[#f5d664]",
                )}>
                {isUpgrade
                  ? "Plan benefits will be activated immediately"
                  : "What happens to your credits?"}
              </p>
              <p
                className={cn(
                  "text-md font-medium",
                  isUpgrade ? "text-green-400" : "text-[#c89f42]",
                )}>
                {isUpgrade
                  ? `Your ${plan.plan_name} benefits will be available immediately after upgrading. Any unused credits from your ${activeSubscription?.pricing_plan?.plan_name} will carry over.`
                  : `Your remaining credits will be available for the current billing cycle. Starting next billing cycle, your credits will be reduced to the ${plan?.plan_name} limits.`}
              </p>
            </div>
          </div>
        </div>
        {!isCurrentPlanBillingCycleMatch &&
          activeSubscription.addOns.length > 0 && (
            <div
              className={cn(
                "mb-4 rounded-lg border border-[#70391b] bg-[#291a17] p-3",
              )}>
              <div className="flex gap-2">
                {<Info className="h-6 w-6 text-[#f5d664]" />}
                <div>
                  <p className={cn("font-semibold text-[#f5d664]")}>
                    {"What happens to your Add-on credits?"}
                  </p>
                  <p className={cn("text-md font-medium text-[#c89f42]")}>
                    Changing your billing cycle will cancel your current add-on
                    subscriptions. You'll need to re-purchase them with the new
                    billing cycle. You will not lose any unused credits from
                    your current add-ons.
                  </p>
                </div>
              </div>
            </div>
          )}

        {/* Downgrade Warning Section */}
        {!isUpgrade &&
          (() => {
            // Check if current usage exceeds target plan limits
            const exceedingResources = [];

            if (
              activeSubscription.usage.campaign_credits > plan.campaign_credits
            ) {
              exceedingResources.push({
                name: "Campaigns",
                current: activeSubscription.usage.campaign_credits,
                limit: plan.campaign_credits,
              });
            }

            if (
              activeSubscription.usage.workspace_credits >
              plan.workspace_credits
            ) {
              exceedingResources.push({
                name: "Workspaces",
                current: activeSubscription.usage.workspace_credits,
                limit: plan.workspace_credits,
              });
            }

            if (activeSubscription.usage.seat_credits > plan.seat_credits) {
              exceedingResources.push({
                name: "Seats",
                current: activeSubscription.usage.seat_credits,
                limit: plan.seat_credits,
              });
            }

            // Only show warning if there are exceeding resources
            if (exceedingResources.length === 0) {
              return null;
            }

            return (
              <div className="mb-4 rounded-lg border border-red-500 bg-red-900/20 p-4">
                <div className="flex gap-3">
                  <AlertTriangle className="mt-0.5 h-6 w-6 flex-shrink-0 text-red-400" />
                  <div className="space-y-3">
                    <div>
                      <p className="font-semibold text-red-200">
                        Cannot Downgrade - Usage Exceeds Limits
                      </p>
                      <p className="mt-1 text-sm text-red-300">
                        Your current usage exceeds what is allowed on the{" "}
                        <span className="font-semibold">{plan.plan_name}</span>{" "}
                        plan you're trying to downgrade to.
                      </p>
                    </div>

                    <div className="space-y-2 rounded bg-red-800/30 p-3">
                      <p className="text-sm font-medium text-red-200">
                        Resources exceeding the {plan.plan_name} plan limits:
                      </p>
                      <ul>
                        {exceedingResources.map((resource, index) => (
                          <li
                            key={index}
                            className="list-inside list-disc pl-1 text-sm text-red-300">
                            <span className="font-bold text-red-100">
                              {resource.name}:
                            </span>{" "}
                            {resource.current} currently used / {resource.limit}{" "}
                            allowed on {plan.plan_name}
                          </li>
                        ))}
                      </ul>
                      <p className="mt-3 text-sm text-red-200">
                        <strong>Required action:</strong> You must reduce your
                        usage in the above resources to be within the{" "}
                        {plan.plan_name} plan limits before you can proceed with
                        the downgrade. Please delete or deactivate the excess
                        resources and try again.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}

        <div className="mb-6 max-h-[calc(100svh-590px)] space-y-4 overflow-y-auto">
          {/* Plan Details */}
          <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-xl font-semibold text-white">
                  {plan.plan_name}
                </h3>
                <p className="mt-1 text-gray-400">Base Plan</p>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-white">
                  $
                  {billingCycle === "monthly"
                    ? plan.monthly_price
                    : plan.annual_price}
                </div>
                <div className="text-sm text-gray-400">
                  / {billingCycle === "monthly" ? "month" : "year"}
                </div>
              </div>
            </div>
          </div>

          {/* Add-ons Section */}
          {plan.monthly_price !== 0 && // Is Free Plan
            plan.annual_price !== 0 && // Is Free Plan
            !!activeSubscription?.addOns?.length &&
            defaultAddonValues &&
            isCurrentPlanBillingCycleMatch &&
            Object.keys(defaultAddonValues).length > 0 && (
              <div className="rounded-lg border border-gray-700 bg-gray-800 p-4">
                <h3 className="mb-3 text-lg font-semibold text-white">
                  Available Add-ons
                </h3>
                <div className="scrollbar-thumb-gray-600 scrollbar-track-gray-800 space-y-3 pr-2">
                  {Object.entries(defaultAddonValues).map(([key, value]) => {
                    if (value > 0) {
                      const addon = currentUsage[key];
                      return (
                        <div
                          key={key}
                          className="flex items-center gap-3 rounded-md border border-gray-700 bg-gray-900 p-3">
                          <Checkbox
                            checked={selectedAddons[key] || false}
                            onCheckedChange={() => handleAddonToggle(key)}
                            className="border-zinc-700 data-[state=checked]:border-green-600 data-[state=checked]:bg-green-600"
                          />
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <div>
                                <div className="font-medium text-white">
                                  {addon.name}
                                </div>
                                <div className="text-sm text-gray-400">
                                  {value} units &times; $
                                  {getAddonPriceBasedOnBillingPeriod(
                                    addon.price,
                                  ).toFixed(2)}
                                </div>
                              </div>
                              <div className="text-right">
                                <div className="font-medium text-white">
                                  $
                                  {(
                                    value *
                                    getAddonPriceBasedOnBillingPeriod(
                                      addon.price,
                                    )
                                  ).toFixed(2)}
                                </div>
                                <div className="text-sm text-gray-400">
                                  / {isMonthlyPlan ? "month" : "year"}
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )}
        </div>

        <div className="mb-6 rounded-lg border border-gray-700 bg-gray-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-lg font-semibold">Total Amount:</span>
            <span className="text-xl font-bold text-green-400">
              ${calculateAmount()}
            </span>
          </div>
        </div>

        <div className="flex justify-between gap-4">
          <button
            className="rounded-lg border border-white bg-black px-4 py-2 text-white hover:bg-gray-800"
            onClick={onClose}>
            Cancel
          </button>
          <button
            className={cn(
              "flex items-center gap-2 rounded-lg px-4 py-2 text-white",
              isDowngradeBlocked
                ? "cursor-not-allowed bg-gray-600 opacity-50"
                : isUpgrade
                  ? "bg-[#347658] hover:bg-green-600"
                  : "bg-[#8c2823] hover:bg-[#9B2C2C]",
            )}
            onClick={handleConfirm}
            disabled={isDowngradeBlocked}>
            {isChangingPlan ? (
              <Spinner />
            ) : (
              <>
                <CreditCard className="h-5 w-5" />
                <span>
                  {isDowngradeBlocked
                    ? "Reduce Usage to Proceed"
                    : `Confirm ${isUpgrade ? "Upgrade" : "Downgrade"}`}
                </span>
              </>
            )}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

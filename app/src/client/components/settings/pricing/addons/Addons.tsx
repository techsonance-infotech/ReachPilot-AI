import React from "react";
import { AddonsConfiramtionMessage } from "./AddonsConfirmationMessage";
import { AddonItemsGrid } from "./AddonItemsGrid";
import { AddonsSummary } from "./AddonsSummary";
import {
  AddonsConfirmationMessageProps,
  AddonSummaryProps,
  AddonItemsGridProps,
} from "./type";

export const Addons: React.FC<
  AddonItemsGridProps &
    AddonSummaryProps &
    AddonsConfirmationMessageProps & {
      renewalPeriod: string;
      isPurchasingCredits: boolean;
    }
> = ({
  showConfirmationMessage,
  formatDate,
  formatTime,
  nextBillingDate,
  formatCurrency,
  defaultAddonValues,
  currentUsage,
  pendingChanges,
  calculateTotalCost,
  calculateRemovalSavings,
  calculateOneTimeCost,
  calculateAddonTotalCost,
  hasAdditions,
  addonValues,
  hasReductions,
  handleIncrease,
  handleDecrease,
  basePlanPrice,
  renewalPeriod,
  isPurchasingCredits,
}) => {
  return (
    <div className="mt-16">
      <div className="mb-8 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-semibold">
            {renewalPeriod === "monthly" ? "Monthly" : "Annual"} Add-ons
          </h2>
        </div>

        {showConfirmationMessage && (
          <AddonsConfiramtionMessage
            formatDate={formatDate}
            formatTime={formatTime}
            nextBillingDate={nextBillingDate}
          />
        )}

        <AddonsSummary
          formatDate={formatDate}
          nextBillingDate={nextBillingDate}
          formatCurrency={formatCurrency}
          defaultAddonValues={defaultAddonValues}
          currentUsage={currentUsage}
          pendingChanges={pendingChanges}
          formatTime={formatTime}
          calculateTotalCost={calculateTotalCost}
          calculateRemovalSavings={calculateRemovalSavings}
          calculateOneTimeCost={calculateOneTimeCost}
          calculateAddonTotalCost={calculateAddonTotalCost}
          hasAdditions={hasAdditions}
          addonValues={addonValues}
          hasReductions={hasReductions}
          basePlanPrice={basePlanPrice}
          renewalPeriod={renewalPeriod}
        />
      </div>

      <AddonItemsGrid
        currentUsage={currentUsage}
        addonValues={addonValues}
        defaultAddonValues={defaultAddonValues}
        handleDecrease={handleDecrease}
        handleIncrease={handleIncrease}
        renewalPeriod={renewalPeriod}
        isPurchasingCredits={isPurchasingCredits}
      />
    </div>
  );
};

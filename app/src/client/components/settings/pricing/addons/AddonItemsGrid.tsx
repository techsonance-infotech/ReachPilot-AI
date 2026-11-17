import React from "react";
import { AddonItemsGridProps } from "./type";
import { AddonItem } from "./AddonItem";

export const AddonItemsGrid: React.FC<AddonItemsGridProps> = ({
  currentUsage,
  addonValues,
  defaultAddonValues,
  handleDecrease,
  handleIncrease,
  renewalPeriod,
  isPurchasingCredits,
}) => {
  return (
    <div className="addon-grid">
      {Object.entries(currentUsage).map(([key, data]) => {
        return (
          <AddonItem
            unit_amount={data?.unit_amount}
            itemData={data}
            addonValues={addonValues}
            defaultAddonValues={defaultAddonValues}
            handleDecrease={handleDecrease}
            handleIncrease={handleIncrease}
            itemKey={key}
            key={key}
            renewalPeriod={renewalPeriod}
            isPurchasingCredits={isPurchasingCredits}
          />
        );
      })}
    </div>
  );
};

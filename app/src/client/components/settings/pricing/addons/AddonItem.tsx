import React from "react";
import { AddonItemProps } from "./type";
import { InfoIcon, Minus, Plus } from "lucide-react";
import {
  MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
  YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
} from "@/common/constants";
import { Alert, AlertDescription } from "@/client/components/ui/alert";

export const AddonItem: React.FC<AddonItemProps> = ({
  itemData,
  addonValues,
  defaultAddonValues,
  handleDecrease,
  handleIncrease,
  itemKey,
  unit_amount,
  renewalPeriod,
  isPurchasingCredits,
}) => {
  const Icon = itemData.icon;
  const usagePercent = itemData.allocated
    ? ((itemData.used as number) / itemData.allocated) * 100
    : 0;
  const isNearLimit = usagePercent > 80;

  const isBeingReduced = addonValues[itemKey] < defaultAddonValues[itemKey];
  const isBeingIncreased = addonValues[itemKey] > defaultAddonValues[itemKey];
  const isMinusDisabled =
    isPurchasingCredits ||
    (itemData.oneTime && addonValues[itemKey] <= defaultAddonValues[itemKey]);

  const getAddonPrice = () => {
    const discountPercent =
      renewalPeriod === "monthly"
        ? MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT
        : YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT;

    const discountAmount = (itemData.price * discountPercent) / 100;
    const amountAfterDiscount = itemData.price - discountAmount;

    return amountAfterDiscount;
  };

  const addonPrice = getAddonPrice();

  let additionalCost = 0;
  if (isBeingIncreased) {
    additionalCost =
      (addonValues[itemKey] - defaultAddonValues[itemKey]) * addonPrice;
  }

  const hasFixedFiftyDollarIncrement = true; // For now, all addons have fixed $50 increments
  // For addons with fixed $50 increments, calculate how many units need to be purchased
  // to reach the $50 threshold based on the addon's price per unit
  const incrementQuantity = hasFixedFiftyDollarIncrement
    ? Math.ceil(50 / addonPrice)
    : unit_amount;

  return (
    <div
      className={`addon-item flex flex-col justify-between ${isBeingReduced ? "marked-for-removal" : ""}`}>
      <div className="flex flex-col gap-2">
        <div className="addon-header">
          <div
            className={`addon-icon bg-${itemData.color}-900/20 text-${itemData.color}-500`}>
            <Icon size={18} />
          </div>
          <div className="addon-title">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-medium text-white">
                {itemData.name}
              </h3>
              {itemData.isNew && (
                <span className="rounded-sm bg-green-600 px-1.5 py-0.5 text-xs text-white">
                  NEW
                </span>
              )}
            </div>
            <div className="text-xs text-zinc-400">
              ${addonPrice}/
              {itemData.oneTime ? `${itemData?.minPurchase} ` : ""}
              {itemData.unit}
              {itemData.oneTime
                ? " (one-time)"
                : renewalPeriod === "monthly"
                  ? "/month"
                  : "/year"}
            </div>
          </div>
          {isBeingIncreased && (
            <div className="addon-cost">
              +${additionalCost.toFixed(2)}
              {itemData.oneTime
                ? ""
                : renewalPeriod === "monthly"
                  ? "/month"
                  : "/year"}
            </div>
          )}
          {isBeingReduced && (
            <div className="removal-badge">
              Reducing by {defaultAddonValues[itemKey] - addonValues[itemKey]}
            </div>
          )}
        </div>

        {itemData.customDescription ? (
          itemData.customDescription
        ) : (
          <p className="addon-description">{itemData.description} </p>
        )}

        {!itemData.oneTime && (
          <div className="addon-usage">
            <div className="usage-text">
              <span>
                {itemData.used}/{itemData.allocated} used
              </span>
              {isNearLimit && <span className="usage-warning">Near limit</span>}
            </div>
            <div className="usage-bar-container">
              <div
                className={`usage-bar ${isNearLimit ? "near-limit" : ""}`}
                style={{ width: `${usagePercent}%` }}
              />
            </div>
          </div>
        )}

        {itemData.oneTime && (
          <div className="addon-onetime-badge">One-time setup fee</div>
        )}
      </div>

      <div className="addon-purchase addon-purchase-centered">
        {itemData.minimumRequiredPlan &&
        itemData.minimumRequiredPlan?.plan_level >
          itemData.currentPlan.plan_level ? (
          <Alert>
            <InfoIcon className="h-4 w-4" />
            <AlertDescription className="-mt-1">
              This add-on is only available for{" "}
              {itemData.minimumRequiredPlan?.plan_name} and above.
            </AlertDescription>
          </Alert>
        ) : (
          <div className="addon-input-group">
            <label className="addon-input-label">
              {defaultAddonValues[itemKey] > 0
                ? `Adjust Monthly Credits (Current: ${defaultAddonValues[itemKey]})`
                : itemData.oneTime
                  ? "Add Setup Package:"
                  : "Add Monthly Credits:"}
            </label>
            <div className="quantity-controls">
              <button
                type="button"
                className={`qty-btn minus ${isMinusDisabled ? "disabled" : ""}`}
                onClick={() => {
                  if (isPurchasingCredits) {
                    return;
                  }

                  handleDecrease(
                    itemKey,
                    incrementQuantity,
                    itemData?.oneTime || false,
                  );
                }}
                disabled={isMinusDisabled}
                aria-label="Decrease quantity">
                <Minus size={14} />
              </button>
              <input
                type="number"
                min="0"
                max="10000"
                step={
                  hasFixedFiftyDollarIncrement
                    ? incrementQuantity
                    : itemData.oneTime
                      ? "1"
                      : itemData.unit_amount
                        ? itemData.unit_amount
                        : "10"
                }
                value={addonValues[itemKey]}
                readOnly
                className="qty-input"
              />
              <button
                type="button"
                className={`qty-btn ${isPurchasingCredits ? "disabled" : ""}`}
                onClick={() => {
                  if (isPurchasingCredits) {
                    return;
                  }

                  handleIncrease(
                    itemKey,
                    incrementQuantity,
                    itemData?.oneTime || false,
                  );
                }}
                disabled={isPurchasingCredits}>
                <Plus size={14} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

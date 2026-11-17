import React from "react";
import { AddonSummaryProps } from "./type";
import {
  MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
  YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT,
} from "@/common/constants";

export const AddonsSummary: React.FC<AddonSummaryProps> = ({
  formatDate,
  nextBillingDate,
  formatCurrency,
  defaultAddonValues,
  currentUsage,
  pendingChanges,
  formatTime,
  calculateTotalCost,
  calculateRemovalSavings,
  calculateOneTimeCost,
  calculateAddonTotalCost,
  hasAdditions,
  addonValues,
  hasReductions,
  basePlanPrice = 0,
  renewalPeriod,
}) => {
  const isMonthlyPlan = renewalPeriod === "monthly";

  const getPlanPeriod = ({ short }: { short?: boolean } = {}) => {
    if (short) {
      return isMonthlyPlan ? "mo" : "yr";
    }

    return isMonthlyPlan ? "month" : "year";
  };

  const getAddonPriceBasedOnBillingPeriod = (price: number) => {
    const discountPercent = isMonthlyPlan
      ? MONTHLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT
      : YEARLY_ADD_ON_PURCHASE_DISCOUNT_PERCENT;

    return (price * (100 - discountPercent)) / 100;
  };

  return (
    <>
      <div className="monthly-summary">
        <div className="summary-content">
          <div className="summary-header">
            <div className="summary-title">Add-ons Summary</div>
            <div className="next-billing">
              Next billing date: {formatDate(nextBillingDate)}
            </div>
          </div>

          <div className="summary-details">
            <div className="summary-row">
              <span>Current Plan</span>
              <span>
                {formatCurrency(basePlanPrice)}/{getPlanPeriod()}
              </span>
            </div>
            {defaultAddonValues &&
              Object.keys(defaultAddonValues).length > 0 && (
                <div className="addons-list-summary current">
                  <div className="addons-list-title">Current Add-ons:</div>
                  <div className="addons-list">
                    {Object.entries(defaultAddonValues).map(([key, value]) => {
                      if (value > 0) {
                        const addon = currentUsage[key];
                        return (
                          <div key={key} className="addon-list-item current">
                            <div className="addon-list-name">{addon.name}</div>
                            <div className="addon-list-qty">
                              {value} &times; $
                              {getAddonPriceBasedOnBillingPeriod(
                                addon.price,
                              ).toFixed(2)}
                            </div>
                            <div className="addon-list-cost current">
                              $
                              {(
                                value *
                                getAddonPriceBasedOnBillingPeriod(addon.price)
                              ).toFixed(2)}
                              {addon?.oneTime
                                ? ""
                                : `/${getPlanPeriod({ short: true })}`}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                  </div>
                </div>
              )}
            {pendingChanges.confirmed &&
              Object.keys(pendingChanges.reductions).length > 0 && (
                <div className="addons-list-summary pending-removal">
                  <div className="addons-list-title">
                    Pending Removal (Effective{" "}
                    {formatDate(pendingChanges.effectiveDate as Date)} at{" "}
                    {formatTime(pendingChanges.effectiveDate as Date)}):
                  </div>
                  <div className="addons-list">
                    {Object.entries(pendingChanges.reductions).map(
                      ([key, reduction]) => (
                        <div key={key} className="addon-list-item pending">
                          <div className="addon-list-name">
                            {reduction.name}
                          </div>
                          <div className="addon-list-qty">
                            -{reduction.reduction} &times; $
                            {getAddonPriceBasedOnBillingPeriod(
                              currentUsage[key].price,
                            ).toFixed(2)}
                          </div>
                          <div className="addon-list-cost pending">
                            -$
                            {(
                              reduction.reduction *
                              getAddonPriceBasedOnBillingPeriod(
                                currentUsage[key].price,
                              )
                            ).toFixed(2)}
                            /{getPlanPeriod({ short: true })}
                          </div>
                        </div>
                      ),
                    )}
                  </div>
                </div>
              )}
            {calculateTotalCost() > 0 && (
              <div className="summary-row">
                <span>Additional Add-ons</span>
                <span>
                  +{formatCurrency(calculateTotalCost())}/{getPlanPeriod()}
                </span>
              </div>
            )}

            {calculateRemovalSavings() > 0 && (
              <div className="summary-row highlight removal">
                <span>Removal Savings</span>
                <span>
                  -{formatCurrency(calculateRemovalSavings())}/{getPlanPeriod()}
                </span>
              </div>
            )}
            {calculateOneTimeCost() > 0 && (
              <div className="summary-row highlight">
                <span>One-time Setup Fees</span>
                <span>{formatCurrency(calculateOneTimeCost())}</span>
              </div>
            )}
            {hasAdditions() && (
              <div className="addons-list-summary">
                <div className="addons-list-title">Add-ons Being Added:</div>
                <div className="addons-list">
                  {defaultAddonValues &&
                    Object.entries(addonValues).map(([key, value]) => {
                      // Only show if the value is higher than default
                      if (value > defaultAddonValues[key]) {
                        const addon = currentUsage[key];
                        // Calculate the additional amount (not the total)
                        const additionalAmount =
                          value - defaultAddonValues[key];
                        return (
                          <div
                            key={key}
                            className={`addon-list-item ${addon.oneTime ? "one-time" : ""}`}>
                            <div className="addon-list-name">{addon.name}</div>
                            <div className="addon-list-qty">
                              {additionalAmount} &times; $
                              {getAddonPriceBasedOnBillingPeriod(
                                addon.price,
                              ).toFixed(2)}
                            </div>
                            <div className="addon-list-cost">
                              $
                              {(
                                additionalAmount *
                                getAddonPriceBasedOnBillingPeriod(addon.price)
                              ).toFixed(2)}
                              {addon.oneTime
                                ? ""
                                : `/${getPlanPeriod({ short: true })}`}
                            </div>
                          </div>
                        );
                      }
                      return null;
                    })}
                </div>
              </div>
            )}
            {hasReductions() && (
              <div className="addons-list-summary removals">
                <div className="addons-list-title">Add-ons Being Reduced:</div>
                <div className="addons-list">
                  {Object.entries(addonValues).map(([key, value]) => {
                    // Only show if the value is lower than default
                    if (defaultAddonValues && value < defaultAddonValues[key]) {
                      const addon = currentUsage[key];
                      // Calculate the reduction amount
                      const reductionAmount = defaultAddonValues[key] - value;
                      return (
                        <div key={key} className="addon-list-item removal">
                          <div className="addon-list-name">{addon.name}</div>
                          <div className="addon-list-qty">
                            -{reductionAmount} &times; $
                            {getAddonPriceBasedOnBillingPeriod(
                              addon.price,
                            ).toFixed(2)}
                          </div>
                          <div className="addon-list-cost removal">
                            -$
                            {(
                              reductionAmount *
                              getAddonPriceBasedOnBillingPeriod(addon.price)
                            ).toFixed(2)}
                            /{getPlanPeriod({ short: true })}
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })}
                </div>
              </div>
            )}
            {(hasAdditions() ||
              hasReductions() ||
              calculateOneTimeCost() > 0) && (
              <>
                <div className="summary-section">
                  <div className="section-title">
                    Starting {formatDate(nextBillingDate)}
                  </div>
                  <div className="summary-row highlight">
                    <span className="capitalize">
                      New {renewalPeriod} Total
                    </span>
                    <span>
                      {formatCurrency(
                        basePlanPrice +
                          calculateAddonTotalCost() +
                          calculateTotalCost() -
                          calculateRemovalSavings(),
                      )}
                      /{getPlanPeriod()}
                    </span>
                  </div>
                </div>
              </>
            )}
            {calculateTotalCost() > 0 && (
              <div className="summary-total">
                <span>Total Due Today</span>
                <span>{formatCurrency(calculateTotalCost())}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

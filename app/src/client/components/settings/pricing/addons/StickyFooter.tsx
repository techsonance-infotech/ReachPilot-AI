import React from "react";
import { SummaryFooterProps } from "./type";
import { Spinner } from "@/client/components/ui/spinner";

export const SummaryFooter: React.FC<SummaryFooterProps> = ({
  footerCollapsed,
  setFooterCollapsed,
  hasReductions,
  addonValues,
  defaultAddonValues,
  currentUsage,
  hasAdditions,
  formatCurrency,
  calculateTotalCost,
  calculateRemovalSavings,
  calculateOneTimeCost,
  calculateAddonTotalCost,
  handleUpdateBilling,
  purchasingCredit,
  basePlanPrice = 0,
}) => {
  return (
    <>
      <div
        className={`sticky-footer ${footerCollapsed ? "footer-collapsed" : ""}`}>
        <button
          className="footer-toggle"
          onClick={() => setFooterCollapsed(!footerCollapsed)}
          aria-label={footerCollapsed ? "Expand footer" : "Collapse footer"}>
          {footerCollapsed ? "Show details" : "Hide details"}
        </button>
        <div className="footer-content">
          <div className="footer-spacer"></div>
          <div className="footer-right">
            {!footerCollapsed && (
              <>
                {hasReductions() && (
                  <div className="footer-addons">
                    <div className="footer-addons-title">
                      Add-ons to reduce:
                    </div>
                    <div className="footer-addons-list">
                      {Object.entries(addonValues).map(([key, value]) => {
                        if (value < defaultAddonValues[key]) {
                          const addon = currentUsage[key];
                          const reductionAmount =
                            defaultAddonValues[key] - value;
                          return (
                            <div
                              key={key}
                              className="footer-addon-item removal">
                              <span className="footer-addon-name">
                                {addon.name}
                              </span>
                              <span className="footer-addon-qty">
                                -{reductionAmount}
                              </span>
                              <span className="footer-addon-cost removal">
                                -${(reductionAmount * addon.price).toFixed(2)}
                                /mo
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}

                {hasAdditions() && (
                  <div className="footer-addons">
                    <div className="footer-addons-title">
                      Add-ons to purchase:
                    </div>
                    <div className="footer-addons-list">
                      {Object.entries(addonValues).map(([key, value]) => {
                        if (value > defaultAddonValues[key]) {
                          const addon = currentUsage[key];
                          const additionalAmount =
                            value - defaultAddonValues[key];
                          return (
                            <div
                              key={key}
                              className={`footer-addon-item ${addon.oneTime ? "one-time" : ""}`}>
                              <span className="footer-addon-name">
                                {addon.name}
                              </span>
                              <span className="footer-addon-qty">
                                +{additionalAmount}
                              </span>
                              <span className="footer-addon-cost">
                                ${(additionalAmount * addon.price).toFixed(2)}
                                {addon.oneTime ? "" : "/mo"}
                              </span>
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}
              </>
            )}
            <div className="footer-summary">
              <div className="footer-item">
                <span className="footer-label">Next Billing Cycle:</span>
                <span className="footer-value">
                  {formatCurrency(
                    basePlanPrice +
                      calculateAddonTotalCost() +
                      calculateTotalCost() -
                      calculateRemovalSavings(),
                  )}
                  /mo
                </span>
              </div>
              {calculateRemovalSavings() > 0 && (
                <div className="footer-item">
                  <span className="footer-label">Monthly Savings:</span>
                  <span className="footer-value removal">
                    {formatCurrency(calculateRemovalSavings())}/mo
                  </span>
                </div>
              )}
              {calculateOneTimeCost() > 0 && (
                <div className="footer-item">
                  <span className="footer-label">One-time Setup:</span>
                  <span className="footer-value">
                    {formatCurrency(calculateOneTimeCost())}
                  </span>
                </div>
              )}
              {calculateTotalCost() > 0 && (
                <div className="footer-item">
                  <span className="footer-label">Due Today:</span>
                  <span className="footer-value">
                    {formatCurrency(calculateTotalCost())}
                  </span>
                </div>
              )}
            </div>
            <button
              className="purchase-button footer-button"
              onClick={handleUpdateBilling}
              disabled={purchasingCredit}>
              {!purchasingCredit ? "Update Billing" : <Spinner />}
            </button>
          </div>
        </div>
      </div>
      ;
    </>
  );
};

import { LucideIcon } from "lucide-react";
import React from "react";

export const PlanCardHeader = ({
  price,
  billingCycle,
  description,
  Icon,
  name,
  savePercent,
  accentColor,
}: {
  price?: number;
  billingCycle: string;
  description: string;
  Icon: LucideIcon;
  name: string;
  savePercent?: number;
  accentColor: string;
}) => {
  const isEnterprise = name.toLowerCase().includes("Pay for Performance");
  const isFreeTier = name.toLowerCase().includes("free");
  const isStarterOrPro =
    name.toLowerCase().includes("starter") ||
    name.toLowerCase().includes("pro");

  // Calculate offer pricing with specific prices
  const getRealPrice = (currentPrice: number, planName: string) => {
    const lowerName = planName.toLowerCase();
    if (lowerName.includes("starter")) {
      return billingCycle.toLowerCase() === "monthly" ? 99 : 99 * 12;
    } else if (lowerName.includes("pro")) {
      return billingCycle.toLowerCase() === "monthly" ? 199 : 199 * 12;
    }
    // Fallback to 80% higher calculation for other plans
    return Math.round(currentPrice * 1.8);
  };

  const getDisplayPrice = (price: number) =>
    billingCycle.toLowerCase() === "monthly" ? price : Math.floor(price / 12);

  // For free tier, show $69 as the "real" price
  const freeRealPrice = billingCycle.toLowerCase() === "monthly" ? 69 : 69 * 12;

  return (
    <div className="plan-header">
      <div
        className={`plan-icon bg-${accentColor}-900/20 text-${accentColor}-500`}>
        <Icon size={20} />
      </div>
      <h3 className="plan-name">{name}</h3>

      {!isEnterprise && price !== undefined && (
        <>
          {/* Offer Pricing for Free, Starter, and Pro tiers */}
          {(isFreeTier || isStarterOrPro) && (
            <div className="space-y-2">
              {/* Offer Badge */}
              <div className="inline-flex items-center rounded-full border border-orange-500/30 bg-gradient-to-r from-orange-500/20 to-red-500/20 px-3 py-1 text-xs font-semibold text-orange-400">
                🚀 Fall Offer
              </div>

              {/* Real Price (Strikethrough) - Made Much Bigger */}
              <div className="text-center">
                <div className="mb-2 text-2xl font-bold text-orange-400 line-through">
                  $
                  {isFreeTier
                    ? getDisplayPrice(freeRealPrice)
                    : getDisplayPrice(getRealPrice(price, name))}
                  /month
                </div>

                {/* Current Price */}
                <div className="plan-price">
                  <span className="currency">$</span>
                  <span className="amount">
                    {isFreeTier ? 0 : getDisplayPrice(price)}
                  </span>
                  <span className="period">/month</span>
                </div>
              </div>

              {billingCycle === "annual" && price > 0 && (
                <div className="annual-total">${price} billed annually</div>
              )}
            </div>
          )}

          {/* Regular pricing for other tiers */}
          {!isFreeTier && !isStarterOrPro && (
            <>
              <div className="plan-price">
                <span className="currency">$</span>
                <span className="amount">{getDisplayPrice(price)}</span>
                <span className="period">/month</span>
              </div>
              {billingCycle === "annual" && price > 0 && (
                <div className="annual-total">${price} billed annually</div>
              )}
              {savePercent !== 0 && billingCycle === "annual" && (
                <div className="save-badge">Save {savePercent}%</div>
              )}
            </>
          )}
        </>
      )}

      <p className="plan-description">{description}</p>
    </div>
  );
};

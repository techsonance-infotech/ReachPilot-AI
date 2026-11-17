import React from "react";

export const PlanCardButton = ({
  ctaAction,
  cta,
  planId,
  handleDowngrade,
  handleUpgrade,
  handleContactSales,
  handleCancelPlanConfirmation,
  isFreePlan,
  isEnterprisePlan,
  planPeriod,
  billingCycle,
  hasContactedSales,
}: {
  ctaAction: string | null;
  cta: string;
  planId: string;
  handleDowngrade: (id: string) => void;
  handleUpgrade: (id: string) => void;
  handleContactSales: () => void;
  handleCancelPlanConfirmation: (planId: string) => void;
  isFreePlan: boolean;
  isEnterprisePlan: boolean;
  planPeriod: string;
  billingCycle: string;
  hasContactedSales?: boolean;
}) => {
  const isCurrentPlanBillingCycleMatch =
    (planPeriod === "yearly" && billingCycle === "annual") ||
    (planPeriod === "monthly" && billingCycle === "monthly");

  const isMonthlyYearlyPlanCheck =
    planPeriod === "yearly" && billingCycle === "monthly";

  const renderCurrentPlanMessage = () => (
    <div className="flex flex-col gap-4">
      <div className="text-center text-sm text-zinc-400">
        You are currently on this plan
      </div>
      {!isFreePlan && !isEnterprisePlan && (
        <button
          className="cancel-plan-button"
          onClick={() => handleCancelPlanConfirmation(planId)}>
          Cancel plan
        </button>
      )}
    </div>
  );

  const renderActionButton = () => {
    if (isEnterprisePlan) {
      if (ctaAction === null) {
        return (
          <div className="flex flex-col gap-4">
            <div className="text-center text-sm text-zinc-400">
              You are currently on this plan
            </div>
          </div>
        );
      }
      return (
        <button
          className="plan-button contact-button bg-emerald-600 hover:bg-emerald-700"
          onClick={handleContactSales}>
          {cta}
        </button>
      );
    }

    switch (ctaAction) {
      case "upgrade":
        return (
          <button
            className="plan-button upgrade-button bg-purple-600 hover:bg-purple-700"
            onClick={() => handleUpgrade(planId)}>
            {cta}
          </button>
        );
      case "contact":
        if (hasContactedSales) {
          return (
            <div className="text-balance text-center text-xs text-zinc-500">
              The sales team has been notified. We'll get back to you soon.
            </div>
          );
        }
        return (
          <button
            className="plan-button contact-button bg-emerald-600 hover:bg-emerald-700"
            onClick={handleContactSales}>
            {cta}
          </button>
        );
      case "downgrade":
        return (
          <button
            className="plan-button downgrade-button"
            onClick={() => handleDowngrade(planId)}>
            {cta}
          </button>
        );
      case "cancelled":
        return (
          <div className="flex flex-col gap-4">
            <div className="text-center text-sm font-medium text-red-400">
              Plan Cancelled
            </div>
            <div className="text-center text-xs text-zinc-500">
              Subscribe to a new plan to continue using our services
            </div>
          </div>
        );
      default:
        if (isCurrentPlanBillingCycleMatch) {
          return ctaAction === null ? renderCurrentPlanMessage() : null;
        }

        if (isFreePlan) {
          return (
            <div className="flex flex-col gap-4">
              <div className="text-center text-sm text-zinc-400">
                You are currently on this plan
              </div>
            </div>
          );
        }

        return (
          <button
            className={`plan-button ${isMonthlyYearlyPlanCheck ? "downgrade-button" : "upgrade-button bg-purple-600 hover:bg-purple-700"}`}
            onClick={() =>
              isMonthlyYearlyPlanCheck
                ? handleDowngrade(planId)
                : handleUpgrade(planId)
            }>
            {isMonthlyYearlyPlanCheck ? "Downgrade" : "Upgrade"}
          </button>
        );
    }
  };

  return (
    <div className="plan-footer flex items-center justify-center">
      {renderActionButton()}
    </div>
  );
};

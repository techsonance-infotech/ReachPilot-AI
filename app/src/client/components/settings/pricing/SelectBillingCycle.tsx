import React from "react";

interface PlanTypeProps {
  setBillingCycle: (data: "monthly" | "annual") => void;
  billingCycle: "monthly" | "annual";
}
export const SelectBillingCycle: React.FC<PlanTypeProps> = ({
  setBillingCycle,
  billingCycle,
}) => {
  return (
    <div className="mb-8 flex justify-center">
      <div className="inline-flex rounded-lg border border-zinc-800 bg-zinc-900 p-1">
        <button
          className={`rounded-md px-4 py-2 text-sm transition-colors ${billingCycle === "monthly" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          onClick={() => setBillingCycle("monthly")}>
          Monthly
        </button>
        <button
          className={`rounded-md px-4 py-2 text-sm transition-colors ${billingCycle === "annual" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
          onClick={() => setBillingCycle("annual")}>
          Annual <span className="ml-1 text-xs text-emerald-400">Save 20%</span>
        </button>
      </div>
    </div>
  );
};

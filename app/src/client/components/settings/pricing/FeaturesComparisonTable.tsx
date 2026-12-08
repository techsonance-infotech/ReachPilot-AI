"use client";

import {
  FeatureDefinition,
  featureDefinitions,
} from "@/client/config/plan-features-comparison";
import { cn } from "@/client/utils/cn";
import { UNLIMITED_PLAN_CREDITS } from "@/common/constants";
import { PricingPlanRow } from "@reachpilot-ai/db";
import { Check, Info, X } from "lucide-react";
import React from "react";
import { Feature } from "./type";
import { getFeatures } from "./utils";

interface FeaturesComparisonTableProps {
  pricingPlans: PricingPlanRow[];
}

interface GroupedFeature {
  baseName: string;
  category: string;
  tooltip: string;
  isBoolean?: boolean;
  plans: {
    planId: string;
    planName: string;
    value: string | number | boolean | null;
    displayValue: string;
  }[];
}

export const FeaturesComparisonTable: React.FC<
  FeaturesComparisonTableProps
> = ({ pricingPlans }) => {
  // Get all features for each plan
  const plansWithFeatures = pricingPlans.map((plan) => ({
    plan,
    features: getFeatures(plan),
  }));

  // Group features by their base name and category
  const groupedFeatures: GroupedFeature[] = [];

  // Build grouped features
  featureDefinitions.forEach((category) => {
    category.features.forEach((featureDef) => {
      const plans = pricingPlans.map((plan) => {
        const value = getFieldValue(plan, featureDef.field);
        return {
          planId: plan.id,
          planName: plan.plan_name,
          value,
          displayValue: formatDisplayValue(value, !!featureDef.isBoolean),
        };
      });

      // Get tooltip from the first plan that has this feature
      const firstPlanFeatures = plansWithFeatures[0].features;
      const tooltip =
        featureDef.tooltip || getFeatureTooltip(firstPlanFeatures, featureDef);

      groupedFeatures.push({
        baseName: featureDef.baseName,
        category: category.category,
        tooltip,
        isBoolean: featureDef.isBoolean,
        plans,
      });
    });
  });

  return (
    <div
      id="features-comparison-table"
      className="mx-auto max-w-6xl px-6 py-12 lg:px-12">
      <div className="mb-8 text-center">
        <h2 className="mb-4 text-3xl font-bold text-white">
          Complete Feature Comparison
        </h2>
        <p className="text-gray-400">
          Compare all features across our pricing tiers
        </p>
      </div>

      <div className="overflow-x-auto rounded-lg border border-gray-800 bg-gray-900/50">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-800">
              <th className="sticky left-0 bg-gray-900 px-6 py-4 text-left text-sm font-semibold text-white">
                Features
              </th>
              {pricingPlans.map((plan) => (
                <th
                  key={plan.id}
                  className="min-w-[120px] px-6 py-4 text-center text-sm font-semibold text-white">
                  {plan.plan_name}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {featureDefinitions.map((category) => (
              <React.Fragment key={category.category}>
                <tr className="border-b border-gray-800 bg-gray-800/30">
                  <td
                    colSpan={pricingPlans.length + 1}
                    className="px-6 py-3 text-sm font-semibold text-gray-300">
                    {category.category}
                  </td>
                </tr>
                {category.features.map((feature) => {
                  const groupedFeature = groupedFeatures.find(
                    (f) => f.baseName === feature.baseName,
                  );
                  if (!groupedFeature) {
                    return null;
                  }

                  return (
                    <tr
                      key={feature.baseName}
                      className="border-b border-gray-800/50 transition-colors hover:bg-gray-800/20">
                      <td className="sticky left-0 bg-gray-900/95 px-6 py-4 text-sm text-gray-300">
                        <div className="flex items-center gap-2">
                          <span>{feature.baseName}</span>
                          <div className="group relative">
                            <Info
                              size={14}
                              className="cursor-help text-gray-500"
                            />
                            <div className="absolute bottom-full left-0 z-10 mb-2 hidden w-64 rounded-lg border border-gray-700 bg-gray-800 p-2 text-xs text-white shadow-lg group-hover:block">
                              {groupedFeature.tooltip}
                            </div>
                          </div>
                        </div>
                      </td>
                      <FeatureValue feature={groupedFeature} />
                    </tr>
                  );
                })}
              </React.Fragment>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

const FeatureValue = ({ feature }: { feature: GroupedFeature }) => {
  return feature.plans.map((plan) => (
    <td key={plan.planId} className="px-6 py-4 text-center">
      {!!feature.isBoolean &&
        // Boolean features show check/X marks
        (plan.value ? (
          <Check className="mx-auto h-5 w-5 text-blue-500" />
        ) : (
          <X className="mx-auto h-5 w-5 text-gray-600" />
        ))}

      {/* // Capacity features show the actual value */}
      {!feature.isBoolean && (
        <span
          className={cn("text-sm font-medium text-white", {
            "text-gray-600": plan.value === 0,
            "text-blue-400":
              typeof plan.value === "number" && plan.value >= 999999,
          })}>
          {plan.displayValue}
        </span>
      )}
    </td>
  ));
};

// Helper function to format value for display
const formatDisplayValue = (
  value: string | number | boolean | null,
  isBoolean: boolean,
) => {
  if (isBoolean) {
    return value ? "Yes" : "No";
  }

  if (!value) {
    return "0";
  }

  // Handle unlimited case
  if (typeof value === "number" && value >= UNLIMITED_PLAN_CREDITS) {
    return "Unlimited";
  }

  // Format numbers with commas
  if (typeof value === "number") {
    return value.toLocaleString();
  }

  return String(value);
};

// Helper function to get field value from plan
const getFieldValue = (
  plan: PricingPlanRow,
  field: FeatureDefinition["features"][number]["field"],
) => {
  // Engagements is a special metric and it's not a field in the PricingPlanRow type
  if (field === "engagements") {
    const uploaded = plan.uploaded_contacts_per_month;
    const linkedin = plan.linkedin_messages_per_day || 0;
    return uploaded * 4 + linkedin * 30;
  }

  return plan[field];
};

const getFeatureTooltip = (
  features: Feature[],
  featureDef: {
    baseName: string;
    field: string;
    isBoolean?: boolean;
  },
) => {
  return (
    features.find((f) => f.text.includes(featureDef.baseName))?.tooltip ||
    featureDef.baseName
  );
};

import { Check, ChevronDown, Info, X } from "lucide-react";
import React from "react";
import { Feature } from "../type";

export const PlanCardFeatures = ({
  features,
}: {
  features: Feature[];
}) => {
  const scrollToComparisonTable = () => {
    const tableElement = document.getElementById('features-comparison-table');
    if (tableElement) {
      tableElement.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="plan-features">
      {features.map((feature) => (
        <div
          key={feature.id}
          className={`feature-item ${!feature.included ? "feature-disabled" : ""}`}>
          {feature.included ? (
            <Check className="feature-check" size={16} />
          ) : (
            <X className="feature-dash text-zinc-600" size={16} />
          )}
          <span className="block w-full">{feature.text}</span>
          <div className="feature-info-tooltip">
            <Info size={14} className="feature-info-icon" />
            <span className="feature-tooltip">{feature.tooltip}</span>
          </div>
        </div>
      ))}

      <button 
        className="plan-feature-toggle mt-4 text-blue-400 hover:text-blue-300 transition-colors duration-200 flex items-center gap-2"
        onClick={scrollToComparisonTable}
      >
        View full feature list <ChevronDown size={14} className="toggle-icon" />
      </button>
    </div>
  );
};

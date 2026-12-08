"use client";

import React from "react";
import { Mail, Linkedin, Users, Database, Zap } from "lucide-react";

export type CampaignTypeFilterType =
  | "all"
  | "linkedin"
  | "email"
  | "we-provide-leads"
  | "you-provide-leads"
  | "trigger";

interface CampaignTypeFilterSwitchesProps {
  selectedFilter: CampaignTypeFilterType;
  onFilterChange: (filter: CampaignTypeFilterType) => void;
}

export function CampaignTypeFilterSwitches({
  selectedFilter,
  onFilterChange,
}: CampaignTypeFilterSwitchesProps) {
  const filterOptions = [
    {
      id: "all" as const,
      label: "All",
      description: "See all campaigns",
      icon: null,
    },
    {
      id: "linkedin" as const,
      label: "LinkedIn",
      description: "Run LinkedIn campaigns",
      icon: Linkedin,
    },
    {
      id: "email" as const,
      label: "Email",
      description: "Email outreach campaigns",
      icon: Mail,
    },
    {
      id: "we-provide-leads" as const,
      label: "We provide leads",
      description: "Use ReachPilot-AI leads",
      icon: Database,
    },
    {
      id: "you-provide-leads" as const,
      label: "You provide leads",
      description: "Upload your own leads",
      icon: Users,
    },
    {
      id: "trigger" as const,
      label: "Trigger",
      description: "Automated campaign controls",
      icon: Zap,
    },
  ];

  return (
    <div className="mb-8 flex w-full justify-center">
      <div className="flex flex-wrap justify-center gap-2">
        {filterOptions.map((option) => {
          const isActive = selectedFilter === option.id;
          const IconComponent = option.icon;

          return (
            <button
              key={option.id}
              className={`flex flex-col items-center rounded-lg border px-3 py-2 text-center transition-all duration-200 ${
                isActive
                  ? "border-zinc-600 bg-zinc-800 text-white shadow-lg"
                  : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-800/50 hover:text-zinc-300"
              }`}
              onClick={() => onFilterChange(option.id)}
              type="button">
              <div className="mb-1 flex items-center">
                {IconComponent && (
                  <IconComponent className="mr-1 h-3.5 w-3.5" />
                )}
                <span className="text-xs font-medium">{option.label}</span>
              </div>
              <span
                className={`text-xs leading-tight ${isActive ? "text-zinc-300" : "text-zinc-500"}`}>
                {option.description}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { cn } from "@/client/utils/cn";
import { UNLIMITED_PLAN_CREDITS } from "@/common/constants";
import {
  SubscriptionCredits,
  SubscriptionWithUsage,
} from "@/common/models/api/subscriptions";
import { InfoIcon } from "lucide-react";
import React from "react";
import { getCreditMeta } from "../utils";

interface CreditsUsageOverviewProps {
  subscription: SubscriptionWithUsage;
}

const keysToIgnore = [
  "reachpilot_emails_per_month",
  "reachpilot_leads_per_month",
  "customer_fit_credits",
  "linkedin_leadsearch_per_day",
  "linkedin_connects_per_day",
  "linkedin_messages_per_day",
  "linkedin_interacts_per_day",
  "linkedin_follows_per_day",
  "linkedin_leadsearch_per_day",
  "linkedin_lead_credits",
];

const CREDIT_LABELS: Record<string, string> = {
  email_credits: "Emails",
  campaign_credits: "Campaigns",
  lead_search_credits: "Lead Search",
  lead_enrichment_credits: "Lead Enrichment",
  video_credits: "Videos",
  workspace_credits: "Workspaces",
  seat_credits: "Seats",
  linkedin_credits: "LinkedIn",
  email_warmup_credits: "Email Warmups",
  ai_research_credits: "AI Research",
  bundle_credits: "Research & Enrichment Bundle",
  one_time_setup_credits: "Mailbox Setup",
  ab_tests: "A/B Tests",
  uploaded_contacts_per_month: "Uploaded Contacts",
  // LinkedIn-specific credits
  linkedin_campaigns: "LinkedIn Campaigns",
  linkedin_seats: "LinkedIn Seats",
  linkedin_connects_per_day: "LinkedIn Connects",
  linkedin_messages_per_day: "LinkedIn Messages",
  linkedin_interacts_per_day: "LinkedIn Interactions",
  linkedin_follows_per_day: "LinkedIn Follows",
  linkedin_leadsearch_per_day: "LinkedIn Lead Search",
};

export const CreditsUsageOverview: React.FC<CreditsUsageOverviewProps> = ({
  subscription,
}) => {
  return (
    <div className="mb-6 mt-10">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Credits Usage</h2>
          <p className="text-sm text-zinc-400">
            Credit consumption and remaining limits
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-4 xl:grid-cols-4">
        {Object.entries(subscription.credits)
          .filter(
            ([key, value]) =>
              typeof value === "number" && !keysToIgnore.includes(key),
          )
          .map(([creditType, totalCredits]) => {
            const usedCredits =
              subscription.usage?.[creditType as keyof SubscriptionCredits] ||
              0;
            const totalCreditsNum =
              typeof totalCredits === "number" ? totalCredits : 0;
            const usedCreditsNum =
              typeof usedCredits === "number" ? usedCredits : 0;
            const usagePercent =
              totalCreditsNum > 0
                ? Math.min((usedCreditsNum / totalCreditsNum) * 100, 100)
                : 0;
            const isNearLimit = usagePercent > 80;
            const isOverLimit = usagePercent >= 100;
            const remainingCredits = Math.max(
              0,
              totalCreditsNum - usedCreditsNum,
            );
            const isUnlimited = totalCreditsNum >= UNLIMITED_PLAN_CREDITS;

            // Get display label from mapping or fallback to formatted key
            const displayLabel =
              CREDIT_LABELS[creditType] ||
              creditType
                .replace(/_/g, " ")
                .replace(/credits?$/, "")
                .split(" ")
                .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
                .join(" ");

            return (
              <div
                key={creditType}
                className="relative rounded-lg border border-zinc-800/40 bg-zinc-800/95 p-4 transition-all duration-300 hover:border-zinc-700/50">
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <h3
                      className="truncate text-sm font-medium text-white"
                      title={displayLabel}>
                      {displayLabel}
                    </h3>
                    {getCreditMeta(creditType)?.description && (
                      <Tooltip>
                        <TooltipTrigger className="cursor-help">
                          <InfoIcon className="text-muted-foreground h-3.5 w-3.5" />
                        </TooltipTrigger>
                        <TooltipContent className="max-w-80">
                          <p>{getCreditMeta(creditType)?.description}</p>
                        </TooltipContent>
                      </Tooltip>
                    )}
                  </div>
                  {Boolean(isNearLimit || isOverLimit) && (
                    <span
                      className={cn(
                        "rounded-sm px-1.5 py-0.5 text-xs font-medium",
                        {
                          "border border-red-700/30 bg-red-900/30 text-red-400":
                            isOverLimit,
                          "border border-yellow-700/30 bg-yellow-900/30 text-yellow-400":
                            !isOverLimit && isNearLimit,
                        },
                      )}>
                      {isOverLimit ? "Over" : "Near"}
                    </span>
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-sm">
                    <span
                      className={cn({
                        "text-red-400": isOverLimit,
                        "text-yellow-400": !isOverLimit && isNearLimit,
                        "text-blue-400": !isNearLimit && !isOverLimit,
                      })}>
                      {usedCreditsNum.toLocaleString()} /{" "}
                      {isUnlimited
                        ? "Unlimited"
                        : totalCreditsNum.toLocaleString()}
                    </span>
                    <span
                      className={cn("text-xs", {
                        "text-red-400": isOverLimit,
                        "text-yellow-400": !isOverLimit && isNearLimit,
                        "text-blue-400": !isNearLimit && !isOverLimit,
                      })}>
                      {usagePercent.toFixed(0)}%
                    </span>
                  </div>

                  <div className="h-2 overflow-hidden rounded-full bg-zinc-700/50">
                    <div
                      className={cn(
                        "h-full transition-all duration-500 ease-out",
                        {
                          "bg-red-500": isOverLimit,
                          "bg-yellow-500": !isOverLimit && isNearLimit,
                          "bg-blue-500": !isNearLimit && !isOverLimit,
                        },
                      )}
                      style={{
                        width: `${Math.min(usagePercent, 100)}%`,
                      }}
                    />
                  </div>

                  {!isUnlimited && totalCreditsNum > 0 && (
                    <div className="flex items-center justify-end pt-0.5 text-xs">
                      <span
                        className={cn("font-medium", {
                          "text-red-400": remainingCredits <= 0,
                          "text-zinc-400": remainingCredits > 0,
                        })}>
                        {remainingCredits.toLocaleString()} remaining
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
      </div>
    </div>
  );
};

export default CreditsUsageOverview;

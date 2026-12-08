import React, { useState, useEffect, useRef } from "react";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { ExternalLink, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/client/utils/cn";
import {
  genericStatus,
  OrganizationWithAccountFitAnalysis,
} from "@reachpilot-ai/db";
import { useQueryClient } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";

type CompanyCardProps = {
  company: OrganizationWithAccountFitAnalysis;
};

function CompanyCard({ company }: CompanyCardProps) {
  const [showDetails, setShowDetails] = useState(false);

  if (!company.account_fit_analysis) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700">
        <div className="flex items-center gap-3">
          <h4 className="font-medium">{company.name}</h4>
          {company.website_url && (
            <a
              href={company.website_url}
              target="_blank"
              rel="noopener noreferrer">
              <span className="text-xs text-zinc-500">
                {company.website_url}
              </span>
              <ExternalLink className="ml-1.5 inline h-3 w-3 text-zinc-500" />
            </a>
          )}
        </div>
      </div>
    );
  }

  const getScoreBasedClass = () => {
    if (!company.account_fit_analysis) {
      return "";
    }

    if (company.account_fit_analysis.status !== genericStatus.Values.Success) {
      return "border-zinc-700 text-xs font-normal";
    }

    const score = company.account_fit_analysis.score;
    if (score >= 50) {
      return "border-[#60a5fa] bg-[#2563eb]/20 text-[#60a5fa] font-medium";
    }
    return "border-zinc-600 bg-zinc-800/50 text-zinc-400 font-medium";
  };

  return (
    <div className="flex flex-col gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <h4 className="font-medium">{company.name}</h4>
          {company.website_url && (
            <a
              href={company.website_url}
              target="_blank"
              rel="noopener noreferrer">
              <span className="text-xs text-zinc-500">
                {company.website_url}
              </span>
              <ExternalLink className="ml-1.5 inline h-3 w-3 text-zinc-500" />
            </a>
          )}
          {company.account_fit_analysis.status ===
          genericStatus.Values.Error ? (
            <Badge
              variant="outline"
              className="border-red-700/30 text-xs font-normal text-red-500">
              Analysis failed
            </Badge>
          ) : company.account_fit_analysis.status ===
            genericStatus.Values.Loading ? (
            <Badge
              variant="outline"
              className="border-zinc-700 text-xs font-normal">
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
                Analyzing account fit
              </div>
            </Badge>
          ) : (
            <Badge
              variant="outline"
              className={cn(
                "rounded-full border-zinc-700 text-xs font-normal",
                getScoreBasedClass(),
              )}>
              {company.account_fit_analysis.status ===
                genericStatus.Values.Success &&
                `${company.account_fit_analysis.score}% Match`}
            </Badge>
          )}
        </div>

        {company.account_fit_analysis.status ===
          genericStatus.Values.Success && (
          <Button
            variant="ghost"
            size="sm"
            className="h-8 w-8 p-0"
            onClick={() => setShowDetails(!showDetails)}>
            {showDetails ? (
              <ChevronUp className="h-4 w-4 text-zinc-400" />
            ) : (
              <ChevronDown className="h-4 w-4 text-zinc-400" />
            )}
          </Button>
        )}
      </div>

      {company.account_fit_analysis.status === genericStatus.Values.Success && (
        <>
          {/* Always show a condensed version of the description */}
          {!showDetails && (
            <div className="text-sm text-zinc-400">
              {company.account_fit_analysis.description.split(".")[0].trim() +
                "."}
            </div>
          )}

          {/* Show full details when expanded */}
          {showDetails && (
            <div className="flex flex-col gap-3">
              <div>
                <h4 className="mb-1 text-sm font-medium text-zinc-200">
                  About
                </h4>
                <p className="text-sm text-zinc-400">
                  {company.account_fit_analysis.description}
                </p>
              </div>

              <div>
                <h4 className="mb-1 text-sm font-medium text-zinc-200">
                  Why This Company Matches
                </h4>
                <div className="flex flex-col gap-1.5">
                  {company.account_fit_analysis.signals_matched.map(
                    (signal, index) => (
                      <div
                        key={index}
                        className="flex gap-2 text-sm text-zinc-300">
                        <div className="mt-1 shrink-0">•</div>
                        <div>{signal}</div>
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

type AccountFitResultsProps = {
  companies: OrganizationWithAccountFitAnalysis[];
};

export function AccountFitResults({ companies }: AccountFitResultsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const queryClient = useQueryClient();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const {
    data: { campaign },
  } = useCampaignCreationContext();

  // Set up polling to refresh data while companies are still being analyzed
  useEffect(() => {
    const hasCompaniesStillLoading = companies.some(
      (company) =>
        company.account_fit_analysis?.status === genericStatus.Values.Loading,
    );

    if (hasCompaniesStillLoading) {
      // Function to poll for updates
      const pollForUpdates = async () => {
        // Refresh the campaign data
        await queryClient.invalidateQueries({
          queryKey: campaignApi.single(campaign.id).queryKey,
        });
      };

      // Start polling every 8 seconds
      pollingIntervalRef.current = setInterval(pollForUpdates, 8000);

      // Cleanup on unmount or when done polling
      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    } else {
      // Clean up interval if no companies are still loading
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  }, [companies, campaign.id, queryClient]);

  // Sort companies:
  // 1. Companies with successful analysis and high fit score (≥50%) at the top
  // 2. Companies with successful analysis but lower fit score (<50%) in the middle
  // 3. Companies with errors or loading or no analysis at the bottom
  const sortedCompanies = [...companies].sort((a, b) => {
    // Helper to determine sorting priority based on company status
    const getCompanyPriority = (
      company: OrganizationWithAccountFitAnalysis,
    ): number => {
      if (!company.account_fit_analysis) {
        return 3; // No analysis, low priority
      }

      if (company.account_fit_analysis.status === genericStatus.Values.Error) {
        return 4; // Error, lowest priority
      }

      if (
        company.account_fit_analysis.status === genericStatus.Values.Loading
      ) {
        return 2; // Loading, medium-low priority
      }

      if (
        company.account_fit_analysis.status === genericStatus.Values.Success
      ) {
        // Check score
        if (
          "score" in company.account_fit_analysis &&
          company.account_fit_analysis.score >= 50
        ) {
          return 0; // High score, highest priority
        } else {
          return 1; // Low score, high-medium priority
        }
      }

      return 3; // Default fallback
    };

    const priorityA = getCompanyPriority(a);
    const priorityB = getCompanyPriority(b);

    // First sort by priority
    if (priorityA !== priorityB) {
      return priorityA - priorityB;
    }

    // If both have the same priority and are success with scores, sort by score (highest first)
    if (priorityA === 0 || priorityA === 1) {
      const scoreA =
        a.account_fit_analysis?.status === genericStatus.Values.Success &&
        "score" in a.account_fit_analysis
          ? a.account_fit_analysis.score
          : 0;
      const scoreB =
        b.account_fit_analysis?.status === genericStatus.Values.Success &&
        "score" in b.account_fit_analysis
          ? b.account_fit_analysis.score
          : 0;
      return scoreB - scoreA;
    }

    // Default to sorting by name
    return a.name.localeCompare(b.name);
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentCompanies = sortedCompanies.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedCompanies.length / itemsPerPage);

  const hasAnalysis = companies.some(
    (company) =>
      company.account_fit_analysis?.status === genericStatus.Values.Success,
  );

  // Helper function to count companies with score >= 50
  const getHighScoreCount = () => {
    if (!hasAnalysis) {
      return "-";
    }

    return companies.filter(
      (company) =>
        company.account_fit_analysis?.status === genericStatus.Values.Success &&
        "score" in company.account_fit_analysis &&
        company.account_fit_analysis.score >= 50,
    ).length;
  };

  const getAnalyzedCount = () => {
    if (!hasAnalysis) {
      return "-";
    }

    return companies.filter(
      (company) =>
        company.account_fit_analysis?.status === genericStatus.Values.Success,
    ).length;
  };

  const _areAllCompaniesAnalyzed =
    hasAnalysis &&
    !companies.some(
      (company) =>
        company.account_fit_analysis &&
        company.account_fit_analysis.status !== genericStatus.Values.Success,
    );

  // Function to manually trigger a refresh
  const _handleRefresh = async () => {
    await queryClient.invalidateQueries({
      queryKey: campaignApi.single(campaign.id).queryKey,
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="relative isolate rounded-lg border border-white/5 bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] p-6 shadow-[0_15px_35px_rgba(0,0,0,0.9)] backdrop-blur-[10px]">
        <div className="mb-4">
          <h2 className="text-xl font-semibold text-white">Preview Results</h2>
          <p className="text-sm text-zinc-400">
            Here are some of your best matches
          </p>
        </div>

        <div className="space-y-4">
          {currentCompanies.map((company) => (
            <CompanyCard key={company.id} company={company} />
          ))}
        </div>

        {totalPages > 1 && (
          <div className="mt-6 flex justify-center">
            <div className="flex gap-2">
              <Button
                size="sm"
                variant="outline"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}>
                Previous
              </Button>
              <div className="flex items-center gap-1 px-2 text-sm text-zinc-400">
                <span>Page</span>
                <span className="font-medium text-white">{currentPage}</span>
                <span>of</span>
                <span className="font-medium text-white">{totalPages}</span>
              </div>
              <Button
                size="sm"
                variant="outline"
                onClick={() =>
                  setCurrentPage(Math.min(totalPages, currentPage + 1))
                }
                disabled={currentPage === totalPages}>
                Next
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-3 gap-4">
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="text-sm font-medium text-zinc-500">
            Total Companies
          </div>
          <div className="mt-1 text-2xl font-semibold text-white">
            {companies.length}
          </div>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900/50 p-4">
          <div className="text-sm font-medium text-zinc-500">Analyzed</div>
          <div className="mt-1 text-2xl font-semibold text-white">
            {getAnalyzedCount()}
          </div>
        </div>
        <div className="rounded-lg border border-[#60a5fa]/30 bg-[#2563eb]/10 p-4">
          <div className="text-sm font-medium text-[#60a5fa]/80">
            High Match (≥50%)
          </div>
          <div className="mt-1 text-2xl font-semibold text-[#60a5fa]">
            {getHighScoreCount()}
          </div>
        </div>
      </div>
    </div>
  );
}

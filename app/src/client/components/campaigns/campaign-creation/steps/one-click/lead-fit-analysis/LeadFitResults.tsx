import React, { useState, useRef, useEffect } from "react";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { Loader2, Flag, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/client/utils/cn";
import { genericStatus } from "@reachpilot-ai/db";
import { useQueryClient } from "@tanstack/react-query";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { campaignApi } from "@/client/api/query-keys/campaign";

type LeadWithFitAnalysis = {
  id: string;
  name: string;
  email?: string | null;
  title?: string | null;
  company_name?: string;
  photo_url?: string;
  lead_fit_analysis?: {
    status: (typeof genericStatus.Values)[keyof typeof genericStatus.Values];
    score?: number;
    description?: string;
    signals_matched?: string[];
    state?: string;
    error_message?: string;
  };
};

type LeadCardProps = {
  lead: LeadWithFitAnalysis;
  totalSignals?: number;
};

function LeadCard({ lead, totalSignals }: LeadCardProps) {
  if (!lead.lead_fit_analysis) {
    return (
      <div className="flex flex-col gap-4 rounded-lg border border-zinc-800 bg-zinc-900/50 p-4 hover:border-zinc-700">
        <div className="flex items-center gap-3">
          {lead.photo_url && (
            <img
              src={lead.photo_url}
              alt={lead.name}
              className="h-10 w-10 rounded-full object-cover"
            />
          )}
          <div>
            <h4 className="font-medium">{lead.name}</h4>
            {lead.title && (
              <span className="text-xs text-zinc-500">{lead.title}</span>
            )}
            {lead.company_name && (
              <span className="text-xs text-zinc-500">
                {" "}
                at {lead.company_name}
              </span>
            )}
          </div>
        </div>
      </div>
    );
  }

  const getScoreBasedClass = () => {
    if (!lead.lead_fit_analysis) {
      return "";
    }

    if (lead.lead_fit_analysis.status !== genericStatus.Values.Success) {
      return "border-zinc-700 text-xs font-normal";
    }

    const score = lead.lead_fit_analysis.score;
    if (score && score >= 50) {
      return "border-[#2563eb]/30 text-[#2563eb]";
    }
    return "border-orange-500/30 text-orange-500";
  };

  const getSignalMatchColor = () => {
    if (!lead.lead_fit_analysis) {
      return "";
    }

    if (
      lead.lead_fit_analysis.status !== genericStatus.Values.Success ||
      !lead.lead_fit_analysis.signals_matched ||
      lead.lead_fit_analysis.signals_matched.length === 0
    ) {
      return "text-zinc-500";
    }

    const score = lead.lead_fit_analysis.score;
    if (score && score >= 50) {
      return "text-[#2563eb]";
    }
    return "text-orange-500";
  };

  const isFitLead =
    lead.lead_fit_analysis.status === genericStatus.Values.Success &&
    lead.lead_fit_analysis.score &&
    lead.lead_fit_analysis.score >= 50;

  return (
    <div
      className={cn(
        "flex flex-col gap-4 rounded-lg border p-4 hover:border-zinc-700",
        isFitLead
          ? "border-zinc-800 bg-zinc-900/50"
          : "border-zinc-800 bg-zinc-900/30",
      )}>
      <div className="flex items-center gap-2">
        {lead.photo_url && (
          <img
            src={lead.photo_url}
            alt={lead.name}
            className="mr-2 h-10 w-10 rounded-full object-cover"
          />
        )}
        <div className="flex-1">
          <h4 className="font-medium">{lead?.name}</h4>

          {lead?.title && (
            <span className="text-xs text-zinc-500">{lead?.title}</span>
          )}
          <div className="flex flex-wrap items-center gap-1">
            {lead?.company_name && (
              <span className="text-xs text-zinc-500">
                {lead?.company_name}
              </span>
            )}
          </div>
        </div>
        {lead.lead_fit_analysis.status === genericStatus.Values.Error ? (
          <Badge
            variant="outline"
            className="border-red-700/30 text-xs font-normal text-red-500">
            {lead.lead_fit_analysis.error_message ||
              lead.lead_fit_analysis.description ||
              "Analysis failed"}
          </Badge>
        ) : lead.lead_fit_analysis.status === genericStatus.Values.Loading ? (
          <Badge
            variant="outline"
            className="border-zinc-700 text-xs font-normal">
            <div className="flex items-center gap-2">
              <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
              {lead.lead_fit_analysis.state === "analyzing"
                ? "Analyzing lead..."
                : "Waiting..."}
            </div>
          </Badge>
        ) : (
          <div className="flex items-center gap-2">
            {!!isFitLead && <Flag className="h-4 w-4 text-[#2563eb]" />}
            {!isFitLead &&
              lead.lead_fit_analysis.status ===
                genericStatus.Values.Success && (
                <AlertTriangle className="h-4 w-4 text-orange-500" />
              )}
            <Badge
              variant="outline"
              className={cn(
                "rounded-full border-zinc-700 text-xs font-normal",
                getScoreBasedClass(),
              )}>
              {lead.lead_fit_analysis.status === genericStatus.Values.Success &&
                lead.lead_fit_analysis.score &&
                `${lead.lead_fit_analysis.score}% Match`}
            </Badge>
          </div>
        )}
      </div>

      {lead.lead_fit_analysis.status === genericStatus.Values.Success && (
        <div className="flex flex-col gap-2">
          <p className="text-sm text-zinc-400">
            {lead.lead_fit_analysis.description}
          </p>

          <div className="mt-1.5 inline-flex w-fit items-center rounded bg-zinc-800/70 px-2 py-1">
            <span className="text-sm">
              <span className={cn("font-semibold", getSignalMatchColor())}>
                {lead.lead_fit_analysis.signals_matched?.length || 0}
              </span>
              <span className="text-zinc-400"> of </span>
              <span className="text-zinc-300">{totalSignals}</span>
              <span className="text-zinc-400"> criteria matched</span>
            </span>
          </div>
        </div>
      )}
    </div>
  );
}

type LeadFitResultsProps = {
  leads: LeadWithFitAnalysis[];
  totalSignals?: number;
  isLoading?: boolean;
};

export function LeadFitResults({
  leads,
  totalSignals,
  isLoading = false,
}: LeadFitResultsProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const resultsContainerRef = useRef<HTMLDivElement>(null);
  const queryClient = useQueryClient();
  const {
    data: { campaign },
  } = useCampaignCreationContext();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Set up polling to refresh data while leads are still being analyzed
  useEffect(() => {
    const hasLeadsStillLoading = leads.some(
      (lead) => lead.lead_fit_analysis?.status === genericStatus.Values.Loading,
    );

    if (isLoading || hasLeadsStillLoading) {
      // Function to poll for updates
      const pollForUpdates = async () => {
        // Refresh the campaign data
        await queryClient.invalidateQueries({
          queryKey: campaignApi.single(campaign.id).queryKey,
        });
      };

      // Run immediately first, then start polling every 5 seconds
      pollForUpdates();
      pollingIntervalRef.current = setInterval(pollForUpdates, 5000);

      // Cleanup on unmount or when done polling
      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    } else {
      // Clean up interval if no leads are still loading
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  }, [leads, campaign.id, queryClient, isLoading]);

  // Sort leads so "fit" leads (>=50%) appear first
  const sortedLeads = [...leads].sort((a, b) => {
    const aScore =
      a.lead_fit_analysis?.status === genericStatus.Values.Success
        ? a.lead_fit_analysis.score || 0
        : -1;
    const bScore =
      b.lead_fit_analysis?.status === genericStatus.Values.Success
        ? b.lead_fit_analysis.score || 0
        : -1;

    return bScore - aScore; // Descending order
  });

  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentLeads = sortedLeads.slice(startIndex, endIndex);
  const totalPages = Math.ceil(sortedLeads.length / itemsPerPage);

  const hasAnalysis = leads.some((lead) => !!lead.lead_fit_analysis);

  // Helper function to count leads with score >= 50
  const getHighScoreCount = () => {
    if (!hasAnalysis) {
      return "-";
    }

    return leads.filter(
      (lead) =>
        lead.lead_fit_analysis?.status === genericStatus.Values.Success &&
        lead.lead_fit_analysis.score &&
        lead.lead_fit_analysis.score >= 50,
    ).length;
  };

  const getAnalyzedCount = () => {
    if (!hasAnalysis) {
      return "-";
    }

    return leads.filter(
      (lead) => lead.lead_fit_analysis?.status === genericStatus.Values.Success,
    ).length;
  };

  const areAllLeadsAnalyzed =
    hasAnalysis &&
    !leads.some(
      (lead) =>
        lead.lead_fit_analysis &&
        lead.lead_fit_analysis.status === genericStatus.Values.Loading,
    );

  // Function to handle page changes and scroll to top
  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    // Scroll to the top of the container
    if (resultsContainerRef.current) {
      resultsContainerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Function to manually trigger a refresh
  const handleRefresh = async () => {
    try {
      // Show a loading state for the refresh
      const refreshButton = document.getElementById("refresh-button");
      if (refreshButton) {
        refreshButton.setAttribute("disabled", "true");
      }

      // Refresh the campaign data
      await queryClient.invalidateQueries({
        queryKey: campaignApi.single(campaign.id).queryKey,
      });

      // Re-enable the button after refresh
      if (refreshButton) {
        refreshButton.removeAttribute("disabled");
      }
    } catch (_error) {
      // Log the error silently without using console.error

      // Re-enable the button if there's an error
      const refreshButton = document.getElementById("refresh-button");
      if (refreshButton) {
        refreshButton.removeAttribute("disabled");
      }
    }
  };

  return (
    <div
      ref={resultsContainerRef}
      className="h-fit basis-3/5 space-y-6 rounded-lg">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <h3 className="text-lg font-medium">Preview Results</h3>
            <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4 shadow-sm">
              <div className="flex items-start gap-3">
                <div className="rounded-full bg-blue-500/10 p-1">
                  <Info className="h-4 w-4 text-blue-400" />
                </div>
                <div>
                  <p className="text-sm text-blue-300/80">
                    This preview shows just a few high-fit leads. Your campaign
                    will reach many more qualified matches once it launches.
                  </p>
                </div>
              </div>
            </div>

            <p className="text-sm text-zinc-400">
              {hasAnalysis
                ? "Here are some of your best matches"
                : "Leads matching your profile criteria"}
            </p>
          </div>
          {isLoading ||
            (hasAnalysis &&
              (areAllLeadsAnalyzed ? (
                <Badge
                  variant="outline"
                  className="border-[#2563eb]/30 text-[#2563eb]">
                  Analysis Complete
                </Badge>
              ) : (
                <Badge
                  variant="outline"
                  className="border-zinc-700 text-xs font-normal text-zinc-300">
                  <Loader2 className="mr-2 h-3 w-3 animate-spin text-blue-400" />
                  Analysis In Progress ({getAnalyzedCount()} of {leads.length})
                </Badge>
              )))}
        </div>
        <div className="rounded-lg border border-zinc-800 bg-zinc-900 p-4">
          <div className="relative z-10 flex items-center gap-6">
            <div className="space-y-1">
              <div className="text-sm text-zinc-400">Leads Found</div>
              <div className="text-2xl font-semibold">{leads.length}</div>
            </div>

            {hasAnalysis && (
              <>
                <div className="space-y-1">
                  <div className="text-sm text-zinc-400">Leads Analyzed</div>
                  <div className="text-2xl font-semibold">
                    {getAnalyzedCount()}
                  </div>
                </div>
                <div className="space-y-1">
                  <div className="text-sm text-zinc-400">Matches &gt;50%</div>
                  <div className="text-2xl font-semibold text-[#2563eb]">
                    {getHighScoreCount()}
                  </div>
                </div>
              </>
            )}

            {(isLoading || !areAllLeadsAnalyzed) && (
              <div className="ml-auto">
                <Button
                  id="refresh-button"
                  onClick={handleRefresh}
                  variant="outline"
                  size="sm"
                  className="border-zinc-700 text-zinc-400 hover:bg-zinc-800">
                  <Loader2 className="mr-2 h-3 w-3 animate-spin text-blue-400" />
                  Refresh ({getAnalyzedCount()} of {leads.length} Analyzed)
                </Button>
              </div>
            )}
          </div>
        </div>

        <div className="grid gap-3">
          {leads.length === 0 && isLoading ? (
            <div className="flex flex-col items-center justify-center p-6 text-center">
              <Loader2 className="mb-2 h-6 w-6 animate-spin text-blue-400" />
              <p className="text-sm text-zinc-400">
                Loading leads from Buyer Persona...
              </p>
            </div>
          ) : (
            currentLeads.map((lead) => (
              <LeadCard key={lead.id} lead={lead} totalSignals={totalSignals} />
            ))
          )}
        </div>

        {leads.length === 0 && !isLoading && (
          <div className="flex flex-col items-center justify-center rounded-lg border border-zinc-800 p-6 text-center">
            <p className="text-sm text-zinc-400">
              No leads found. Please make sure you have defined buyer personas
              in the previous step.
            </p>
          </div>
        )}

        {totalPages > 1 && leads.length > 0 && (
          <div className="flex items-center justify-center gap-1">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}>
              Previous
            </Button>

            {/* Compact pagination that shows limited page buttons */}
            {(() => {
              // Define max visible page buttons
              const maxVisibleButtons = 5;
              const pages = [];

              // Always show first page
              pages.push(
                <Button
                  type="button"
                  key={1}
                  variant={currentPage === 1 ? "default" : "ghost"}
                  size="sm"
                  onClick={() => handlePageChange(1)}>
                  1
                </Button>,
              );

              // Add ellipsis if needed
              if (currentPage > 3) {
                pages.push(
                  <span key="ellipsis-start" className="px-1 text-zinc-500">
                    ...
                  </span>,
                );
              }

              // Calculate range around current page
              const rangeStart = Math.max(
                2,
                currentPage > 3 ? currentPage - 1 : 2,
              );
              const rangeEnd = Math.min(
                rangeStart +
                  maxVisibleButtons -
                  (currentPage > 3 ? 3 : 2) -
                  (currentPage < totalPages - 2 ? 2 : 1),
                totalPages - 1,
              );

              // Add pages around current page
              for (let i = rangeStart; i <= rangeEnd; i++) {
                if (i !== 1 && i !== totalPages) {
                  pages.push(
                    <Button
                      type="button"
                      key={i}
                      variant={currentPage === i ? "default" : "ghost"}
                      size="sm"
                      onClick={() => handlePageChange(i)}>
                      {i}
                    </Button>,
                  );
                }
              }

              // Add ellipsis if needed
              if (currentPage < totalPages - 2) {
                pages.push(
                  <span key="ellipsis-end" className="px-1 text-zinc-500">
                    ...
                  </span>,
                );
              }

              // Always show last page if there is more than one page
              if (totalPages > 1) {
                pages.push(
                  <Button
                    type="button"
                    key={totalPages}
                    variant={currentPage === totalPages ? "default" : "ghost"}
                    size="sm"
                    onClick={() => handlePageChange(totalPages)}>
                    {totalPages}
                  </Button>,
                );
              }

              return pages;
            })()}

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                handlePageChange(Math.min(totalPages, currentPage + 1))
              }
              disabled={currentPage === totalPages}>
              Next
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

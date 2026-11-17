"use client";

import React, { useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import LinkedInStatsChart from "@/client/components/analytics/LinkedInStatsChart";
// import dayjs from "dayjs"; // Currently unused
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { Button } from "@/client/components/ui/button";
import { Calendar, ChevronDown } from "lucide-react";
import liApiClient from "@/client/services/api/linkedinAPIClient";
import { linkedinStatsResponse } from "@/types/linkedin";

// Interface for LinkedIn campaign stats response
interface LinkedInCampaignStatsResponse {
  message: string;
  granularStats: Array<{
    date: string;
    connectionsSent: number;
    connectionsAccepted: number;
    messagesSent: number;
    repliesReceived: number;
  }>;
}

// Transform campaign stats to match linkedinStatsResponse format
const transformCampaignStats = (
  campaignStats: LinkedInCampaignStatsResponse,
): linkedinStatsResponse => {
  if (!campaignStats?.granularStats) {
    return {
      message: "No campaign data available",
      granularStats: [],
    };
  }

  return {
    message: campaignStats.message || "Campaign stats loaded successfully",
    granularStats: campaignStats.granularStats,
  };
};

interface LinkedInCampaignChartProps {
  campaignId: string;
  workspaceId: string;
}

export const LinkedInCampaignChart: React.FC<LinkedInCampaignChartProps> = ({
  campaignId,
  workspaceId,
}) => {
  // State for LinkedIn stats filter
  const [filter, setFilter] = useState<string>("last7days");
  const [filterLabel, setFilterLabel] = useState<string>("Last 7 Days");

  const applyFilter = useCallback((filter: string, label: string) => {
    setFilter(filter);
    setFilterLabel(label);
  }, []);

  // LinkedIn stats API call for specific campaign
  const {
    data: dataForLinkedinChart,
    isLoading: isLinkedinLoading,
    error: linkedinError,
    refetch: refetchLinkedinData,
  } = useQuery<LinkedInCampaignStatsResponse>({
    queryKey: ["linkedin-campaign-stats", campaignId, workspaceId, filter],
    queryFn: async () => {
      const response = await liApiClient.get(
        `/v1/campaigns/stats/prospect-based/workspace/${workspaceId}/campaign/${campaignId}?filter=${filter}`,
      );
      // Ensure we always return a valid object structure
      const data = (response as LinkedInCampaignStatsResponse) || response;
      return data as LinkedInCampaignStatsResponse;
    },
    enabled: !!campaignId && !!workspaceId,
    refetchInterval: 30000000,
    refetchIntervalInBackground: false,
    refetchOnWindowFocus: false,
    gcTime: 0, // Don't cache the data
  });

  return (
    <div className="mx-8 px-6">
      <div className="mb-3">
        <div className="mb-4 flex items-start justify-between">
          <div>
            <h2 className="mb-2 text-xl font-semibold text-white">
              LinkedIn Campaign Metrics Dashboard
            </h2>
            <p className="max-w-2xl text-sm text-zinc-400">
              Track your LinkedIn campaign performance over time.
            </p>
          </div>
          <div className="flex items-center space-x-3">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  className="flex h-auto min-w-36 items-center justify-between gap-0 rounded-full border border-zinc-800 bg-zinc-900 px-4 py-1.5 text-xs text-white hover:bg-zinc-900 hover:text-white focus-visible:shadow-none">
                  <Calendar className="mr-2 h-3.5 w-3.5 text-zinc-400" />
                  {filterLabel}
                  <ChevronDown className="ml-2 h-3.5 w-3.5 text-zinc-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="z-50 mt-1 w-full min-w-36 rounded-lg border border-zinc-800 bg-zinc-900 px-0 shadow-lg">
                {[
                  { id: "last7days", label: "Last 7 Days" },
                  { id: "last30days", label: "Last 30 Days" },
                  { id: "last3months", label: "Last 3 Months" },
                  { id: "last6months", label: "Last 6 Months" },
                  { id: "thisyear", label: "This Year" },
                ].map(({ id, label }) => (
                  <DropdownMenuItem
                    className={`w-full cursor-pointer rounded-none px-4 py-2 text-left text-xs text-zinc-400 hover:!bg-zinc-800 hover:!text-zinc-400 ${
                      filter === id
                        ? "!bg-zinc-800 !text-white hover:!text-white"
                        : ""
                    }`}
                    key={id}
                    onClick={() => applyFilter(id, label)}>
                    {label}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      <LinkedInStatsChart
        filter={filter}
        data={
          dataForLinkedinChart
            ? transformCampaignStats(dataForLinkedinChart)
            : undefined
        }
        isLoading={isLinkedinLoading}
        error={linkedinError}
        onRetry={refetchLinkedinData}
      />
    </div>
  );
};

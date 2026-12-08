import React, { useEffect, useRef, useState } from "react";
import { Search } from "lucide-react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Button } from "@/client/components/ui/button";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useQueryClient } from "@tanstack/react-query";

export function AccountSearchAnalysisLoading() {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const {
    data: { campaign },
  } = useCampaignCreationContext();
  const queryClient = useQueryClient();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Set up a polling mechanism to refresh data periodically
  useEffect(() => {
    // Function to poll for updates
    const pollForUpdates = async () => {
      // Refresh the campaign data
      await queryClient.invalidateQueries({
        queryKey: campaignApi.single(campaign.id).queryKey,
      });
    };

    // Start polling every 10 seconds
    pollingIntervalRef.current = setInterval(pollForUpdates, 10000);

    // Cleanup on unmount or when moving away from this screen
    return () => {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    };
  }, [campaign.id, queryClient]);

  // Function to manually trigger a refresh
  const handleRefresh = async () => {
    setIsRefreshing(true);
    await queryClient.invalidateQueries({
      queryKey: campaignApi.single(campaign.id).queryKey,
    });
    setIsRefreshing(false);
  };

  return (
    <div className="relative isolate flex min-h-[500px] flex-col items-center justify-center rounded-lg border border-blue-800/20 bg-gradient-to-br from-zinc-900/95 via-zinc-800/80 to-zinc-900/90 p-8 shadow-lg shadow-black/30 backdrop-blur-[10px]">
      <div className="pointer-events-none absolute inset-0 rounded-lg bg-gradient-to-t from-transparent via-blue-950/5 to-blue-900/5 opacity-70"></div>

      {/* Loading animation */}
      <div className="relative z-10 mb-6 flex flex-col items-center">
        <div className="relative mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-blue-950/40 shadow-inner shadow-blue-950/60">
          <Search className="h-10 w-10 text-blue-400" />
          <div className="absolute -inset-2 animate-pulse rounded-full border-4 border-blue-600/20"></div>
          <div className="absolute inset-0 animate-ping rounded-full border border-blue-400/20"></div>
        </div>

        <h3 className="mb-3 text-center text-2xl font-medium text-white">
          Finding Similar Companies
        </h3>
        <p className="mb-6 max-w-md text-center text-zinc-400">
          This process may take a few minutes to an hour. Feel free to come back
          later.
        </p>

        <Button
          disabled={isRefreshing}
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          className="mt-4 border-blue-700/30 bg-blue-900/20 text-blue-300 hover:border-blue-600/30 hover:bg-blue-800/30">
          {isRefreshing ? "Refreshing..." : "Refresh Status"}
        </Button>
      </div>
    </div>
  );
}

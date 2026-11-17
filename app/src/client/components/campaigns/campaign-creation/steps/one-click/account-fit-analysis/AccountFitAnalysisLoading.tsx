import React, { useEffect, useRef } from "react";
import { Loader2, Search } from "lucide-react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Button } from "@/client/components/ui/button";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useQueryClient } from "@tanstack/react-query";

export function AccountFitAnalysisLoading() {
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
    await queryClient.invalidateQueries({
      queryKey: campaignApi.single(campaign.id).queryKey,
    });
  };

  return (
    <div className="h-fit flex-1 space-y-6 rounded-lg bg-zinc-900 p-8">
      <div className="relative z-10 mb-4 flex items-center gap-4">
        <div className="icon-container-glow icon-container-emerald flex h-10 w-10 items-center justify-center rounded-full">
          <Search className="h-5 w-5 text-[#006239]" />
        </div>
        <div>
          <h3 className="text-lg font-medium">Researching Accounts</h3>
          <p className="text-sm text-zinc-400">
            We're analyzing company data and buying signals across sources
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3 border-t border-zinc-800 pt-4 text-sm text-zinc-500">
        <div className="flex items-center gap-2">
          <Loader2 className="h-3 w-3 animate-spin text-blue-400" />
          Checking company profiles
        </div>
        {campaign.account_fit_analysis &&
          campaign.account_fit_analysis.signals.length > 0 && (
            <>
              <span className="text-zinc-700">•</span>
              <div className="flex items-center gap-2">
                <Loader2 className="h-3 w-3 animate-spin text-emerald-400" />
                Analyzing signals
              </div>
            </>
          )}
      </div>

      <div className="mt-3 text-xs text-zinc-500">
        <p>
          This may take several hours to do deep research and find the right
          accounts.
        </p>
        <p className="mt-1">
          We'll display the preview results as soon as possible.
        </p>
      </div>

      <div className="flex justify-center pt-3">
        <Button
          onClick={handleRefresh}
          variant="outline"
          size="sm"
          className="mt-2 border-zinc-700 text-zinc-400 hover:bg-zinc-800">
          Refresh Status
        </Button>
      </div>
    </div>
  );
}

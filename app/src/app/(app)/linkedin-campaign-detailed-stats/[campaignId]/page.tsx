"use client";
import { useQuery } from "@tanstack/react-query";
import React from "react";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { mockLinkedInResponse } from "@/client/utils/mock";
import { LinkedInCampaignChart } from "@/client/components/campaigns/campaign-detailed-stats/LinkedInCampaignChart";
import { LinkedInCampaignTabs } from "@/client/components/campaigns/campaign-detailed-stats/LinkedInCampaignTabs";

interface LinkedInCampaignDetailedStatsPageProps {
  params: Promise<{
    campaignId: string;
  }>;
}
export default function LinkedInCampaignDetailedStatsPage({
  params,
}: LinkedInCampaignDetailedStatsPageProps) {
  const { campaignId } = React.use(params);

  const { data, isLoading, error } = useQuery({
    ...linkedinApi.getCampaignById(campaignId),
    select: (data) => {
      // Mock data logic remains
      if (campaignId !== "b0f7295f-7ce4-407d-a00a-2a56940691af") {
        return data;
      }
      return { campaign: { campaign: mockLinkedInResponse.campaigns[0] } };
    },
  });

  const campaignData = data?.campaign?.campaign;
  const workspaceId = campaignData?.current_workspace_id;

  if (isLoading) {
    return (
      <div className="mx-auto pb-24">
        <div className="mx-auto w-[80%] max-w-7xl px-5">
          <div className="flex items-center justify-center py-20">
            <div className="text-center">
              <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
              <p className="text-zinc-400">Loading campaign details...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return <div>Error loading campaign details.</div>;
  }

  if (!campaignData) {
    return (
      <div className="flex flex-col items-center justify-center py-16">
        <h1 className="mb-4 text-3xl font-bold text-red-500">
          Campaign not found
        </h1>
        <p className="text-zinc-400">
          The LinkedIn campaign you are looking for does not exist or could not
          be loaded.
        </p>
      </div>
    );
  }

  return (
    <div className="mx-auto pb-24">
      <TitleHeader
        title={`Linkedin Campaign Analytics: ${campaignData.campaignName}`}
        subtext="Detailed campaign performance and workflow statistics"
        className="!bg-opacity-10 backdrop-blur-sm"
        isLine={false}
        titleClassName="text-gradient-up"
        subtextClassName="text-white"
      />

      {/* LinkedIn Chart Component - Separate from tabs */}
      {workspaceId && (
        <LinkedInCampaignChart
          campaignId={campaignData._id}
          workspaceId={workspaceId}
        />
      )}

      {/* LinkedIn Tabs Component - Separate from chart */}
      <LinkedInCampaignTabs
        campaignId={campaignId}
        campaignData={campaignData}
      />
    </div>
  );
}

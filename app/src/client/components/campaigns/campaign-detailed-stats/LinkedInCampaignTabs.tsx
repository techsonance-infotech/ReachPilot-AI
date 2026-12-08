"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { CampaignDetailedStatsLinkedIn } from "@/client/components/campaigns/campaign-detailed-stats/CampaignDetailedStatsLinkedIn";
import CampaignProgress from "@/client/components/campaigns/campaign-detailed-stats/CampaignProgress";
import { SkippedLeadsModal } from "@/client/components/campaigns/campaign-detailed-stats/SkippedLeadsModal";
import { cn } from "@/client/utils/cn";
import { PromptPerformance } from "@/client/components/campaigns/campaign-detailed-stats/PromptPerformance";
import { LinkedInCampaign } from "@/types/linkedin";
import { useRouter } from "next/navigation";
import { campaignApi } from "@/client/api/query-keys/campaign";

// Extract workflow types function
const extractWorkflowTypes = (
  workflowNode: Record<string, unknown>,
  types: Set<string> = new Set(),
): string[] => {
  if (!workflowNode || typeof workflowNode !== "object") {
    return Array.from(types);
  }

  if (workflowNode.type && typeof workflowNode.type === "string") {
    const excludedTypes = [
      "ai-response",
      "done",
      "end_of_sequence",
      "if_responded",
      "ai_reply",
    ];
    if (!excludedTypes.includes(workflowNode.type)) {
      types.add(workflowNode.type);
    }
  }

  if (workflowNode.yes && typeof workflowNode.yes === "object") {
    extractWorkflowTypes(workflowNode.yes as Record<string, unknown>, types);
  }

  if (workflowNode.no && typeof workflowNode.no === "object") {
    extractWorkflowTypes(workflowNode.no as Record<string, unknown>, types);
  }
  return Array.from(types);
};

interface LinkedInCampaignTabsProps {
  campaignId: string;
  campaignData: {
    workflowId?: string;
    current_workspace_id?: string;
    _id?: string;
    totalScheduledJobs?: number;
    completedProspect?: number;
    total_recipients?: number;
    skipped_action_count?: number;
    campaignName?: string;
    reachPilotCampaignId?: string;
  };
}

export const LinkedInCampaignTabs: React.FC<LinkedInCampaignTabsProps> = ({
  campaignId,
  campaignData,
}) => {
  // State to manage active tab
  const [activeTab, setActiveTab] = useState<"details" | "ab-test">("details");
  const [isSkippedModalOpen, setIsSkippedModalOpen] = useState(false);
  const router = useRouter();

  const { data: workflowData, isLoading: workflowDateLoading } = useQuery({
    ...linkedinApi.getWorkflowById((campaignData?.workflowId as string) || ""),
    enabled: !!campaignData?.workflowId,
  });

  const { data: campaignDetails } = useQuery({
    ...campaignApi.single(campaignData.reachPilotCampaignId || ""),
    enabled: !!campaignData.reachPilotCampaignId,
  });

  // Navigation functions for accounts, prospects, and messages
  const ACTION_TO_STATEMENT: Record<string, string> = {
    "Target Discovery": "All",
    Follow: "follow",
    "Like and comment": "interact",
    "Connection Requests": "Connect-sent",
    "Connections Accepted": "Connected",
    "Withdrawal Connection": "Connect-withdrawal",
    "Messages Sent": "1st-follow-up",
    "1st Follow-ups": "2nd-follow-up",
    "2nd Follow-ups": "3rd-follow-up",
    "3rd Follow-ups": "4th-follow-up",
    "Warm Responses": "Positive",
    "Cold Responses": "Negative",
    "Skipped Actions": "Skipped",
    Replies: "Replied",
    NotStarted: "NotStarted",
    InProgress: "InProgress",
    Completed: "Completed",
    Skipped: "Skipped",
  };

  const handleViewAccounts = (type: string) => {
    const statement = ACTION_TO_STATEMENT[type] || "All";

    router.push(
      `/lists/${campaignData?.reachPilotCampaignId}?type=CAMPAIGN&name=${campaignData.campaignName}&campaignType=${campaignDetails?.type}&statements=${statement}&page=0&page_size=20`,
    );
  };

  const handleViewProspects = (type: string) => {
    const statement = ACTION_TO_STATEMENT[type] || "All";

    router.push(
      `/lists/${campaignData?.reachPilotCampaignId}?type=CAMPAIGN&name=${campaignData.campaignName}&campaignType=${campaignDetails?.type}&statements=${statement}&page=0&page_size=20`,
    );
  };

  const handleViewSkippedDetails = () => {
    setIsSkippedModalOpen(true);
  };
  // Convert workflow types to the expected format dynamically
  const convertWorkflowTypes = (types: string[]): string[] => {
    const convertedTypes: string[] = [];
    let messageCounter = 0;
    let inmailCounter = 0;

    for (const type of types) {
      let convertedType = type;

      // Convert message types to the expected format
      if (type === "message") {
        messageCounter += 1;
        convertedType = `message-${messageCounter}`;
      }

      // Convert inmail types to the expected format
      if (type === "inmail") {
        inmailCounter += 1;
        convertedType = `inMail-message-${inmailCounter}`;
      }

      // Map other types to their API equivalents
      if (type === "like_post" || type === "like-post") {
        convertedType = "interact";
      }

      if (type === "endorse_skills") {
        convertedType = "endorse";
      }

      if (type === "send_invite") {
        convertedType = "connect";
      }

      if (type === "withdraw_invite") {
        convertedType = "withdraw";
      }

      if (type === "if_connected") {
        convertedType = "check-connection";
      }

      convertedTypes.push(convertedType);
    }

    return convertedTypes;
  };

  const rawWorkflowTypes = workflowData?.data?.rootStep
    ? extractWorkflowTypes(workflowData.data.rootStep)
    : [];

  const workflowTypes = convertWorkflowTypes(rawWorkflowTypes);

  const workspaceId = campaignData?.current_workspace_id;
  const LinkedinCampaignId = campaignData?._id;

  const {
    data: promptAnalyticsData,
    isLoading: promptAnalyticsLoading,
    error: promptAnalyticsError,
  } = useQuery({
    ...linkedinApi.getCampaignPromptAnalytics(
      LinkedinCampaignId || "",
      workspaceId || "",
    ),
    enabled: !!LinkedinCampaignId && !!workspaceId && activeTab === "ab-test",
  });

  return (
    <div className="m-8 p-6">
      <div className="mb-6">
        <div className="mb-4">
          <h2 className="mb-2 text-xl font-semibold text-white">
            Campaign Analysis
          </h2>
          <p className="max-w-3xl text-sm text-zinc-400">
            Deep dive into your campaign performance with detailed analytics and
            A/B testing results.
          </p>
        </div>

        {/* Tab Navigation - Matching Email Campaign Design */}
        <div className="">
          <nav
            className="inline-flex rounded-xl border border-zinc-600"
            aria-label="Tabs">
            <button
              onClick={() => setActiveTab("details")}
              className={cn(
                "whitespace-nowrap rounded-xl px-8 py-2 text-xs font-medium transition-colors",
                activeTab === "details"
                  ? "bg-zinc-800 text-blue-400 shadow"
                  : "text-zinc-400 hover:border-zinc-400 hover:text-zinc-200",
              )}>
              <div className="flex items-center space-x-2">
                <span>📊</span>
                <p className={cn("text-lg")}>Campaign Details</p>
              </div>
              <p className="mt-0.5 text-sm text-zinc-500">
                Workflow stats & performance
              </p>
            </button>

            <button
              onClick={() => setActiveTab("ab-test")}
              className={cn(
                "whitespace-nowrap rounded-xl px-8 py-2 text-xs font-medium transition-colors",
                activeTab === "ab-test"
                  ? "bg-zinc-800 text-blue-400 shadow"
                  : "text-zinc-400 hover:border-zinc-400 hover:text-zinc-200",
              )}>
              <div className="flex items-center space-x-2">
                <span>🧪</span>
                <p className="text-lg">A/B Test Analysis</p>
              </div>
              <p className="mt-0.5 text-sm text-zinc-500">Compare & optimize</p>
            </button>
          </nav>
        </div>
      </div>

      {/* Conditional Content Rendering with Fixed Height */}
      <div className="min-h-[600px]">
        {activeTab === "details" && (
          <>
            {workflowDateLoading ? (
              <div className="flex h-[500px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
                  <p className="text-lg text-zinc-400">
                    Loading Campaign Details...
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Please wait while we fetch your campaign data
                  </p>
                </div>
              </div>
            ) : (
              <>
                <div className="my-5">
                  <CampaignProgress
                    entered={campaignData.totalScheduledJobs || 0}
                    completed={campaignData.completedProspect || 0}
                    waiting={
                      (campaignData.total_recipients || 0) -
                      (campaignData.totalScheduledJobs || 0)
                    }
                    prospect={campaignData.total_recipients || 0}
                    campaignType="linkedin"
                    skipped={campaignData.skipped_action_count || 0}
                    onViewAccounts={handleViewAccounts}
                    onViewProspects={handleViewProspects}
                    onViewSkippedDetails={handleViewSkippedDetails}
                  />
                </div>
                {/* Campaign Workflow Steps Section */}
                <div className="mt-8 rounded-lg border border-zinc-800 p-6">
                  <div className="mb-6">
                    <h3 className="mb-2 text-xl font-semibold text-white">
                      Campaign Workflow Steps
                    </h3>
                    <p className="text-sm text-zinc-400">
                      Track how many prospects progress through each step of
                      your LinkedIn outreach sequence
                    </p>
                  </div>
                  <div>
                    <CampaignDetailedStatsLinkedIn
                      campaign={campaignData as unknown as LinkedInCampaign}
                      workflowTypes={workflowTypes}
                    />
                  </div>
                </div>
              </>
            )}
          </>
        )}

        {activeTab === "ab-test" && (
          <>
            {promptAnalyticsLoading ? (
              <div className="flex h-[500px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 h-12 w-12 animate-spin rounded-full border-4 border-zinc-300 border-t-white"></div>
                  <p className="text-lg text-zinc-400">
                    Loading A/B Test Analytics...
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Please wait while we fetch your campaign data
                  </p>
                </div>
              </div>
            ) : promptAnalyticsError ? (
              <div className="flex h-[500px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-red-300 border-t-red-500">
                    <span className="text-xl text-red-500">⚠️</span>
                  </div>
                  <p className="text-lg text-red-400">
                    Failed to load A/B Test data
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Please try refreshing the page
                  </p>
                </div>
              </div>
            ) : !workspaceId || !LinkedinCampaignId ? (
              <div className="flex h-[500px] items-center justify-center">
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full border-4 border-amber-300 border-t-amber-500">
                    <span className="text-xl text-amber-500">ℹ️</span>
                  </div>
                  <p className="text-lg text-amber-400">
                    Campaign data not available
                  </p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Please check your campaign configuration
                  </p>
                </div>
              </div>
            ) : (
              <PromptPerformance
                data={promptAnalyticsData}
                isLoading={promptAnalyticsLoading}
                error={promptAnalyticsError}
                campaignId={campaignId}
              />
            )}
          </>
        )}
      </div>
      
      {/* Skipped Leads Modal */}
      <SkippedLeadsModal
        isOpen={isSkippedModalOpen}
        onClose={() => setIsSkippedModalOpen(false)}
        campaignId={campaignData?.reachPilotCampaignId || ""}
      />
    </div>
  );
};

"use client";

import React, { useState } from "react";
import {
  EnhancedCampaignWithStats,
  isLinkedInCampaignType,
  CampaignType,
} from "@reachpilot-ai/db";
import {
  Target,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Eye,
  UserMinus,
  MousePointer,
  MessageSquare,
  Heart,
  Mail,
  Users,
  FileText,
  ArrowRight,
} from "lucide-react";

import { useRouter } from "next/navigation";
import CampaignProgress from "./CampaignProgress";
import { SkippedLeadsModal } from "./SkippedLeadsModal";
// import INTooltip from "@/client/components/common/INTooltip";

// Email step mappings for campaign workflow navigation
const EMAIL_STEP_MAP: Record<string, string> = {
  "1st Email": "1",
  "2nd Email": "2",
  "3rd Email": "3",
  "3+ Emails": "4",
};

const getEmailStepParam = (statTitle: string): string => {
  const emailNumber = EMAIL_STEP_MAP[statTitle];
  return emailNumber ? `&sequence=${emailNumber}` : "";
};

interface CampaignDetailedStatsProps {
  enhancedCampaignStats?: EnhancedCampaignWithStats;
  campaignId: string;
  campaignName: string;
  campaignType?: string;
}

interface WorkflowNodeProps {
  icon: React.ReactNode;
  title: string;
  accountValue: string | number;
  leadValue: string | number;
  accountDescription: string;
  leadDescription: string;
  accountPercentage?: string;
  leadPercentage?: string;
  variant?: "success" | "warning" | "error" | "default";
  onClick?: () => void;
  isClickable?: boolean;
  children?: React.ReactNode;
  tooltip?: string;
  showActionButtons?: boolean;
  onViewProspects?: () => void;
  onViewMessages?: () => void;
  onViewAccounts?: () => void;
  actionButtonText?: string;
}

const WorkflowNode: React.FC<WorkflowNodeProps> = ({
  icon,
  title,
  accountValue,
  leadValue,
  accountDescription,
  leadDescription,
  accountPercentage,
  leadPercentage,
  variant = "default",
  onClick,
  isClickable = false,
  children,
  tooltip,
  showActionButtons = false,
  onViewProspects,
  onViewMessages,
  onViewAccounts,
  actionButtonText: _actionButtonText,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "success":
        return "border-white/[0.05] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))]";
      case "warning":
        return "border-white/[0.04] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))]";
      case "error":
        return "border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))]";
      default:
        return "border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))]";
    }
  };

  const getIconClasses = () => {
    switch (variant) {
      case "success":
        return "text-blue-400";
      case "warning":
        return "text-yellow-400";
      case "error":
        return "text-red-400";
      default:
        return "text-blue-400";
    }
  };

  return (
    <div className="relative min-w-0 flex-1">
      <div
        className={`relative cursor-pointer overflow-hidden rounded-2xl border px-5 pb-6 pt-5 shadow-lg transition-all duration-200 ${getVariantClasses()} ${isClickable ? "hover:scale-105" : ""} `}
        onClick={onClick}>
        {/* Header section */}
        <div className="mb-4 border-b border-zinc-800/40 pb-3">
          <div className="flex items-center space-x-2.5">
            <div
              className={`flex-shrink-0 rounded-full bg-black/20 p-2 ${getIconClasses()}`}>
              {icon}
            </div>
            <h3 className="text-sm font-semibold text-white">{title}</h3>
          </div>
          {tooltip && <p className="mt-2 text-xs text-zinc-400">{tooltip}</p>}
        </div>

        {/* Dual metrics section */}
        <div className="space-y-3">
          {/* Account metrics */}
          <div className="text-center">
            <div className="mb-1 flex items-center justify-center space-x-2">
              <span className="text-xl font-bold text-white">
                {accountValue}
              </span>
              {accountPercentage && (
                <span className="text-sm text-zinc-400">
                  ({accountPercentage})
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-400">{accountDescription}</p>
            {showActionButtons && (onViewProspects || onViewMessages) && (
              <div className="mt-4 space-y-2">
                {onViewAccounts && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onViewAccounts();
                    }}
                    className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                    <Users className="h-3 w-3" />
                    <span>View Accounts</span>
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>
            )}
          </div>

          <div className="border-t border-zinc-800/40 pt-3">
            {/* Lead metrics */}
            <div className="text-center">
              <div className="mb-1 flex items-center justify-center space-x-2">
                <span className="text-xl font-bold text-white">
                  {leadValue}
                </span>
                {leadPercentage && (
                  <span className="text-sm text-zinc-400">
                    ({leadPercentage})
                  </span>
                )}
              </div>
              <p className="text-xs text-zinc-400">{leadDescription}</p>
            </div>
          </div>

          {/* Action buttons for message steps */}
          {showActionButtons && (onViewProspects || onViewMessages) && (
            <div className="mt-4 space-y-2">
              {onViewProspects && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewProspects();
                  }}
                  className="flex w-full items-center justify-center space-x-2 rounded-lg bg-zinc-800/50 px-3 py-2 text-xs text-zinc-300 transition-colors hover:bg-zinc-700/50">
                  <Users className="h-3 w-3" />
                  <span>View Leads</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
              {onViewMessages && (
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewMessages();
                  }}
                  className="flex w-full items-center justify-center space-x-2 rounded-lg bg-blue-600/20 px-3 py-2 text-xs text-blue-300 transition-colors hover:bg-blue-600/30">
                  <FileText className="h-3 w-3" />
                  <span>View Messages</span>
                  <ArrowRight className="h-3 w-3" />
                </button>
              )}
            </div>
          )}
        </div>
      </div>
      {children}
    </div>
  );
};

export const CampaignDetailedStats: React.FC<CampaignDetailedStatsProps> = ({
  enhancedCampaignStats: ecs,
  campaignId,
  campaignName,
  campaignType,
}) => {
  const router = useRouter();
  const [isSkippedModalOpen, setIsSkippedModalOpen] = useState(false);

  // Basic metrics from enhanced campaign stats
  const totalLeads = ecs?.total_leads || 0;
  const targetAccountsQuantity = ecs?.accounts_with_leads_discovered || 0;
  const targetAccountsDiscovered = ecs?.accounts_with_leads_discovered || 0;
  const accountsReached = ecs?.accounts_with_leads_already_enriched || 0;
  const leadsEnriched = ecs?.leads_already_enriched || 0;
  const leadsSkipped = ecs?.leads_skipped || 0;
  const leadsDiscovered = ecs?.leads_discovered || 0;
  const accountQuantity = ecs?.account_quantity || 0;

  // Email sequence metrics
  const leadsWithFirstEmail = ecs?.leads_got_first_email || 0;
  const leadsWithSecondEmail = ecs?.leads_got_second_email || 0;
  const leadsWithThirdEmail = ecs?.leads_got_third_email || 0;
  const leadsWithFourthPlusEmail = ecs?.leads_got_fourth_email || 0;

  // Account-level email sequence metrics
  const accountsWithFirstEmail = ecs?.accounts_with_1_email || 0;
  const accountsWithSecondEmail = ecs?.accounts_with_2_emails || 0;
  const accountsWithThirdEmail = ecs?.accounts_with_3_emails || 0;
  const accountsWithFourthPlusEmail = ecs?.accounts_with_4_emails || 0;

  // Engagement metrics from campaign stats
  const totalOpens = ecs?.opens || 0;
  const totalClicks = ecs?.link_clicks || 0;
  const totalReplies = ecs?.replies || 0;
  const totalWarmReplies = ecs?.warm_replies || 0;
  const totalColdReplies = Math.max(0, totalReplies - totalWarmReplies);
  const totalBounces = ecs?.bounces || 0;
  const totalUnsubscribes = ecs?.unsubscribes || 0;

  // Calculate percentages
  const accountsReachedPercentage =
    targetAccountsDiscovered > 0
      ? Math.ceil((accountsReached / targetAccountsDiscovered) * 100)
      : 0;
  const leadsEnrichedPercentage =
    totalLeads > 0 ? Math.ceil((leadsEnriched / totalLeads) * 100) : 0;
  const leadsSkippedPercentage =
    totalLeads > 0 ? Math.ceil((leadsSkipped / totalLeads) * 100) : 0;

  // Determine if this is a LinkedIn campaign
  const isLinkedInCampaign = campaignType
    ? isLinkedInCampaignType(campaignType as CampaignType)
    : false;

  // Map stat titles to sentiment filters
  const STAT_TO_SENTIMENT: Record<string, string | null> = {
    "Target Discovery": "All",
    Opens: "Opened",
    Clicks: "Clicked",
    Responses: "Replied",
    "Warm Responses": "Positive",
    "Cold Responses": "Negative",
    Unsubscribes: "Unsubscribed",
    Bounces: "Bounced",
    "1st Email": isLinkedInCampaign ? "1st-follow-up" : "Sent",
    "2nd Email": isLinkedInCampaign ? "2nd-follow-up" : "Sent",
    "3rd Email": isLinkedInCampaign ? "3rd-follow-up" : "Sent",
    "3+ Emails": isLinkedInCampaign ? "4th-follow-up" : "Sent",
    NotStarted: "NotStarted",
    InProgress: "InProgress",
    Completed: "Completed",
    Skipped: "Skipped",
    "Campaign Bounces": "Bounced",
    "Campaign Unsubscribes": "Unsubscribed",
    Enriched: "Enriched",
  };

  function handleStatClick(statTitle: string) {
    const sentiment = STAT_TO_SENTIMENT[statTitle];
    if (!sentiment) {
      return;
    }

    // Only add emailStep for email sequence steps
    const emailStepParam = getEmailStepParam(statTitle);

    router.push(
      `/lists/${campaignId}?type=CAMPAIGN&name=${encodeURIComponent(campaignName)}&statements=${encodeURIComponent(sentiment)}${emailStepParam}`,
    );
  }

  // Helper to determine if a module is clickable
  function isStatClickable(title: string) {
    return Boolean(STAT_TO_SENTIMENT[title]);
  }

  const handleViewAccounts = (messageStep: string) => {
    const sentiment = STAT_TO_SENTIMENT[messageStep];
    if (sentiment) {
      // Only add sequence parameter for email sequence steps
      const emailStepParam = getEmailStepParam(messageStep);

      router.push(
        `/crm/accounts/?campaign-id=${campaignId}&status=${encodeURIComponent(sentiment)}${emailStepParam}`,
      );
    }
  };

  // Navigation functions for message steps
  const handleViewProspects = (messageStep: string) => {
    const sentiment = STAT_TO_SENTIMENT[messageStep];
    if (sentiment) {
      // Only add emailStep for email sequence steps
      const emailStepParam = getEmailStepParam(messageStep);

      router.push(
        `/lists/${campaignId}?type=CAMPAIGN&name=${encodeURIComponent(campaignName)}&statements=${encodeURIComponent(sentiment)}${emailStepParam}`,
      );
    }
  };

  const handleViewSkippedDetails = () => {
    setIsSkippedModalOpen(true);
  };

  const handleViewMessages = (messageStep: string) => {
    const sentiment = STAT_TO_SENTIMENT[messageStep];
    if (sentiment) {
      const campaignTypeParam = isLinkedInCampaign ? "linkedin" : "email";

      // Only add emailStep for email sequence steps
      const emailStepParam = getEmailStepParam(messageStep);

      router.push(
        `/unibox?type=campaign&id=${campaignId}&campaign_type=${campaignTypeParam}&sentiments=${encodeURIComponent(sentiment)}&campaign_name=${encodeURIComponent(campaignName)}${emailStepParam}`,
      );
    }
  };

  const accountsWithOpens = ecs?.accounts_with_opens || 0;
  const accountsWithClicks = ecs?.accounts_with_clicks || 0;
  const accountsWithReplies = ecs?.accounts_with_replies || 0;
  const accountsWithWarmReplies = ecs?.accounts_with_warm_replies || 0;
  const accountsWithColdReplies = ecs?.accounts_with_cold_replies || 0;
  const accountsWithBounces = ecs?.accounts_with_bounces || 0;
  const accountsWithUnsubscribes = ecs?.accounts_with_unsubscribes || 0;
  const accountsSkipped = ecs?.accounts_with_leads_skipped || 0;
  const accountsSkippedPercentage =
    targetAccountsDiscovered > 0
      ? Math.ceil((accountsSkipped / targetAccountsDiscovered) * 100)
      : 0;

  // Add these variables for CampaignProgress
  const prospect = ecs?.total_leads || 0;
  const entered = ecs?.leads_already_enriched || 0;
  const completed = ecs?.leads_stopped_campaigns || 0;
  const waiting = ecs?.leads_yet_to_enrich || 0;
  // Account-level progress for email campaigns
  const accountProspect =
    campaignType === "ABM"
      ? accountQuantity
      : ecs?.accounts_with_leads_discovered || 0;
  // const accountEntered = ecs?.accounts_with_1_email || 0; // or accounts_reached?
  // const accountsInProgress = ecs?.accounts_with_leads_in_progress || 0;
  const accountsInProgress =
    (ecs?.accounts_with_leads_already_enriched || 0) -
    (ecs?.accounts_with_leads_completed || 0);
  const accountCompleted = ecs?.accounts_with_leads_completed || 0;

  const accountWaiting =
    campaignType === "ABM"
      ? Math.max(accountQuantity - (accountsInProgress + accountCompleted), 0)
      : Math.max(
          targetAccountsQuantity -
            (ecs?.accounts_with_leads_already_enriched || 0),
          0,
        );

  const inProgress = entered - completed;
  const completedPct =
    prospect > 0 ? Math.round((completed / prospect) * 100) : 0;
  const inProgressPct =
    prospect > 0 ? Math.round((inProgress / prospect) * 100) : 0;
  const accountCompletedPct =
    accountProspect > 0
      ? Math.round(((accountCompleted ?? 0) / accountProspect) * 100)
      : 0;
  const accountInProgressPct =
    accountProspect > 0
      ? Math.round(((accountsInProgress ?? 0) / accountProspect) * 100)
      : 0;

  return (
    <div className="space-y-8">
      {/* Campaign Progress at the top */}
      <CampaignProgress
        prospect={prospect}
        entered={entered}
        completed={completed}
        waiting={waiting}
        skipped={leadsSkipped}
        accountProspect={accountProspect}
        accountsInProgress={accountsInProgress}
        accountCompleted={accountCompleted}
        accountWaiting={accountWaiting}
        accountSkipped={accountsSkipped}
        campaignType={"email"}
        onViewAccounts={handleViewAccounts}
        onViewProspects={handleViewProspects}
        onViewSkippedDetails={handleViewSkippedDetails}
      />
      {/* Campaign Workflow Steps Section */}
      <div className="mt-8 rounded-lg border border-zinc-800 p-6">
        <div className="mb-6">
          <h3 className="mb-2 text-xl font-semibold text-white">
            Campaign Workflow Steps
          </h3>
          <p className="text-sm text-zinc-400">
            Track how many prospects progress through each step of your email
            outreach sequence
          </p>
        </div>
        {/* Campaign Workflow */}
        <div>
          <div className="mx-auto max-w-4xl">
            {/* Starting Point */}
            <div className="mb-8 flex justify-center">
              <div className="w-64">
                <WorkflowNode
                  icon={<Target className="h-5 w-5" />}
                  title="Target Discovery"
                  accountValue={`${targetAccountsDiscovered}/${campaignType === "ABM" ? accountQuantity : targetAccountsQuantity ? targetAccountsQuantity : targetAccountsDiscovered}`}
                  leadValue={`${leadsDiscovered}/${totalLeads}`}
                  accountDescription="Accounts found vs target"
                  leadDescription="Leads found vs target"
                  variant="default"
                  isClickable={isStatClickable("Target Discovery")}
                  onClick={
                    isStatClickable("Target Discovery")
                      ? () => handleStatClick("Target Discovery")
                      : undefined
                  }
                  tooltip="Accounts and leads found based on your targeting criteria"
                  actionButtonText="Discovery"
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Target Discovery")}
                  onViewProspects={() =>
                    handleViewProspects("Target Discovery")
                  }
                />
              </div>
            </div>

            {/* Arrow Down */}
            <div className="mb-8 flex justify-center">
              <div className="flex flex-col items-center">
                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
              </div>
            </div>

            {/* Enrichment */}
            <div className="mb-8 flex justify-center">
              <div className="w-64">
                <WorkflowNode
                  icon={<CheckCircle className="h-4 w-4" />}
                  title="Successfully Enriched"
                  accountValue={accountsReached}
                  leadValue={leadsEnriched}
                  accountDescription="Total accounts enriched"
                  leadDescription="Total leads enriched"
                  accountPercentage={`${accountsReachedPercentage}%`}
                  leadPercentage={`${leadsEnrichedPercentage}%`}
                  variant={
                    leadsEnriched > 0
                      ? leadsEnrichedPercentage > 70
                        ? "success"
                        : "warning"
                      : "default"
                  }
                  isClickable={isStatClickable("Enriched")}
                  onClick={
                    isStatClickable("Enriched")
                      ? () => handleStatClick("Enriched")
                      : undefined
                  }
                  tooltip="Accounts and leads with valid contact information that can receive emails."
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Enriched")}
                  onViewProspects={() => handleViewProspects("Enriched")}
                />
              </div>
            </div>

            {/* Arrow Down */}
            <div className="mb-8 flex justify-center">
              <div className="flex flex-col items-center">
                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
              </div>
            </div>

            {/* Email Sequence Flow */}
            <div className="mb-8 space-y-4">
              <div className="flex flex-col items-center gap-3">
                <div className="w-64">
                  <WorkflowNode
                    icon={<Mail className="h-4 w-4" />}
                    title="1st Email"
                    accountValue={accountsWithFirstEmail}
                    leadValue={leadsWithFirstEmail}
                    accountDescription="Accounts w/ 1 email"
                    leadDescription="Leads w/ 1 email"
                    variant="default"
                    isClickable={isStatClickable("1st Email")}
                    onClick={
                      isStatClickable("1st Email")
                        ? () => handleStatClick("1st Email")
                        : undefined
                    }
                    tooltip="First email sent to Leads in the sequence."
                    showActionButtons={true}
                    onViewAccounts={() => handleViewAccounts("1st Email")}
                    onViewProspects={() => handleViewProspects("1st Email")}
                    onViewMessages={() => handleViewMessages("1st Email")}
                  />
                </div>
                {/* Arrow Down */}
                <div className="mb-8 flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                    <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
                  </div>
                </div>
                <div className="w-64">
                  <WorkflowNode
                    icon={<Mail className="h-4 w-4" />}
                    title="2nd Email"
                    accountValue={accountsWithSecondEmail}
                    leadValue={leadsWithSecondEmail}
                    accountDescription="Accounts w/ 2 emails"
                    leadDescription="Leads w/ 2 emails"
                    variant="default"
                    isClickable={isStatClickable("2nd Email")}
                    onClick={
                      isStatClickable("2nd Email")
                        ? () => handleStatClick("2nd Email")
                        : undefined
                    }
                    tooltip="Second email sent to the leads."
                    showActionButtons={true}
                    onViewAccounts={() => handleViewAccounts("2nd Email")}
                    onViewProspects={() => handleViewProspects("2nd Email")}
                    onViewMessages={() => handleViewMessages("2nd Email")}
                  />
                </div>

                {/* Arrow Down */}
                <div className="mb-8 flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                    <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
                  </div>
                </div>
                <div className="w-64">
                  <WorkflowNode
                    icon={<Mail className="h-4 w-4" />}
                    title="3rd Email"
                    accountValue={accountsWithThirdEmail}
                    leadValue={leadsWithThirdEmail}
                    accountDescription="Accounts w/ 3 emails"
                    leadDescription="Leads w/ 3 emails"
                    variant="default"
                    isClickable={isStatClickable("3rd Email")}
                    onClick={
                      isStatClickable("3rd Email")
                        ? () => handleStatClick("3rd Email")
                        : undefined
                    }
                    tooltip="Third email sent to the leads"
                    showActionButtons={true}
                    onViewAccounts={() => handleViewAccounts("3rd Email")}
                    onViewProspects={() => handleViewProspects("3rd Email")}
                    onViewMessages={() => handleViewMessages("3rd Email")}
                  />
                </div>
                {/* Arrow Down */}
                <div className="mb-8 flex justify-center">
                  <div className="flex flex-col items-center">
                    <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                    <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
                  </div>
                </div>
                <div className="w-64">
                  <WorkflowNode
                    icon={<Mail className="h-4 w-4" />}
                    title="4th Email"
                    accountValue={accountsWithFourthPlusEmail}
                    leadValue={leadsWithFourthPlusEmail}
                    accountDescription="Accounts w/ 3+ emails"
                    leadDescription="Leads w/ 3+ emails"
                    variant="default"
                    isClickable={isStatClickable("3+ Emails")}
                    onClick={
                      isStatClickable("3+ Emails")
                        ? () => handleStatClick("3+ Emails")
                        : undefined
                    }
                    tooltip="Fourth emails sent to leads"
                    showActionButtons={true}
                    onViewAccounts={() => handleViewAccounts("3+ Emails")}
                    onViewProspects={() => handleViewProspects("3+ Emails")}
                    onViewMessages={() => handleViewMessages("3+ Emails")}
                  />
                </div>
              </div>
            </div>

            {/* Arrow Down */}
            <div className="mb-8 flex justify-center">
              <div className="flex flex-col items-center">
                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
              </div>
            </div>

            {/* Engagement Metrics */}
            <div className="mb-8 space-y-4">
              {/* First row - Positive engagement metrics */}
              <div className="mx-auto grid max-w-4xl grid-cols-2 gap-3 md:grid-cols-4">
                <WorkflowNode
                  icon={<Eye className="h-4 w-4" />}
                  title="Opens"
                  accountValue={accountsWithOpens}
                  leadValue={totalOpens}
                  accountDescription="Accounts w/ opens"
                  leadDescription="Leads w/ opens"
                  variant="default"
                  isClickable={isStatClickable("Opens")}
                  onClick={
                    isStatClickable("Opens")
                      ? () => handleStatClick("Opens")
                      : undefined
                  }
                  tooltip="Leads who opened at least one email from your campaign."
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Opens")}
                  onViewProspects={() => handleViewProspects("Opens")}
                  onViewMessages={() => handleViewMessages("Opens")}
                />
                <WorkflowNode
                  icon={<MousePointer className="h-4 w-4" />}
                  title="Clicks"
                  accountValue={accountsWithClicks}
                  leadValue={totalClicks}
                  accountDescription="Accounts w/ clicks"
                  leadDescription="Leads w/ clicks"
                  variant="default"
                  isClickable={isStatClickable("Clicks")}
                  onClick={
                    isStatClickable("Clicks")
                      ? () => handleStatClick("Clicks")
                      : undefined
                  }
                  tooltip="Leads who clicked links in emails"
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Clicks")}
                  onViewProspects={() => handleViewProspects("Clicks")}
                  onViewMessages={() => handleViewMessages("Clicks")}
                />
                <WorkflowNode
                  icon={<MessageSquare className="h-4 w-4" />}
                  title="Responses"
                  accountValue={accountsWithReplies}
                  leadValue={totalReplies}
                  accountDescription="Accounts w/ responses"
                  leadDescription="Leads w/ responses"
                  variant="default"
                  isClickable={isStatClickable("Responses")}
                  onClick={
                    isStatClickable("Responses")
                      ? () => handleStatClick("Responses")
                      : undefined
                  }
                  tooltip="Leads who responded to emails, excluding bounced email counts"
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Responses")}
                  onViewProspects={() => handleViewProspects("Responses")}
                  onViewMessages={() => handleViewMessages("Responses")}
                />
                <WorkflowNode
                  icon={<Heart className="h-4 w-4" />}
                  title="Warm Responses"
                  accountValue={accountsWithWarmReplies}
                  leadValue={totalWarmReplies}
                  accountDescription="Accounts w/ warm responses"
                  leadDescription="Leads w/ warm responses"
                  variant="success"
                  isClickable={isStatClickable("Warm Responses")}
                  onClick={
                    isStatClickable("Warm Responses")
                      ? () => handleStatClick("Warm Responses")
                      : undefined
                  }
                  tooltip="Leads who replied with positive interest or engagement."
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Warm Responses")}
                  onViewProspects={() => handleViewProspects("Warm Responses")}
                  onViewMessages={() => handleViewMessages("Warm Responses")}
                />
              </div>

              {/* Second row - Negative engagement metrics */}
              <div className="mx-auto grid max-w-3xl grid-cols-3 gap-3">
                <WorkflowNode
                  icon={<XCircle className="h-4 w-4" />}
                  title="Cold Responses"
                  accountValue={accountsWithColdReplies}
                  leadValue={totalColdReplies}
                  accountDescription="Accounts w/ cold responses"
                  leadDescription="Leads w/ cold responses"
                  variant="warning"
                  isClickable={isStatClickable("Cold Responses")}
                  onClick={
                    isStatClickable("Cold Responses")
                      ? () => handleStatClick("Cold Responses")
                      : undefined
                  }
                  tooltip="Leads who replied indicating no interest or negative feedback."
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Cold Responses")}
                  onViewProspects={() => handleViewProspects("Cold Responses")}
                  onViewMessages={() => handleViewMessages("Cold Responses")}
                />
                <WorkflowNode
                  icon={<UserMinus className="h-4 w-4" />}
                  title="Unsubscribes"
                  accountValue={accountsWithUnsubscribes}
                  leadValue={totalUnsubscribes}
                  accountDescription="Accounts w/ unsubscribes"
                  leadDescription="Leads w/ unsubscribes"
                  variant="error"
                  isClickable={isStatClickable("Unsubscribes")}
                  onClick={
                    isStatClickable("Unsubscribes")
                      ? () => handleStatClick("Unsubscribes")
                      : undefined
                  }
                  tooltip="Leads who unsubscribed"
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Unsubscribes")}
                  onViewProspects={() => handleViewProspects("Unsubscribes")}
                  onViewMessages={() => handleViewMessages("Unsubscribes")}
                />
                <WorkflowNode
                  icon={<AlertTriangle className="h-4 w-4" />}
                  title="Bounces"
                  accountValue={accountsWithBounces}
                  leadValue={totalBounces}
                  accountDescription="Accounts w/ bounces"
                  leadDescription="Leads w/ bounces"
                  variant="error"
                  isClickable={isStatClickable("Bounces")}
                  onClick={
                    isStatClickable("Bounces")
                      ? () => handleStatClick("Bounces")
                      : undefined
                  }
                  tooltip="Emails that couldn't be delivered"
                  showActionButtons={true}
                  onViewAccounts={() => handleViewAccounts("Bounces")}
                  onViewProspects={() => handleViewProspects("Bounces")}
                  onViewMessages={() => handleViewMessages("Bounces")}
                />
              </div>
            </div>

            {/* Arrow Down */}
            <div className="mb-8 flex justify-center">
              <div className="flex flex-col items-center">
                <div className="h-8 w-0.5 bg-gradient-to-b from-zinc-600 to-zinc-500"></div>
                <div className="h-0 w-0 border-l-4 border-r-4 border-t-8 border-l-transparent border-r-transparent border-t-zinc-500"></div>
              </div>
            </div>

            {/* Campaign Status Overview */}
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-4 md:grid-cols-3">
              <WorkflowNode
                icon={<Mail className="h-4 w-4" />}
                title="Campaign In-Progress"
                accountValue={accountsInProgress}
                leadValue={inProgress}
                accountDescription="Accounts in progress"
                leadDescription="Leads in progress"
                accountPercentage={`${accountInProgressPct}%`}
                leadPercentage={`${inProgressPct}%`}
                variant="default"
                isClickable={isStatClickable("InProgress")}
                onClick={
                  isStatClickable("InProgress")
                    ? () => handleStatClick("InProgress")
                    : undefined
                }
                tooltip="Leads currently going through the Email campaign"
                showActionButtons={true}
                onViewAccounts={() => handleViewAccounts("InProgress")}
                onViewProspects={() => handleViewProspects("InProgress")}
              />
              <WorkflowNode
                icon={<CheckCircle className="h-4 w-4" />}
                title="Campaign Completed"
                accountValue={accountCompleted}
                leadValue={completed}
                accountDescription="Accounts completed"
                leadDescription="Leads completed"
                accountPercentage={`${accountCompletedPct}%`}
                leadPercentage={`${completedPct}%`}
                variant="success"
                isClickable={isStatClickable("Completed")}
                onClick={
                  isStatClickable("Completed")
                    ? () => handleStatClick("Completed")
                    : undefined
                }
                tooltip="Leads who completed the entire outreach sequence"
                showActionButtons={true}
                onViewAccounts={() => handleViewAccounts("Completed")}
                onViewProspects={() => handleViewProspects("Completed")}
              />
              <WorkflowNode
                icon={<XCircle className="h-4 w-4" />}
                title="Campaign Skipped"
                accountValue={accountsSkipped}
                leadValue={leadsSkipped}
                accountDescription="Accounts skipped"
                leadDescription="Leads skipped"
                accountPercentage={`${accountsSkippedPercentage}%`}
                leadPercentage={`${leadsSkippedPercentage}%`}
                variant="error"
                isClickable={isStatClickable("Skipped")}
                onClick={
                  isStatClickable("Skipped")
                    ? () => handleStatClick("Skipped")
                    : undefined
                }
                tooltip="Leads excluded from campaign"
                showActionButtons={true}
                onViewAccounts={() => handleViewAccounts("Skipped")}
                onViewProspects={() => handleViewProspects("Skipped")}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Skipped Leads Modal */}
      <SkippedLeadsModal
        isOpen={isSkippedModalOpen}
        onClose={() => setIsSkippedModalOpen(false)}
        campaignId={campaignId}
      />
    </div>
  );
};

"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PauseIcon, PlayIcon, EnvelopeIcon } from "@heroicons/react/24/solid";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  CampaignRowWithSellerPersonas,
  CampaignRowLightweight,
  campaignStatus,
  CampaignStatus,
  campaignType,
  CampaignWithStats,
  EnhancedCampaignWithStats,
} from "@reachpilot-ai/db";

type CampaignListItem = CampaignRowWithSellerPersonas | CampaignRowLightweight;
import {
  useCloneCampaign,
  useDeleteCampaign,
  useUpdateCampaign,
} from "@/client/api/mutations/campaign";
import {
  campaignApi,
  invalidateAllCampaignQueries,
} from "@/client/api/query-keys/campaign";
import Link from "next/link";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { useAccountInfoMissingModal } from "../../modals/account-info-missing/hooks/useAccountInfoMissingModal";
import { useRouter } from "next/navigation";
import { isMissingAccountInfo } from "@/client/services/isMissingAccountInfo";
import { handleWorkspaceChanged } from "@/common/utils/localstorage";
import { formatDate } from "@/common/utils/dayjs";
import { getCampaignEstimatedEndDate } from "@/client/utils/campaign";
import { useUser } from "@/client/hooks/useUser";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import LinkedinCampaignList from "./LinkedinCampaignList";
import {
  Clipboard,
  ClipboardCopy,
  Edit,
  EllipsisVertical,
  Eye,
  HelpCircle,
  LayoutDashboard,
  PlusIcon,
  Trash,
  UserMinus,
  Mail,
  Linkedin,
  TriangleAlert,
  Users,
} from "lucide-react";
import { AddLeadsToExistingCampaignModal } from "./AddLeadsToExistingCampaignModal";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import { Button } from "@/client/components/ui/button";
import { Skeleton } from "@/client/components/ui/skeleton";
import Loader from "@/client/components/Loader";
import Tooltip from "@/client/components/common/INTooltip";
import CampaignActionModel from "../../CampaignActionModel";
import { StopSequenceForLeadModal } from "./StopSequenceForLeadModal";
import { TypeBadge } from "@/client/components/common/TypeBadge";
import { mockLinkedInResponse } from "@/client/utils/mock";
import { LinkedInCampaign } from "@/types/linkedin";
import { useDeleteLinkedInCampaign } from "@/client/api/mutations/linkedin";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";
import { isIntentCampaign, isLinkedInCampaignType } from "@reachpilot-ai/db";
import { workspaceSettingsApi } from "@/client/api/query-keys/workspaceSettings";
import { FeatureCheckResponse } from "@/server/components/feature-check/database";

interface StatCellProps {
  label: string;
  value: string | number;
  helpText: string;
  isLoading: boolean;
  isPercentage?: boolean;
  isRight?: boolean;
  isLeft?: boolean;
  isTrackingDisabled?: boolean;
  campaignId?: string;
  campaignType?: "email" | "linkedin";
  metricType?: string;
  campaignName?: string;
  actualCampaignType?: string;
}

interface ActionProps {
  type: string;
  campaignId?: string;
  campaignName?: string;
  status?: CampaignStatus | null;
  name?: string;
  id?: string;
  IsLiCampaign?: boolean;
  reachPilotCampaignId?: string;
}

interface StatusBadgeProps {
  status: CampaignStatus;
}

export const StatCell: React.FC<StatCellProps> = ({
  label,
  value,
  helpText,
  isPercentage,
  isLoading,
  isRight,
  isLeft,
  isTrackingDisabled,
  campaignId,
  campaignType,
  metricType,
  campaignName,
  actualCampaignType,
}) => {
  const router = useRouter();

  const getTooltipPosition = () => {
    if (isRight) {
      return "left-full top-1/2 ml-2 -translate-y-1/2";
    }
    if (isLeft) {
      return "right-full top-1/2 mr-2 -translate-y-1/2";
    }
    return "bottom-full left-1/2 mb-2 -translate-x-1/2";
  };

  const getArrowPosition = () => {
    if (isRight) {
      return "right-full top-1/2 -translate-y-1/2";
    }
    if (isLeft) {
      return "left-full top-1/2 -translate-y-1/2";
    }
    return "left-1/2 top-full -translate-x-1/2";
  };

  const getFilterValue = (
    metricType: string,
    campaignType: "email" | "linkedin",
  ) => {
    if (campaignType === "email") {
      const emailFilters: Record<string, string> = {
        "Total Sent": "Sent",
        "Open rate": "Opened",
        Opens: "Opened",
        "Click rate": "Clicked",
        "Link clicks": "Clicked",
        "Reply rate": "Replied",
        Replies: "Replied",
        "Warm Reply rate": "Positive",
        "Warm replies": "Positive",
        "Unsubscribe rate": "Unsubscribed",
        Unsubscribes: "Unsubscribed",
        "Bounce rate": "Bounced",
        Bounces: "Bounced",
      };
      return emailFilters[metricType] || "All";
    } else {
      const linkedinFilters: Record<string, string> = {
        "Total Sent": "Sent",
        Sent: "Sent",
        "Accepted Rate": "Connected",
        Accepted: "Connected",
        "+Ve Replies Rate": "Positive",
        "Positive replies": "Positive",
        "-Ve replies Rate": "Negative",
        "Negative replies": "Negative",
        "No Replies Rate": "Not-replied",
        "Not-replied": "Not-replied",
        "Error Rate": "Skipped",
        "Total Errors": "Skipped",
        Awaiting: "Waiting",
        Waiting: "Waiting",
        "Not Accepted": "Connect-sent",
      };
      return linkedinFilters[metricType] || "All";
    }
  };

  const handleViewList = () => {
    if (!campaignId) {
      return;
    }
    const filter = getFilterValue(metricType || label, campaignType || "email");
    const name = campaignName || "Campaign";

    // Use different URL format for LinkedIn campaigns
    let url;
    if (campaignType === "linkedin") {
      const campaignTypeParam = actualCampaignType || campaignType || "email";
      url = `/lists/${campaignId}?type=CAMPAIGN&name=${encodeURIComponent(name)}&campaignType=${encodeURIComponent(campaignTypeParam)}&statements=${filter}`;
    } else {
      // Email campaigns use the original format
      url = `/lists/${campaignId}?type=CAMPAIGN&statements=${filter}&campaignType=${campaignType}&name=${encodeURIComponent(name)}`;
    }

    // Use replace for faster navigation (no back button history)
    router.replace(url);
  };

  const handleViewMessages = () => {
    if (!campaignId) {
      return;
    }
    const filter = getFilterValue(metricType || label, campaignType || "email");
    const campaignTypeParam = actualCampaignType || campaignType || "email";
    // Use + for spaces in campaign_type parameter (like unibox expects)
    const encodedCampaignType = campaignTypeParam.replace(/ /g, "+");
    const url = `/unibox?id=${campaignId}&type=campaign&campaign_type=${encodedCampaignType}&sentiments=${filter}&page=0&page_size=20`;

    // Use replace for faster navigation (no back button history)
    router.replace(url);
  };

  // Prefetch on hover for even faster navigation
  const handleHover = () => {
    if (!campaignId) {
      return;
    }
    const filter = getFilterValue(metricType || label, campaignType || "email");
    const name = campaignName || "Campaign";
    const campaignTypeParam = actualCampaignType || campaignType || "email";

    // Prefetch both possible destinations with correct URL format
    let listsUrl;
    if (campaignType === "linkedin") {
      listsUrl = `/lists/${campaignId}?type=CAMPAIGN&name=${encodeURIComponent(name)}&campaignType=${encodeURIComponent(campaignTypeParam)}&statements=${filter}`;
    } else {
      listsUrl = `/lists/${campaignId}?type=CAMPAIGN&statements=${filter}&campaignType=${campaignType}&name=${encodeURIComponent(name)}`;
    }

    router.prefetch(listsUrl);
    const encodedCampaignType = campaignTypeParam.replace(/ /g, "+");
    router.prefetch(
      `/unibox?id=${campaignId}&type=campaign&campaign_type=${encodedCampaignType}&sentiments=${filter}&page=0&page_size=20`,
    );
  };

  return (
    <div
      className="group relative overflow-hidden border-r border-white/5 p-4 transition-all duration-200 last:border-r-0 hover:bg-white/[0.03]"
      onMouseEnter={handleHover}>
      {/* Subtle border highlight on hover */}
      <div className="absolute inset-0 rounded-lg border border-transparent transition-all duration-300 group-hover:border-white/10"></div>

      <div className="relative z-10 mb-1 flex items-start">
        <span className="text-sm text-zinc-400 transition-colors group-hover:text-zinc-300">
          {label}
        </span>
        <div className="group/tooltip relative ml-1">
          <HelpCircle className="h-3.5 w-3.5 text-zinc-600 transition-colors hover:text-zinc-400" />
          <div
            className={`invisible absolute ${getTooltipPosition()} z-50 w-52 transform rounded-md bg-black/90 px-3 py-2 text-xs text-zinc-300 shadow-lg backdrop-blur-sm transition-all duration-200 group-hover/tooltip:visible`}>
            {helpText}
            <div
              className={`absolute ${getArrowPosition()} h-2 w-2 rotate-45 transform bg-black/90`}></div>
          </div>
        </div>
      </div>
      {isLoading ? (
        <Skeleton className="h-6 w-1/2" />
      ) : (
        <span className="relative z-10 text-xl font-bold text-white transition-colors group-hover:text-white/90">
          {isTrackingDisabled ? (
            <span className="text-sm text-gray-500">Tracking Disabled</span>
          ) : isPercentage ? (
            `${value}%`
          ) : (
            value
          )}
        </span>
      )}

      {/* Hover Actions - Elegant overlay with better animations */}
      {campaignId &&
        campaignType &&
        !isLoading &&
        !isTrackingDisabled &&
        (() => {
          // Special handling for LinkedIn campaigns
          if (campaignType === "linkedin") {
            const metricLabel = metricType || label;

            // For Total Errors and Error Rate - no buttons at all
            if (
              metricLabel === "Total Errors" ||
              metricLabel === "Error Rate"
            ) {
              return null;
            }

            // For Awaiting, Accepted, Not Accepted - only View List button
            if (
              metricLabel === "Awaiting" ||
              metricLabel === "Accepted" ||
              metricLabel === "Not Accepted"
            ) {
              return (
                <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-br from-black/95 via-black/85 to-black/95 opacity-0 backdrop-blur-md transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:opacity-100">
                  <div className="flex w-full flex-col items-start gap-2 p-3">
                    <Button
                      onClick={handleViewList}
                      size="sm"
                      className="w-full transform rounded-lg border border-zinc-600/40 bg-gradient-to-r from-zinc-700/90 to-zinc-800/90 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-zinc-500/60 hover:from-zinc-600/90 hover:to-zinc-700/90 hover:shadow-xl">
                      <LayoutDashboard className="mr-1 h-2 w-2" />
                      View Leads
                    </Button>
                  </div>
                </div>
              );
            }
          }

          // Default behavior for all other cases
          return (
            <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-gradient-to-br from-black/95 via-black/85 to-black/95 opacity-0 backdrop-blur-md transition-all duration-300 ease-out group-hover:pointer-events-auto group-hover:opacity-100">
              <div className="flex w-full flex-col items-start gap-2 p-3">
                <Button
                  onClick={handleViewList}
                  size="sm"
                  className="w-full transform rounded-lg border border-zinc-600/40 bg-gradient-to-r from-zinc-700/90 to-zinc-800/90 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-zinc-500/60 hover:from-zinc-600/90 hover:to-zinc-700/90 hover:shadow-xl">
                  <LayoutDashboard className="mr-1 h-2 w-2" />
                  View Leads
                </Button>
                <Button
                  onClick={handleViewMessages}
                  size="sm"
                  className="w-full transform rounded-lg border border-zinc-600/40 bg-gradient-to-r from-zinc-700/90 to-zinc-800/90 px-2.5 py-1.5 text-[10px] font-medium text-white shadow-lg backdrop-blur-sm transition-all duration-200 hover:scale-105 hover:border-zinc-500/60 hover:from-zinc-600/90 hover:to-zinc-700/90 hover:shadow-xl">
                  <Mail className="mr-1 h-2 w-2" />
                  View Messages
                </Button>
              </div>
            </div>
          );
        })()}
    </div>
  );
};

// Reusable StatusBadge component
const StatusBadge: React.FC<StatusBadgeProps> = ({ status }) => {
  const statusStyles: Record<CampaignStatus, string> = {
    Running: "border-[#3b82f6] text-[#3b82f6] bg-[#0cbd7442]",
    Paused: "border-[#fac87826] text-[#fadcaae6]",
    Completed: "border-[#64aafa26] text-[#96c8ffe6]",
    Draft: "border-zinc-500/20 text-[#aaaab4cc]",
    Planning: "border-zinc-500/20 text-zinc-300",
    "Waiting for mailboxes": "border-orange-500/20 text-orange-300",
  };

  return (
    <span
      className={`inline-flex items-center rounded-xl border bg-black/50 px-2.5 py-0.5 text-xs font-bold ${statusStyles[status]} ${status === "Running" ? "relative animate-pulse" : ""}`}>
      {status}
    </span>
  );
};

interface CampaignListProps {
  selectedTab: string;
  onChangeTab: (tab: string) => void;
  showFilter?: boolean;
}

export const CampaignList = ({
  selectedTab,
  onChangeTab,
  showFilter = true,
}: CampaignListProps) => {
  const router = useRouter();
  const { data: companyDetail } = useQuery(companyDetailApi.single);
  const { data: sellerPersonas } = useQuery(sellerPersonaApi.all);
  const { data: mailboxes } = useQuery(mailboxApi.all);
  const { data: workspaceSetting } = useQuery(workspaceSettingsApi.current);

  const [campaignAction, setCampaignAction] = useState<ActionProps>({
    type: "",
    campaignId: "",
    campaignName: "",
    status: null,
    name: "",
    id: "",
    IsLiCampaign: false,
    reachPilotCampaignId: "",
  });
  const [isCampaignAction, setIsCampaignAction] = useState(false);
  const [isStopSequenceModalOpen, setIsStopSequenceModalOpen] = useState(false);
  const [isAddLeadsModalOpen, setIsAddLeadsModalOpen] = useState(false);
  const [selectedCampaignForAddLeads, setSelectedCampaignForAddLeads] =
    useState<CampaignListItem | null>(null);
  const [dropdownOpen, setDropdownOpen] = useState<string | null>(null);

  const user = useUser();
  const {
    mutateAsync: deleteLinkedInCampaign,
    isPending: isDeletingLinkedInCampaign,
  } = useDeleteLinkedInCampaign();

  const { data: LinkedInAccounts } = useQuery({
    ...linkedinApi.getUser(
      user?.user?.id,
      user?.user?.app_metadata?.current_workspace_id,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
  });

  const { open: openAccountInfoMissingModal } = useAccountInfoMissingModal({
    hasCompanyInfo: !!companyDetail,
    hasSellerPersonaInfo: !!sellerPersonas && sellerPersonas.length > 0,
    hasMailboxInfo: !!mailboxes && mailboxes.length > 0,
    hasLinkedinInfo: (LinkedInAccounts?.user?.linkedIns?.length ?? 0) > 0,
    hasConnectedMailboxes:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => p.mailboxes.length > 0),
    hasConnectedLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => (p.linkedin_accounts ?? []).length > 0),
    hasSalesNavigatorLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.some(
        (p) =>
          (p.linkedin_accounts ?? [])[0]?.linkedin_account_type ===
          "sales_navigator",
      ),
  });

  const {
    data: campaigns,
    isLoading,
    isFetching,
    refetch: allRefetch,
  } = useQuery(campaignApi.all({ lightweight: true }));
  const {
    data: campaignStats,
    isLoading: areCampaignStatsLoading,
    refetch: withStatsRefetch,
  } = useQuery(campaignApi.withStats);
  const { data: enhancedCampaignStats, refetch: enhancedStatsRefetch } =
    useQuery(campaignApi.enhancedStats);

  // Feature check for campaign creation
  const {
    data: campaignCreationFeatureAccess,
    refetch: refetchCampaignCreationFeatureAccess,
  } = useQuery(featureCheckApi.check(["campaign", "linkedinCampaigns"]));
  const featureName =
    selectedTab === "linkedin" ? "linkedinCampaigns" : "campaign";
  const { open: openModal } = useCreditCheckModal({
    ...(
      campaignCreationFeatureAccess as Record<string, FeatureCheckResponse>
    )?.[featureName],
  });

  const queryClient = useQueryClient();

  const { mutateAsync: deleteCampaign, isPending: isDeleting } =
    useDeleteCampaign();
  const { mutateAsync: updateCampaign, isPending: isUpdating } =
    useUpdateCampaign();

  const { encodedKey, encodedNoValue, isChanged } = handleWorkspaceChanged();

  const { mutateAsync: cloneCampaign, isPending: isCloning } =
    useCloneCampaign();

  const { data: linkedInCampaigns, isLoading: areLinkedInCampaignsLoading } =
    useQuery({
      ...linkedinApi.getCampaigns(
        user?.user?.id,
        user?.user?.app_metadata?.current_workspace_id,
      ),
      enabled:
        !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
      refetchInterval: 300000,
      refetchIntervalInBackground: true,
      refetchOnWindowFocus: true,
      select: (data) => {
        if (
          !user.user ||
          user.user.app_metadata?.current_workspace_id !==
            "3fdc7955-74d3-4da6-8dd0-60c1c7e0c690"
        ) {
          return data;
        }

        return {
          ...data,
          campaigns: data.campaigns.map((campaign) =>
            campaign.reachPilotCampaignId ===
            "b0f7295f-7ce4-407d-a00a-2a56940691af"
              ? (mockLinkedInResponse
                  .campaigns[0] as unknown as LinkedInCampaign)
              : campaign,
          ),
        };
      },
    });

  const reachPilotCampaigns = campaigns?.length
    ? campaigns.map(({ id, name, type }) => ({ campaignId: id, name, type }))
    : null;

  useEffect(() => {
    if (!isFetching && isChanged) {
      if (encodedKey) {
        window.localStorage.setItem(encodedKey, encodedNoValue);
      }
    }
  }, [isFetching, isChanged, encodedKey, encodedNoValue]);

  const pauseOrStartCampaign = async (
    campaignId: string,
    status: CampaignStatus,
  ) => {
    const isResuming = status !== "Running";

    await updateCampaign({
      status: isResuming ? "Running" : "Paused",
      id: campaignId,
      // Clear pause_reason when resuming the campaign
      ...(isResuming && { pause_reason: null }),
    });

    isResuming
      ? toast.success("Campaign started")
      : toast.success("Campaign paused");
    allRefetch();
    handleClose();
    withStatsRefetch();
    enhancedStatsRefetch();
  };

  if (isLoading || areLinkedInCampaignsLoading) {
    return (
      <div className="flex items-center justify-center">
        <Loader position="relative my-4" size={30} />
      </div>
    );
  }

  const handleCreateCampaign = async (type: string = "") => {
    const { data: campaignCreationFeatureAccess } =
      await refetchCampaignCreationFeatureAccess();

    const featureAccess = (
      campaignCreationFeatureAccess as Record<string, FeatureCheckResponse>
    )?.[featureName];
    if (!featureAccess?.allowed) {
      openModal(featureAccess);
      return;
    }

    if (type) {
      if (
        isMissingAccountInfo(companyDetail, sellerPersonas) ||
        !sellerPersonas?.some((p) => (p.linkedin_accounts || []).length > 0)
      ) {
        openAccountInfoMissingModal(type);
      } else {
        router.push(`/campaigns/new?type=${type}`);
      }
    } else {
      if (isMissingAccountInfo(companyDetail, sellerPersonas, mailboxes)) {
        openAccountInfoMissingModal();
      } else {
        router.push("/campaigns/new");
      }
    }
  };

  function getCampaignEmailStats(
    campaign: CampaignListItem &
      Pick<CampaignWithStats, "emails_sent" | "planned_emails"> &
      Pick<EnhancedCampaignWithStats, "total_leads"> & {
        accounts_with_leads_discovered?: number;
      },
  ) {
    const stats: Partial<
      Record<
        | "Total leads"
        | "Total emails"
        | "Total accounts"
        | "Yet to send"
        | "Sent",
        string | number
      >
    > = {};

    // Add total accounts for ABM campaigns
    if (
      campaign.type === campaignType.Values.ABM &&
      campaign.accounts_with_leads_discovered
    ) {
      stats["Total accounts"] = campaign.accounts_with_leads_discovered;
    }

    stats["Total leads"] = campaign.total_leads || campaign.lead_count;
    stats["Total emails"] = campaign.lead_count * 4;

    if (campaign.status !== campaignStatus.Values.Draft) {
      stats["Yet to send"] = campaign.planned_emails;
      stats["Sent"] = campaign.emails_sent;
    }

    return Object.entries(stats)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" | ");
  }

  async function handleCloneCampaign(campaignId: string) {
    try {
      const clonedCampaign = await cloneCampaign(campaignId);
      toast.success("Campaign cloned successfully");
      handleClose();
      router.push(`/campaigns/${clonedCampaign.id}/campaign-offer`);
    } catch (_error) {
      throw "An error has occurred while cloning the campaign. Please try again";
    }
  }

  function getCampaignDates(campaign: CampaignListItem) {
    const dates: Partial<
      Record<"Started" | "Ended" | "Estimated End", string>
    > = {};

    if (campaign.started_at) {
      dates.Started = formatDate(campaign.started_at);
    }
    if (campaign.ended_at) {
      dates.Ended = formatDate(campaign.ended_at);
    }
    if (
      campaign.started_at &&
      !campaign.ended_at &&
      campaign.type !== campaignType.Values["Trigger-Based"]
    ) {
      const estimatedEndDate = getCampaignEstimatedEndDate(
        campaign,
        campaigns ?? [],
        sellerPersonas ?? [],
        workspaceSetting?.max_emails_per_mailbox_per_day ?? 30,
      );

      if (estimatedEndDate) {
        dates["Estimated End"] = formatDate(estimatedEndDate);
        const today = new Date();
        const endDate = new Date(estimatedEndDate.toDate());
        const diffTime = endDate.getTime() - today.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return `${Object.entries(dates)
          .map(([key, value]) => `${key}: ${value}`)
          .join(" | ")} (in ${diffDays} days)`;
      }
    }

    return Object.entries(dates)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" | ");
  }

  async function onClickCloneCampaign(campaign: CampaignListItem) {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(null);

    const { data: campaignCreationFeatureAccess } =
      await refetchCampaignCreationFeatureAccess();

    const featureAccess = (
      campaignCreationFeatureAccess as Record<string, FeatureCheckResponse>
    )?.[featureName];
    if (!featureAccess?.allowed) {
      openModal(featureAccess);
      return;
    }

    setCampaignAction({
      type: "clone",
      id: campaign?.id,
    });
    setIsCampaignAction(true);
  }

  async function handleDeleteCampaign(
    campaignId: string,
    reachPilotCampaignId: string,
  ) {
    try {
      if (reachPilotCampaignId) {
        const existsInSupabase = (campaigns || []).some(
          (c) => c.id === reachPilotCampaignId,
        );
        await deleteLinkedInCampaign({ campaignId });
        if (existsInSupabase) {
          await deleteCampaign(reachPilotCampaignId);
        }
      } else {
        await deleteCampaign(campaignId);
      }

      handleClose();
      toast.success("Campaign deleted successfully");
      queryClient.invalidateQueries(subscriptionApi.current);
    } catch (_error) {
      throw "An error has occurred while deleting the campaign. Please try again";
    }
  }

  function onClickDeleteCampaign(campaign: CampaignListItem) {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(null);

    setCampaignAction({
      type: "delete",
      id: campaign.id,
    });
    setIsCampaignAction(true);
  }

  function onClickDeleteLinkedInCampaign(
    campaignId: string,
    campaignName: string,
    reachPilotCampaignId: string,
  ) {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(null);

    setCampaignAction({
      type: "delete",
      id: campaignId,
      campaignName: campaignName,
      IsLiCampaign: true,
      reachPilotCampaignId: reachPilotCampaignId,
    });
    setIsCampaignAction(true);
  }

  function onPauseAndStartCampaign(
    campaignId: string,
    status: CampaignStatus,
    name: string,
  ) {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(null);

    const isRunning = status === "Running";
    const action = isRunning ? "pause" : "start";

    setCampaignAction({
      type: action,
      campaignId: campaignId,
      name: name,
      status: status,
    });
    setIsCampaignAction(true);
  }

  const handleClose = () => {
    setIsCampaignAction(false);
    setCampaignAction({
      type: "",
      campaignId: "",
      campaignName: "",
      status: null,
      name: "",
      id: "",
    });
    // Close any open dropdown
    setDropdownOpen(null);
  };

  // Helper to filter and sort campaigns
  function filterAndSortCampaigns(
    campaigns: CampaignListItem[],
    type: string,
  ): CampaignListItem[] {
    let filtered: CampaignListItem[] = [];
    if (type === "email") {
      filtered = campaigns.filter(
        (c: CampaignListItem) =>
          !isLinkedInCampaignType(c.type) && !isIntentCampaign(c.type),
      );
    } else if (type === "linkedin") {
      filtered = campaigns.filter(
        (c: CampaignListItem) =>
          isLinkedInCampaignType(c.type) || isIntentCampaign(c.type),
      );
    } else {
      filtered = [...campaigns];
    }
    // Sort: running campaigns first
    return [
      ...filtered.filter(
        (c: CampaignListItem) => c.status === campaignStatus.Values.Running,
      ),
      ...filtered.filter(
        (c: CampaignListItem) => c.status !== campaignStatus.Values.Running,
      ),
    ];
  }

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <h2 className="flex items-center text-2xl font-semibold text-white">
          <LayoutDashboard className="mr-2 h-5 w-5 text-zinc-400" />
          Your Campaigns
        </h2>
        {campaigns && (
          <div className="text-sm text-zinc-500">
            Showing{" "}
            {(() => {
              if (selectedTab === "all") {
                return campaigns.length;
              }
              if (selectedTab === "email") {
                return campaigns.filter(
                  (camp: CampaignListItem) =>
                    !isLinkedInCampaignType(camp.type) &&
                    !isIntentCampaign(camp.type),
                ).length;
              }
              if (selectedTab === "linkedin") {
                return campaigns.filter(
                  (camp: CampaignListItem) =>
                    isLinkedInCampaignType(camp.type) ||
                    isIntentCampaign(camp.type),
                ).length;
              }
              return 0;
            })()}{" "}
            campaigns
          </div>
        )}
      </div>
      {/* Show filter tabs only if showFilter is true */}
      {showFilter && (
        <div className="mb-6 flex w-full justify-start">
          <div className="inline-flex h-auto rounded-full border border-zinc-800 bg-zinc-900 p-0.5 shadow-sm">
            <button
              className={`mr-0.5 flex items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-150 ${selectedTab === "email" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
              onClick={() => onChangeTab("email")}
              type="button">
              <Mail className="mr-1.5 h-3.5 w-3.5" />
              Email Campaigns
            </button>
            <button
              className={`flex items-center rounded-full px-4 py-1.5 text-xs font-medium transition-colors duration-150 ${selectedTab === "linkedin" ? "bg-zinc-800 text-white" : "text-zinc-400"}`}
              onClick={() => onChangeTab("linkedin")}
              type="button">
              <Linkedin className="mr-1.5 h-3.5 w-3.5" />
              LinkedIn Campaigns
            </button>
          </div>
        </div>
      )}
      {(selectedTab === "email" || selectedTab === "all") && (
        <div>
          {isFetching && isChanged && (
            <div className="pointer-events-none fixed left-1/2 top-1/2 z-50 -translate-x-1/2 -translate-y-1/2 transform">
              <div
                className="h-20 w-20 rounded-full border-4 border-solid border-white border-t-transparent"
                style={{ animation: "spin 1s linear infinite" }}></div>
            </div>
          )}
          {campaigns &&
            campaigns.filter(
              (camp: CampaignListItem) =>
                !isLinkedInCampaignType(camp.type) &&
                !isIntentCampaign(camp.type),
            ).length == 0 &&
            selectedTab == "email" && (
              <div className="mt-20 flex flex-col items-center justify-center">
                <h3 className="mb-10 text-3xl">No campaigns to display</h3>
                <Button
                  onClick={() => handleCreateCampaign()}
                  className="h-auto px-8 py-4">
                  <PlusIcon className="min-h-5 min-w-5" />
                  Create a campaign
                </Button>
              </div>
            )}
          {campaigns &&
            filterAndSortCampaigns(
              campaigns,
              selectedTab === "email" ? "email" : "all",
            )
              .filter(
                (campaign: CampaignListItem) =>
                  !isLinkedInCampaignType(campaign.type) &&
                  !isIntentCampaign(campaign.type),
              )
              .map((campaign: CampaignListItem) => {
                const cs = campaignStats?.find(
                  (c) => c.campaign_id === campaign.id,
                );
                const ecs = enhancedCampaignStats?.find(
                  (c) => c.campaign_id === campaign.id,
                );
                const isTrackingDisabled =
                  campaign.performance_tracking_enabled === false;
                return (
                  <div
                    key={campaign.id}
                    className="mb-8 overflow-hidden rounded-2xl border border-[#ffffff14] bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] shadow-lg hover:border-[#ffffff0f]">
                    <div className="border-b border-zinc-800 bg-[#070709f7]">
                      <div className="flex items-center justify-between p-3">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-medium text-white">
                            {campaign.name}
                          </h3>
                          <TypeBadge type={campaign.type} platform="Email" />
                          <StatusBadge status={campaign.status} />

                          {campaign?.started_at ? (
                            <div className="flex items-center justify-between bg-[#070709f7] px-4 py-3 text-xs text-zinc-500">
                              {getCampaignDates(campaign)}
                            </div>
                          ) : null}
                        </div>
                        <div className="flex space-x-2">
                          <Tooltip content="View detailed stats">
                            <Link
                              href={`/campaign-detailed-stats/${campaign.id}`}>
                              <Button
                                variant="default"
                                className="h-8 border border-zinc-700 bg-black text-white hover:bg-zinc-800">
                                <LayoutDashboard className="mr-2 h-4 w-4" />
                                View Details
                              </Button>
                            </Link>
                          </Tooltip>

                          {campaign.status !==
                            campaignStatus.Values.Completed &&
                            user.canEdit && (
                              <Tooltip content="Edit campaign">
                                <Link
                                  href={`/campaigns/${campaign.id}/${campaign?.metadata?.wizard?.lastVisitedStep}`}>
                                  <Button variant="outline" className="h-8">
                                    <Edit className="h-4 w-4" />
                                  </Button>
                                </Link>
                              </Tooltip>
                            )}

                          <DropdownMenu
                            open={dropdownOpen === campaign.id}
                            onOpenChange={(open) =>
                              setDropdownOpen(open ? campaign.id : null)
                            }>
                            <DropdownMenuTrigger asChild>
                              <Button
                                variant="outline"
                                className="h-8"
                                onKeyDown={(e) => {
                                  if (e.key === "Enter") {
                                    e.preventDefault();
                                  }
                                }}>
                                <EllipsisVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>

                            <DropdownMenuContent
                              side="bottom"
                              align="end"
                              className="min-w-[160px] border border-white/10 bg-[#1a1a1a]">
                              {campaign.status !==
                                campaignStatus.Values.Draft && (
                                <DropdownMenuItem
                                  className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                                  asChild>
                                  <Link
                                    className="flex items-center gap-2"
                                    href={`/campaigns/${campaign.id}/${campaign?.metadata?.wizard?.lastVisitedStep}`}>
                                    <Eye className="h-5 w-5" />
                                    View
                                  </Link>
                                </DropdownMenuItem>
                              )}

                              {campaign.status !==
                                campaignStatus.Values.Draft && (
                                <DropdownMenuItem className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200">
                                  <Link
                                    href={`/unibox?id=${campaign.id}&type=campaign&page=0&page_size=20`}
                                    className="flex items-center gap-2">
                                    <EnvelopeIcon className="sh-4 w-4" />
                                    View Emails
                                  </Link>
                                </DropdownMenuItem>
                              )}

                              {(campaign.status ===
                                campaignStatus.Enum.Paused ||
                                campaign.status ===
                                  campaignStatus.Enum.Running) &&
                                user.canEdit && (
                                  <DropdownMenuItem
                                    className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                                    onClick={() => {
                                      onPauseAndStartCampaign(
                                        campaign.id,
                                        campaign.status,
                                        campaign.name,
                                      );
                                    }}>
                                    {campaign.status ===
                                    campaignStatus.Values.Running ? (
                                      <PauseIcon className="h-4 w-4" />
                                    ) : (
                                      <PlayIcon className="h-4 w-4" />
                                    )}

                                    {campaign.status ===
                                    campaignStatus.Values.Running
                                      ? "Pause campaign"
                                      : "Start campaign"}
                                  </DropdownMenuItem>
                                )}

                              {(campaign.status ===
                                campaignStatus.Enum.Paused ||
                                campaign.status ===
                                  campaignStatus.Enum.Running) &&
                                user.canEdit && (
                                  <DropdownMenuItem
                                    className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                                    onClick={() => {
                                      setDropdownOpen(null);
                                      setIsStopSequenceModalOpen(true);
                                      setCampaignAction({
                                        type: "stopSequenceForLead",
                                        campaignId: campaign.id,
                                      });
                                    }}>
                                    <UserMinus />
                                    Stop Sequence for Lead
                                  </DropdownMenuItem>
                                )}

                              {(campaign.type ===
                                campaignType.Values["Existing leads"] ||
                                campaign.type === campaignType.Values["ABM"] ||
                                campaign.type ===
                                  campaignType.Values["LinkedIn CSV Upload"]) &&
                                user.canEdit && (
                                  <DropdownMenuItem
                                    className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                                    onClick={() => {
                                      setDropdownOpen(null);
                                      setSelectedCampaignForAddLeads(campaign);
                                      setIsAddLeadsModalOpen(true);
                                    }}>
                                    <Users className="h-4 w-4" />
                                    {campaign.type ===
                                    campaignType.Values["Existing leads"]
                                      ? "Add New Leads"
                                      : "Add New Domains"}
                                  </DropdownMenuItem>
                                )}

                              {user.canEdit && (
                                <>
                                  <DropdownMenuItem
                                    className="flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                                    onClick={() =>
                                      onClickCloneCampaign(campaign)
                                    }>
                                    <ClipboardCopy className="h-5 w-5" />
                                    Clone
                                  </DropdownMenuItem>

                                  <DropdownMenuItem
                                    className="flex cursor-pointer items-center px-3 py-2 text-sm text-red-400 hover:!bg-white/5 hover:!text-red-300"
                                    onClick={() =>
                                      onClickDeleteCampaign(campaign)
                                    }>
                                    <Trash className="h-5 w-5" />
                                    Delete
                                  </DropdownMenuItem>
                                </>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>

                      {campaign.status === campaignStatus.Values.Paused &&
                        campaign.pause_reason && (
                          <div className="flex items-center gap-2 border-y border-amber-400/20 bg-amber-400/10 px-3 py-2 text-sm text-amber-400">
                            <TriangleAlert className="h-4 w-4" />
                            Campaign paused - {campaign.pause_reason}
                          </div>
                        )}
                    </div>
                    <div className="p-0">
                      <div className="grid grid-cols-6 gap-0">
                        <StatCell
                          label="Open rate"
                          isLoading={areCampaignStatsLoading}
                          value={cs ? `${Math.ceil(cs.open_rate)}` : "N/A"}
                          helpText="Percentage of recipients who opened your email"
                          isRight
                          isTrackingDisabled={isTrackingDisabled}
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Open rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Click rate"
                          value={cs ? `${Math.ceil(cs.click_rate)}` : "N/A"}
                          helpText="Percentage of recipients who clicked a link in your email"
                          isTrackingDisabled={isTrackingDisabled}
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Click rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Reply rate"
                          value={cs ? `${Math.ceil(cs.reply_rate)}` : "N/A"}
                          helpText="Percentage of recipients who replied to your email"
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Reply rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Warm Reply rate"
                          value={
                            cs ? `${Math.ceil(cs.warm_reply_rate)}` : "N/A"
                          }
                          helpText="Percentage of replies that were positive or showed interest"
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Warm Reply rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Unsubscribe rate"
                          value={
                            cs ? `${Math.ceil(cs.unsubscribe_rate)}` : "N/A"
                          }
                          helpText="Percentage of recipients who unsubscribed"
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Unsubscribe rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Bounce rate"
                          value={cs ? `${Math.ceil(cs.bounce_rate)}` : "N/A"}
                          helpText="Percentage of emails that weren't delivered"
                          isLeft
                          isPercentage
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Bounce rate"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />
                      </div>

                      <div className="grid grid-cols-6 gap-0 border-t border-zinc-800/40">
                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Opens"
                          value={cs ? cs.opens : "N/A"}
                          helpText="Number of times your emails were opened"
                          isRight
                          isTrackingDisabled={isTrackingDisabled}
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Opens"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Link clicks"
                          value={cs ? cs.link_clicks : "N/A"}
                          helpText="Number of clicks on links in your emails"
                          isTrackingDisabled={isTrackingDisabled}
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Link clicks"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Replies"
                          value={cs ? cs.replies : "N/A"}
                          helpText="Number of recipients who replied to your email"
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Replies"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Warm replies"
                          value={cs ? cs.warm_replies : "N/A"}
                          helpText="Number of positive or interested replies"
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Warm replies"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Unsubscribes"
                          value={cs ? cs.unsubscribes : "N/A"}
                          helpText="Number of recipients who unsubscribed"
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Unsubscribes"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />

                        <StatCell
                          isLoading={areCampaignStatsLoading}
                          label="Bounces"
                          value={cs ? cs.bounces : "N/A"}
                          helpText="Number of emails that weren't delivered"
                          isLeft
                          campaignId={campaign.id}
                          campaignType="email"
                          metricType="Bounces"
                          campaignName={campaign.name}
                          actualCampaignType={campaign.type}
                        />
                      </div>

                      <div className="flex items-center justify-between border-t border-t-[#ffffff0f] bg-[#070709f7] px-4 py-3 text-xs text-neutral-400">
                        <div className="flex items-center gap-2">
                          {(() => {
                            const stats = getCampaignEmailStats({
                              ...campaign,
                              emails_sent: cs?.emails_sent || 0,
                              planned_emails: cs?.planned_emails || 0,
                              total_leads: ecs?.total_leads || 0,
                              accounts_with_leads_discovered:
                                ecs?.accounts_with_leads_discovered || 0,
                            });

                            // Parse the stats string and create simple text components (no hover)
                            const statEntries = stats.split(" | ");
                            return statEntries.map((stat, index) => {
                              const [label, value] = stat.split(": ");
                              return (
                                <React.Fragment key={label}>
                                  <span className="text-xs text-neutral-400">
                                    {label}:{" "}
                                    <span className="font-semibold">
                                      {value}
                                    </span>
                                  </span>
                                  {index < statEntries.length - 1 && (
                                    <span> | </span>
                                  )}
                                </React.Fragment>
                              );
                            });
                          })()}
                        </div>
                        <div className="flex items-center">
                          Created: {formatDate(campaign.created_at)} | Updated:{" "}
                          {formatDate(campaign.updated_at)}
                          <div className="ml-4 flex items-center">
                            <span>Id: {campaign.id.slice(0, 4)}...</span>
                            <Tooltip content="Copy campaign id">
                              <Button
                                onClick={() => {
                                  navigator.clipboard.writeText(
                                    campaign.id.toString() || "",
                                  );
                                  toast.success("Copied!", {
                                    id: campaign.id.toString(),
                                  });
                                }}
                                className="group ml-1 max-h-5 !min-w-5 max-w-5 border-0 bg-transparent !p-0 hover:!bg-[#1e293b]">
                                <Clipboard className="h-3.5 w-3.5 text-zinc-500 duration-200 group-hover:text-zinc-400" />
                              </Button>
                            </Tooltip>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
        </div>
      )}
      {(selectedTab === "linkedin" || selectedTab === "all") &&
        campaigns
          ?.filter((c: CampaignListItem) => isIntentCampaign(c.type))
          .map((intentCampaign: CampaignListItem) => (
            <div
              key={intentCampaign.id}
              className="mb-6 overflow-hidden rounded-2xl border border-[#ffffff14] bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] shadow-lg">
              <div className="flex items-center justify-between border-b border-zinc-800 bg-[#070709f7] p-3">
                <div className="flex items-center space-x-3">
                  <h3 className="font-medium text-white">
                    {intentCampaign.name}
                  </h3>
                  <TypeBadge type={intentCampaign.type} platform="LinkedIn" />
                  <StatusBadge status={intentCampaign.status} />
                </div>
                <div className="flex items-center space-x-2">
                  {(intentCampaign.status === campaignStatus.Enum.Paused ||
                    intentCampaign.status === campaignStatus.Enum.Running) &&
                    user.canEdit && (
                      <Button
                        variant="outline"
                        className="h-8"
                        onClick={() =>
                          onPauseAndStartCampaign(
                            intentCampaign.id,
                            intentCampaign.status,
                            intentCampaign.name,
                          )
                        }>
                        {intentCampaign.status ===
                        campaignStatus.Values.Running ? (
                          <PauseIcon className="mr-1 h-3.5 w-3.5" />
                        ) : (
                          <PlayIcon className="mr-1 h-3.5 w-3.5" />
                        )}
                        {intentCampaign.status === campaignStatus.Values.Running
                          ? "Pause"
                          : "Start"}
                      </Button>
                    )}
                </div>
              </div>
              {intentCampaign.status === campaignStatus.Values.Paused &&
                intentCampaign.pause_reason && (
                  <div className="flex items-center gap-2 border-b border-amber-400/20 bg-amber-400/10 px-3 py-2 text-sm text-amber-400">
                    <TriangleAlert className="h-4 w-4" />
                    Campaign paused - {intentCampaign.pause_reason}
                  </div>
                )}
              <div className="flex items-center justify-between px-4 py-3 text-xs text-zinc-400">
                <span>
                  Keywords:{" "}
                  {intentCampaign.intent_config?.keywords?.join(", ") || "N/A"}
                </span>
                <span>
                  Mode:{" "}
                  {intentCampaign.intent_config?.dry_run === false
                    ? "Live"
                    : "Dry Run"}
                </span>
              </div>
            </div>
          ))}
      {(selectedTab === "linkedin" || selectedTab === "all") &&
        linkedInCampaigns?.campaigns &&
        linkedInCampaigns?.campaigns.length > 0 && (
          <LinkedinCampaignList
            dropdownOpen={dropdownOpen}
            setDropdownOpen={setDropdownOpen}
            linkedInCampaigns={linkedInCampaigns}
            areLinkedInCampaignsLoading={areLinkedInCampaignsLoading}
            reachPilotCampaigns={reachPilotCampaigns}
            onClickDeleteLinkedInCampaign={onClickDeleteLinkedInCampaign}
          />
        )}
      {selectedTab === "linkedin" &&
        (!linkedInCampaigns?.campaigns ||
          linkedInCampaigns?.campaigns.length === 0) &&
        !campaigns?.some((c: CampaignListItem) => isIntentCampaign(c.type)) && (
          <div className="mt-20 flex flex-col items-center justify-center">
            <h3 className="mb-10 text-3xl">No LinkedIn campaigns to display</h3>
            <Button
              onClick={() => handleCreateCampaign("LinkedIn")}
              className="h-auto px-8 py-4">
              <PlusIcon className="min-h-5 min-w-5" />
              Create a LinkedIn campaign
            </Button>
          </div>
        )}

      <StopSequenceForLeadModal
        open={isStopSequenceModalOpen}
        onOpenChange={(open) => {
          setIsStopSequenceModalOpen(open);
          if (!open) {
            setDropdownOpen(null);
          }
        }}
        campaignId={campaignAction.campaignId || ""}
      />

      {selectedCampaignForAddLeads && (
        <AddLeadsToExistingCampaignModal
          isOpen={isAddLeadsModalOpen}
          onClose={() => {
            setIsAddLeadsModalOpen(false);
            setSelectedCampaignForAddLeads(null);
            setDropdownOpen(null);
          }}
          campaign={selectedCampaignForAddLeads}
          onSuccess={() => {
            // Refresh the campaign list
            invalidateAllCampaignQueries(queryClient);
          }}
        />
      )}

      <CampaignActionModel
        isOpen={isCampaignAction}
        isOnOpenChange={setIsCampaignAction}
        handleClose={handleClose}
        icon={
          campaignAction.type === "clone"
            ? [<ClipboardCopy key="icons" className="h-5 w-5" />]
            : campaignAction.type === "delete"
              ? [<Trash key="icons" className="h-5 w-5" />]
              : campaignAction.type === "pause"
                ? [<PauseIcon key="icons" className="h-4 w-4" />]
                : campaignAction.type === "start"
                  ? [<PlayIcon key="icons" className="h-4 w-4" />]
                  : []
        }
        title={
          campaignAction.type === "clone"
            ? "Cloning Campaign"
            : campaignAction.type === "delete"
              ? "Delete Campaign"
              : campaignAction.type === "pause"
                ? "Pause Campaign"
                : campaignAction.type === "start"
                  ? "Start Campaign"
                  : ""
        }
        btnClassName={
          campaignAction.type === "start" ||
          campaignAction.type === "pause" ||
          campaignAction.type === "clone"
            ? "bg-white hover:bg-white text-black hover:text-black"
            : ""
        }
        handleSubmit={() => {
          if (campaignAction.type === "clone") {
            handleCloneCampaign(campaignAction?.id || "");
          } else if (campaignAction.type === "delete") {
            handleDeleteCampaign(
              campaignAction.id || "",
              campaignAction.reachPilotCampaignId || "",
            );
          } else if (
            campaignAction.type === "pause" ||
            campaignAction.type === "start"
          ) {
            pauseOrStartCampaign(
              campaignAction.campaignId || "",
              campaignAction.status || "Paused",
            );
          }
        }}
        isLoading={
          isCloning || isDeleting || isUpdating || isDeletingLinkedInCampaign
        }
        btnText={
          campaignAction.type === "clone"
            ? "Got it"
            : campaignAction.type === "delete"
              ? "Delete Campaign"
              : campaignAction.type === "pause"
                ? "Pause Campaign"
                : campaignAction.type === "start"
                  ? "Start Campaign"
                  : ""
        }
        titleDescription={
          campaignAction.type === "pause"
            ? "Are you sure you want to pause?"
            : campaignAction.type === "start"
              ? "Are you sure you want to start?"
              : ""
        }
        description={
          campaignAction.type === "clone"
            ? "We are cloning this campaign. You can change its name in the Launch campaign step."
            : campaignAction.type === "delete"
              ? "Are you sure want to delete this campaign? This action can not be undone."
              : campaignAction.type === "pause"
                ? "Now, You can restart it later on but If you want to make changes, you need to clone this campaign, make edits to the clone, and start that campaign."
                : campaignAction.type === "start"
                  ? "Once you start this campaign, it will begin running immediately. You won't be able to make changes unless you pause it or create a clone."
                  : ""
        }
        variant={campaignAction.type === "delete" ? "destructive" : null}
      />
    </div>
  );
};

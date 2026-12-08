"use client";
import {
  LinkedInCampaign,
  LinkedInCampaignResponse,
  LinkedInCampaignStatus,
  LinkedInCampaignStatusType,
} from "@/types/linkedin";

import React, { useEffect } from "react";
import Link from "next/link";
import { PauseIcon, PlayIcon, EnvelopeIcon } from "@heroicons/react/24/solid";
import { useUser } from "@/client/hooks/useUser";
import toast from "react-hot-toast";
import { formatDate } from "@/common/utils/dayjs";
import { useConfirmationModal } from "../../modals/confirmation/hooks/useConfirmationModal";
import {
  useGenerateLinkedInCampaign,
  usePauseLinkedInCampaign,
  useResumeLinkedInCampaign,
} from "@/client/api/mutations/linkedin";
import { useCloneCampaign } from "@/client/api/mutations/campaign";
import { AxiosError } from "axios";
import { useRouter } from "next/navigation";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import {
  Clipboard,
  ClipboardCopy,
  Edit,
  EllipsisVertical,
  Eye,
  LayoutDashboard,
  Trash,
} from "lucide-react";

import { Button } from "@/client/components/ui/button";
import { StatCell } from "./CampaignList";
import Tooltip from "../../common/INTooltip";
import { TypeBadge } from "@/client/components/common/TypeBadge";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "../../modals/credit-check/hooks/useCreditCheckModal";
import { useQuery } from "@tanstack/react-query";

type LinkedInCampaignProps = {
  // If defined, form is for editing a campaign
  dropdownOpen: string | null;
  setDropdownOpen: (isOpen: string | null) => void;
  areLinkedInCampaignsLoading: boolean;
  linkedInCampaigns: LinkedInCampaignResponse;
  reachPilotCampaigns:
    | { campaignId?: string; name?: string; type?: string }[]
    | null;
  onClickDeleteLinkedInCampaign: (
    campaignId: string,
    campaignName: string,
    reachPilotCampaignId: string,
  ) => void;
};

const LinkedinCampaignList = ({
  dropdownOpen,
  setDropdownOpen,
  linkedInCampaigns,
  areLinkedInCampaignsLoading,
  reachPilotCampaigns,
  onClickDeleteLinkedInCampaign,
}: LinkedInCampaignProps) => {
  const router = useRouter();
  const user = useUser();
  const { open: openConfirmationModal } = useConfirmationModal();
  const { mutateAsync: PauseLinkedInCampaign } = usePauseLinkedInCampaign();
  const { mutateAsync: ResumeLinkedInCampaign } = useResumeLinkedInCampaign();
  const { mutateAsync: cloneCampaign } = useCloneCampaign();
  const {
    mutateAsync: generateLinkedInCampaign,
    error: LinkedInCampaignError,
  } = useGenerateLinkedInCampaign();

  const {
    data: campaignCreationFeatureAccess,
    refetch: refetchCampaignCreationFeatureAccess,
  } = useQuery({
    ...featureCheckApi.check(["linkedinCampaigns"]),
    enabled: false,
  });

  const { open: openModal } = useCreditCheckModal({
    ...campaignCreationFeatureAccess,
  });
  useEffect(() => {
    if (LinkedInCampaignError instanceof AxiosError) {
      toast.error(LinkedInCampaignError.response?.data.message);
      return;
    }
  }, [LinkedInCampaignError]);

  const getCreatedAndUpdatedDates = (campaign: LinkedInCampaign) => {
    const dates: Partial<Record<"Created" | "Updated", string>> = {
      Created: formatDate(campaign.createdAt),
      Updated: formatDate(campaign.updatedAt),
    };
    return Object.entries(dates)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" | ");
  };

  function getCampaignLinkedInMessageStats(campaign: LinkedInCampaign) {
    const stats: Partial<
      Record<
        "Total leads" | "Total Messages" | "Yet to send" | "Sent",
        string | number
      >
    > = {
      "Total leads": campaign.total_recipients,
      "Total Messages": campaign.total_recipients * 4,
    };

    if (campaign.status !== LinkedInCampaignStatusType.DRAFT) {
      stats["Yet to send"] =
        campaign.total_recipients * 4 -
        Object.values(campaign.follow_ups_sent).reduce(
          (total, count) => total + count,
          0,
        );
      stats["Sent"] = Object.values(campaign.follow_ups_sent).reduce(
        (total, count) => total + count,
        0,
      );
    }

    return Object.entries(stats)
      .map(([key, value]) => `${key}: ${value}`)
      .join(" | ");
  }

  function onPauseAndStartLiCampaign(
    campaignId: string,
    status: LinkedInCampaignStatusType,
    name: string,
    liEmail: string,
  ) {
    const isRunning = status === LinkedInCampaignStatusType.IN_PROGRESS;
    const action = isRunning
      ? LinkedInCampaignStatusType.PAUSED
      : LinkedInCampaignStatusType.START;
    const variant = isRunning ? "danger" : "success";

    openConfirmationModal({
      title: `${action} campaign`,
      confirmButtonText: action,
      variant,
      description: (
        <>
          Are you sure you want to {action.toLowerCase()} the campaign"
          <b>{name}</b>"?
        </>
      ),
      onConfirm: () =>
        pauseOrStartCampaign(campaignId, status, action, liEmail),
    });
  }

  async function onClickCloneCampaign(campaign: LinkedInCampaign) {
    const { data: campaignCreationFeatureAccess } =
      await refetchCampaignCreationFeatureAccess();

    if (!campaignCreationFeatureAccess?.allowed) {
      openModal(campaignCreationFeatureAccess);
      return;
    }

    openConfirmationModal({
      title: "Clone campaign",
      confirmButtonText: "Clone",
      description: (
        <>
          Cloning a campaign will copy over all the information about the
          campaign and let you edit it before launching
          <br />
          Are you sure you want to clone{" "}
          <strong>"{campaign.campaignName}"</strong>?
        </>
      ),
      onConfirm: () => {
        return handleCloneCampaign(campaign);
      },
    });
  }
  async function handleCloneCampaign(campaign: LinkedInCampaign) {
    try {
      const reachPilotCamp = reachPilotCampaigns?.find(
        ({ name }) => name == campaign.campaignName,
      );
      if (reachPilotCamp && reachPilotCamp.campaignId) {
        const clonedCampaign = await cloneCampaign(reachPilotCamp?.campaignId);
        const prospects = [] as string[];
        if (clonedCampaign) {
          clonedCampaign?.campaign_company?.buyer_personas?.forEach(
            (buyerPersona) => {
              buyerPersona.leads.people.forEach((lead) =>
                lead.linkedin_url ? prospects.push(lead.linkedin_url) : null,
              );
            },
          );

          const targetLeadCount = clonedCampaign.lead_count;
          if (prospects.length > targetLeadCount) {
            prospects.length = targetLeadCount;
          } else if (prospects.length < targetLeadCount) {
            const originalProspects = [...prospects];
            while (prospects.length < targetLeadCount) {
              const remainingCount = targetLeadCount - prospects.length;
              const prospectsToAdd = originalProspects.slice(0, remainingCount);
              prospects.push(...prospectsToAdd);
            }
          }
        }

        const body = {
          campaignName: clonedCampaign.name,
          liEmail: campaign.liEmail || "",
          type: campaign.type || "custom",
          prospects,
          sending_schedule: campaign.sending_schedule,
          current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
          isDraftCampaign: true,
          campaign_company: clonedCampaign?.campaign_company,
          reachPilotCampaignId: clonedCampaign.id,
          total_recipients: clonedCampaign.lead_count,
          excludeLeadsFromCampaignIds:
            clonedCampaign.exclude_leads_from_campaign_ids,
        };
        await generateLinkedInCampaign(body);

        toast.success("Campaign cloned successfully");
        router.push(`/campaigns/${clonedCampaign.id}/campaign-offer`);
      }
    } catch (_error) {
      throw "An error has occurred while cloning the campaign. Please try again";
    }
  }

  const pauseOrStartCampaign = async (
    campaignId: string,
    status: LinkedInCampaignStatusType,
    action: string,
    liEmail: string,
  ) => {
    const body = {
      campaignId: campaignId,
      liEmail: liEmail,
    };
    if (action === LinkedInCampaignStatusType.PAUSED) {
      await PauseLinkedInCampaign({ campaignId, body });
    } else {
      await ResumeLinkedInCampaign({ campaignId, body });
    }

    status !== LinkedInCampaignStatusType.IN_PROGRESS
      ? toast.success("Campaign started")
      : toast.success("Campaign paused");
  };

  const getCampaignType = (reachPilotCampaignId: string) => {
    const campaign = reachPilotCampaigns?.find(
      (camp) => camp.campaignId === reachPilotCampaignId,
    );
    return campaign?.type || "LinkedIn";
  };

  return (
    <div>
      {linkedInCampaigns?.campaigns &&
        linkedInCampaigns.campaigns.length > 0 &&
        linkedInCampaigns.campaigns.map((campaign) => {
          const {
            recipients_awaiting_connection_request,
            connections_accepted,
            not_accepted,
            positive_responses,
            negative_responses,
            totalErrors,
            rates,
            follow_ups_sent,
          } = campaign;

          const sentMessageCount = Object.values(follow_ups_sent).reduce(
            (total, count) => total + count,
            0,
          );

          return (
            <div key={campaign._id}>
              <div className="animate-glow my-8 overflow-hidden rounded-2xl border border-[#ffffff14] bg-[radial-gradient(circle_at_20%_30%,rgba(25,25,28,0.85),rgba(12,12,14,0.98))] shadow-lg transition-transform last-of-type:mb-0 hover:-translate-y-[5px] hover:border-[#ffffff0f]">
                <div className="flex items-center justify-between border-b border-zinc-800 bg-[#070709f7] p-3">
                  <div className="flex items-center space-x-3">
                    <h3 className="font-medium text-white">
                      {campaign.campaignName}
                    </h3>
                    <TypeBadge
                      type={getCampaignType(campaign.reachPilotCampaignId)}
                      platform="LinkedIn"
                    />
                    <LiCampaignStatusBadge status={campaign.status} />
                  </div>
                  <div className="flex space-x-2">
                    <Tooltip content="View detailed stats">
                      <Link
                        href={`/linkedin-campaign-detailed-stats/${campaign.reachPilotCampaignId}`}>
                        <Button
                          variant="default"
                          className="h-8 border border-zinc-700 bg-black text-white hover:bg-zinc-800">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          View Details
                        </Button>
                      </Link>
                    </Tooltip>
                    {campaign.status !== LinkedInCampaignStatus.DRAFT && (
                      <Tooltip content="View Messages">
                        <Link
                          href={`/unibox?id=${campaign?.reachPilotCampaignId}&type=campaign&campaign_type=LinkedIn&page=0&page_size=20`}>
                          <Button variant="outline" className="h-8">
                            <EnvelopeIcon className="sh-4 w-4" />
                          </Button>
                        </Link>
                      </Tooltip>
                    )}

                    {(campaign.status === LinkedInCampaignStatus.IN_PROGRESS ||
                      campaign.status === LinkedInCampaignStatus.PAUSED) &&
                      user.canEdit && (
                        <Tooltip
                          content={
                            campaign.status ===
                            LinkedInCampaignStatus.IN_PROGRESS
                              ? "Pause campaign"
                              : "Start campaign"
                          }>
                          <Button
                            variant="outline"
                            className="h-8"
                            onClick={() => {
                              onPauseAndStartLiCampaign(
                                campaign.reachPilotCampaignId,
                                campaign.status,
                                campaign.campaignName,
                                campaign.liEmail,
                              );
                            }}>
                            {campaign.status ===
                            LinkedInCampaignStatus.IN_PROGRESS ? (
                              <PauseIcon className="h-4 w-4" />
                            ) : (
                              <PlayIcon className="h-4 w-4" />
                            )}
                          </Button>
                        </Tooltip>
                      )}

                    {campaign.status === LinkedInCampaignStatus.DRAFT &&
                      user.canEdit && (
                        <Tooltip content="Edit campaign">
                          <Link
                            href={`/campaigns/${campaign.reachPilotCampaignId}/campaign-offer`}>
                            <Button variant="outline" className="h-8">
                              <Edit className="h-4 w-4" />
                            </Button>
                          </Link>
                        </Tooltip>
                      )}
                    <DropdownMenu
                      open={dropdownOpen === campaign._id}
                      onOpenChange={(isOpen) =>
                        setDropdownOpen(isOpen ? campaign._id : null)
                      }>
                      <DropdownMenuTrigger asChild>
                        <Button variant="outline" className="h-8">
                          <EllipsisVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>

                      <DropdownMenuContent className="min-w-[160px] border border-white/10 bg-[#1a1a1a]">
                        {campaign.status !== LinkedInCampaignStatus.DRAFT && (
                          <DropdownMenuItem
                            className="text-primary flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                            asChild>
                            <Link
                              href={`/campaigns/${campaign.reachPilotCampaignId}/campaign-offer`}>
                              <Eye className="mr-2 h-5 w-5" />
                              View
                            </Link>
                          </DropdownMenuItem>
                        )}

                        {user.canEdit && (
                          <>
                            <DropdownMenuItem
                              className="flex cursor-pointer items-center px-3 py-2 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200"
                              onClick={() => {
                                onClickCloneCampaign(campaign);
                              }}>
                              <ClipboardCopy className="mr-2 h-5 w-5" />
                              Clone
                            </DropdownMenuItem>

                            <DropdownMenuItem
                              className="flex cursor-pointer items-center px-3 py-2 text-sm text-red-400 hover:!bg-white/5 hover:!text-red-300"
                              onClick={() => {
                                onClickDeleteLinkedInCampaign(
                                  campaign._id,
                                  campaign.campaignName,
                                  campaign.reachPilotCampaignId,
                                );
                              }}>
                              <Trash className="mr-2 h-5 w-5" />
                              Delete
                            </DropdownMenuItem>
                          </>
                        )}
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
                <div className="p-0">
                  {/* First row - rates */}
                  <div className="grid grid-cols-6 gap-0">
                    <StatCell
                      label="Total Sent"
                      isLoading={areLinkedInCampaignsLoading}
                      value={sentMessageCount ?? "N/A"}
                      helpText="Total successfully sent messages to recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Sent"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Accepted Rate"
                      isPercentage
                      value={rates?.acceptanceRate ?? "N/A"}
                      helpText="percentage of successfully sent LinkedIn connection requests that were accepted by recipients."
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Accepted Rate"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="+Ve Replies Rate"
                      value={rates?.positiveResponseRate ?? "N/A"}
                      isPercentage
                      helpText="Percentage of LinkedIn messages that received a positive reply from recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="+Ve Replies Rate"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="-Ve replies Rate"
                      value={rates?.negativeResponseRate ?? "N/A"}
                      isPercentage
                      helpText="Percentage of LinkedIn messages that received a negative reply from recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="-Ve replies Rate"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="No Replies Rate"
                      isPercentage
                      value={rates?.noResponseRate ?? "N/A"}
                      helpText="Percentage of LinkedIn messages that did not receive any response from recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="No Replies Rate"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Error Rate"
                      isPercentage
                      value={rates?.errorRate ?? "N/A"}
                      helpText="percentage of LinkedIn messages or connection requests that failed to be delivered successfully."
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Error Rate"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />
                  </div>

                  {/* Second row - counts */}
                  <div className="grid grid-cols-6 gap-0 border-t border-zinc-800/40">
                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Awaiting"
                      value={recipients_awaiting_connection_request ?? "N/A"}
                      helpText="Total number of LinkedIn connection requests that are scheduled to be sent but have not yet been delivered to the recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Waiting"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Accepted"
                      value={connections_accepted ?? "N/A"}
                      helpText="Total number of connection request accepted by recipients."
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Accepted"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Positive replies"
                      value={positive_responses ?? "N/A"}
                      helpText="Total number of positive replies by recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Positive replies"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Negative replies"
                      value={negative_responses ?? "N/A"}
                      helpText="Total number of negative replies by recipients"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Negative replies"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Not Accepted"
                      value={not_accepted ?? "N/A"}
                      helpText="Total number of leads that has not accepted connection requests"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Not Accepted"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />

                    <StatCell
                      isLoading={areLinkedInCampaignsLoading}
                      label="Total Errors"
                      value={totalErrors ?? "N/A"}
                      helpText="Total number of messages/connect request that bounced due to a temporary error or a permanent error"
                      campaignId={campaign.reachPilotCampaignId}
                      campaignType="linkedin"
                      metricType="Total Errors"
                      campaignName={campaign.campaignName}
                      actualCampaignType={getCampaignType(
                        campaign.reachPilotCampaignId,
                      )}
                    />
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-t-[#ffffff0f] bg-[#070709f7] px-4 py-3 text-xs text-neutral-400">
                  <div className="flex items-center gap-2">
                    {(() => {
                      const stats = getCampaignLinkedInMessageStats({
                        ...campaign,
                      });

                      // Parse the stats string and create simple text components (no hover)
                      const statEntries = stats.split(" | ");
                      return statEntries.map((stat, index) => {
                        const [label, value] = stat.split(": ");
                        return (
                          <React.Fragment key={label}>
                            <span className="text-xs text-neutral-400">
                              {label}:{" "}
                              <span className="font-semibold">{value}</span>
                            </span>
                            {index < statEntries.length - 1 && <span> | </span>}
                          </React.Fragment>
                        );
                      });
                    })()}
                  </div>
                  <div className="flex items-center">
                    <div>{getCreatedAndUpdatedDates(campaign)}</div>

                    <div className="relative ml-4 flex items-center text-xs">
                      Id: {campaign._id.slice(0, 4)}...
                      <Tooltip content="Copy campaign id">
                        <Button
                          onClick={() => {
                            navigator.clipboard.writeText(
                              campaign._id.toString() || "",
                            );
                            toast.success("Copied!", {
                              id: campaign._id.toString(),
                            });
                          }}
                          className="group ml-1 max-h-5 !min-w-5 max-w-5 border-0 bg-transparent !p-0 hover:!bg-[#1e293b]">
                          <Clipboard className="h-3.5 w-3.5 text-zinc-500 duration-200 group-hover:text-zinc-400" />
                        </Button>
                      </Tooltip>
                    </div>
                  </div>
                </div>
                <div>
                  {campaign.error && (
                    <div className="flex items-center justify-between bg-[#070709f7] px-4 py-3 text-xs text-zinc-500">
                      <p className="text-red-500">Error: {campaign.error}</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          );
        })}
    </div>
  );
};

export default LinkedinCampaignList;

export type CampaignStatusBadgeConfig = {
  label: string;
  bg: string;
  showSpinner?: boolean;
  style?: string;
};

const linkedInStatusConfig: Record<
  LinkedInCampaignStatusType,
  CampaignStatusBadgeConfig
> = {
  [LinkedInCampaignStatusType.IN_PROGRESS]: {
    label: "Running",
    bg: "green.500",
    showSpinner: true,
    style: "border-[#78fab426] text-[#d2fae6f2] before:bg-blue-500/50 !pl-5",
  },
  [LinkedInCampaignStatusType.DRAFT]: {
    label: "Draft",
    bg: "#AE7C34",
    style: "border-zinc-500/20 text-[#aaaab4cc]",
  },
  [LinkedInCampaignStatusType.NEW]: {
    label: "New",
    bg: "#AE7C34",
    style: "border-blue-400/30 text-blue-300 before:bg-blue-500/50 !pl-5",
  },
  [LinkedInCampaignStatusType.PAUSED]: {
    label: "Paused",
    bg: "gray.500",
    style: "border-[#fac87826] text-[#fadcaae6]",
  },
  [LinkedInCampaignStatusType.COMPLETED]: {
    label: "Completed",
    bg: "green.400",
    style: "border-[#64aafa26] text-[#96c8ffe6]",
  },
  [LinkedInCampaignStatusType.FAILED]: {
    label: "Failed",
    bg: "#ff0000",
    style: "border-red-500/30 text-red-400 before:bg-red-500/50",
  },
  [LinkedInCampaignStatusType.STOPPED]: {
    label: "Stopped",
    bg: "#ff0000",
    style: "border-orange-500/30 text-orange-400 before:bg-orange-500/50",
  },
  [LinkedInCampaignStatusType.BLOCKED]: {
    label: "Blocked",
    bg: "#ff0000",
    style: "border-gray-500/30 text-gray-400 before:bg-gray-500/50",
  },
  [LinkedInCampaignStatusType.START]: {
    label: "Start",
    bg: "green.400",
    style: "border-blue-400/30 text-blue-300 before:bg-blue-500/50",
  },
  [LinkedInCampaignStatusType.WAITING]: {
    label: "Waiting",
    bg: "yellow.400",
    showSpinner: true,
    style: "border-yellow-400/30 text-yellow-300 before:bg-yellow-500/50",
  },
};

interface CampaignStatusBadgeProps {
  status: LinkedInCampaignStatusType;
}

export const LiCampaignStatusBadge = ({ status }: CampaignStatusBadgeProps) => {
  const config = linkedInStatusConfig[status];
  if (!config) {
    return null;
  }

  return (
    <div className="flex items-center gap-2">
      <span
        className={`inline-flex items-center rounded-xl border bg-black/50 px-2.5 py-0.5 text-xs font-medium ${config.style} ${config.label === "Running" ? "relative before:absolute before:left-2 before:h-2 before:w-2 before:animate-pulse before:rounded-full" : ""}`}>
        {config.label}{" "}
      </span>
      {/* {config.showSpinner && <Loader size={16} position="relative" />} */}
    </div>
  );
};

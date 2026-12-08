import React from "react";
import { LinkedInCampaign } from "@/types/linkedin";
import {
  UserPlus,
  ThumbsUp,
  MessageSquare,
  Smile,
  Frown,
  UserMinus,
  Users,
  FileText,
  ArrowRight,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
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

const formatValue = (
  value: number | undefined | null,
  workflowType: string,
  workflowTypes: string[],
): string => {
  // Check if the workflow type exists in the workflow types
  // Also check for the original types that might be converted
  const directMatch = workflowTypes.includes(workflowType);
  const fallbackMatch = workflowTypes.some((type) => {
    // Check if this is a message type and we have message types in workflow
    if (workflowType.startsWith("message-") && type === "message") {
      return true;
    }
    // Check if this is an inMail type and we have inmail types in workflow
    if (workflowType.startsWith("inMail-message-") && type === "inmail") {
      return true;
    }
    // Check if this is an inMail type but we have message types in workflow
    // This handles the case where Sales Navigator campaigns have "message" types in workflow
    // but the component expects "inMail-message-X" types
    if (
      workflowType.startsWith("inMail-message-") &&
      type.startsWith("message-")
    ) {
      return true;
    }
    return false;
  });

  const hasWorkflowType = directMatch || fallbackMatch;

  if (!hasWorkflowType) {
    return "N/A";
  }
  if (value === 0 || value === undefined || value === null) {
    return "0";
  }
  return value.toString();
};

export type LinkedInWorkflowNodeProps = {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  description: string;
  variant?: "success" | "error" | "default";
  percentage?: number;
  tooltip?: string;
  onClick?: () => void;
  showActionButtons?: boolean;
  onViewProspects?: () => void;
  onViewMessages?: () => void;
  actionButtonText?: string;
};

export const LinkedInWorkflowNode: React.FC<LinkedInWorkflowNodeProps> = ({
  icon,
  title,
  value,
  description,
  variant = "default",
  percentage,
  tooltip,
  onClick,
  showActionButtons = false,
  onViewProspects,
  onViewMessages,
  actionButtonText: _actionButtonText,
}) => {
  const getVariantClasses = () => {
    switch (variant) {
      case "success":
        return "border-blue-500/20 bg-blue-900/10";
      case "error":
        return "border-red-500/20 bg-red-900/10";
      default:
        return "border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))]";
    }
  };

  return (
    <div
      onClick={onClick}
      className={`overflow-hidden rounded-2xl border p-6 shadow-lg transition-all duration-200 ${getVariantClasses()} ${onClick ? "cursor-pointer" : ""}`}>
      <div className="mb-4 border-b border-zinc-800/40 pb-3">
        <div className="flex items-center space-x-3">
          <div className="flex-shrink-0 rounded-full bg-black/20 p-2">
            {icon}
          </div>
          <h3 className="text-sm font-semibold text-white">{title}</h3>
        </div>
        {tooltip && <p className="mt-2 text-xs text-zinc-400">{tooltip}</p>}
      </div>

      <div className="text-center">
        <div className="mb-1 flex items-center justify-center space-x-2">
          <span className="text-2xl font-bold text-white">{value}</span>
          {typeof percentage === "number" &&
          !isNaN(percentage) &&
          percentage > 0 ? (
            <span className="text-sm text-zinc-400">({percentage}%)</span>
          ) : null}
        </div>
        <p className="text-xs text-zinc-400">{description}</p>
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
              <span>View Prospects</span>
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
  );
};

export type CampaignDetailedStatsLinkedInProps = {
  campaign: LinkedInCampaign;
  workflowTypes?: string[];
};

function ArrowDownDivider() {
  return (
    <div className="my-3 flex w-full justify-center opacity-30">
      <svg
        width="24"
        height="24"
        viewBox="0 0 24 24"
        fill="none"
        className="text-white">
        <path
          d="M12 4L12 20M12 20L5 13M12 20L19 13"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  );
}

export const CampaignDetailedStatsLinkedIn = ({
  campaign,
  workflowTypes,
}: CampaignDetailedStatsLinkedInProps) => {
  const { data: campaignDetails } = useQuery({
    ...campaignApi.single(campaign.reachPilotCampaignId),
    enabled: !!campaign.reachPilotCampaignId,
  });

  const router = useRouter();
  const totalRecipients = campaign.leadReceived || 0;
  const totalReplies = campaign.repliedCounts || 0;

  const leadSearchPercentage =
    campaign.leadReceived && campaign.leadReceived !== 0
      ? Math.round(
          ((campaign.leadReceived ?? 0) / campaign.total_recipients) * 100,
        )
      : 0;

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
  };
  const handleCardClick = (type: string) => {
    const statement = ACTION_TO_STATEMENT[type] || "All";

    // Only add emailStep for email sequence steps
    const emailStepParam = getEmailStepParam(statement);

    router.push(
      `/lists/${campaign?.reachPilotCampaignId}?type=CAMPAIGN&name=${campaign.campaignName}&campaignType=${campaignDetails?.type}&statements=${statement}&page=0&page_size=20${emailStepParam}`,
    );
  };

  // Navigation functions for message steps
  const handleViewProspects = (messageStep: string) => {
    const statement = ACTION_TO_STATEMENT[messageStep] || "All";

    // Only add emailStep for email sequence steps
    const emailStepParam = getEmailStepParam(statement);

    router.push(
      `/lists/${campaign?.reachPilotCampaignId}?type=CAMPAIGN&name=${campaign.campaignName}&campaignType=${campaignDetails?.type}&statements=${statement}&page=0&page_size=20${emailStepParam}`,
    );
  };

  const handleViewMessages = (messageStep: string) => {
    const sentiment = ACTION_TO_STATEMENT[messageStep] || "All";

    // Only add emailStep for email sequence steps
    const emailStepParam = getEmailStepParam(sentiment);

    router.push(
      `/unibox?type=campaign&id=${campaign?.reachPilotCampaignId}&campaign_type=linkedin&sentiments=${encodeURIComponent(sentiment)}&campaign_name=${encodeURIComponent(campaign.campaignName)}${emailStepParam}`,
    );
  };

  return (
    <div className="space-y-8">
      <div className="mb-8 flex justify-center">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<UserPlus className="h-5 w-5" />}
            title="Target Discovery"
            value={totalRecipients}
            description="Lead found / Lead target"
            variant="default"
            percentage={leadSearchPercentage}
            onClick={() => handleCardClick("Target Discovery")}
            tooltip="Prospects found based on your targeting criteria"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Target Discovery")}
            onViewMessages={() => handleViewMessages("Target Discovery")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Follow */}
      <div className="mb-8 flex justify-center">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<UserPlus className="h-5 w-5" />}
            title="Follow actions"
            value={formatValue(
              campaign.follow_action_counts,
              "follow",
              workflowTypes || [],
            )}
            description="Follow action counts"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.follow_action_counts / totalRecipients) * 100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Follow")}
            tooltip="Follow actions performed on lead profiles"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Follow")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Like comment */}
      <div className="mb-8 flex justify-center">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<ThumbsUp className="h-5 w-5" />}
            title="Like and comment"
            value={formatValue(
              campaign.interact_action_counts,
              "interact",
              workflowTypes || [],
            )}
            description="Like and comment counts"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.interact_action_counts / totalRecipients) * 100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Like and comment")}
            tooltip="Likes and comments on lead posts"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Like and comment")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Endorse */}
      {/* <div className="mb-8 flex justify-center">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<Award className="h-5 w-5" />}
            title="Endorse actions"
            value={campaign.endorse_action_counts}
            description="Endorse action counts"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.endorse_action_counts / totalRecipients) * 100,
                  )
                : 0
            }
          />
        </div>
      </div>

      <ArrowDownDivider /> */}
      {/* Connections */}
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-70">
          <LinkedInWorkflowNode
            icon={<UserPlus className="h-5 w-5" />}
            title="Connection Requests"
            value={formatValue(
              campaign.connection_requests_sent,
              "connect",
              workflowTypes || [],
            )}
            description="Requests sent"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.connection_requests_sent / totalRecipients) * 100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Connection Requests")}
            tooltip="Connection requests sent to prospects"
            actionButtonText="Requests"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Connection Requests")}
          />
        </div>
        <div className="w-70">
          <LinkedInWorkflowNode
            icon={<ThumbsUp className="h-5 w-5" />}
            title="Connections Accepted"
            value={formatValue(
              campaign.connections_accepted,
              "connect",
              workflowTypes || [],
            )}
            description="Connections accepted"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.connections_accepted / totalRecipients) * 100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Connections Accepted")}
            tooltip="Connection requests accepted by prospects"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Connections Accepted")}
          />
        </div>
        <div className="w-70">
          <LinkedInWorkflowNode
            icon={<UserMinus className="h-5 w-5" />}
            title="Withdrawal Connection"
            value={formatValue(
              campaign.withdrawal_action_counts,
              "withdraw",
              workflowTypes || [],
            )}
            description="Withdrawal connection"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.withdrawal_action_counts / totalRecipients) * 100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Withdrawal Connection")}
            tooltip="Connection requests withdrawn"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Withdrawal Connection")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Messages & Follow-ups */}
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<MessageSquare className="h-5 w-5" />}
            title="1st Message"
            value={formatValue(
              campaign.follow_ups_sent["1st_message"],
              campaign?.type === "sales_navigator"
                ? "inMail-message-1"
                : "message-1",
              workflowTypes || [],
            )}
            description="1st message follow-ups sent"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.follow_ups_sent["1st_message"] /
                      totalRecipients) *
                      100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Messages Sent")}
            tooltip="First LinkedIn messages sent to Prospect"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Messages Sent")}
            onViewMessages={() => handleViewMessages("Messages Sent")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Follow-ups1 */}
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<MessageSquare className="h-5 w-5" />}
            title="2nd Message"
            value={formatValue(
              campaign.follow_ups_sent["2nd_message"],
              campaign?.type === "sales_navigator"
                ? "inMail-message-2"
                : "message-2",
              workflowTypes || [],
            )}
            description="2nd message follow-ups sent"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.follow_ups_sent["2nd_message"] /
                      totalRecipients) *
                      100,
                  )
                : 0
            }
            onClick={() => handleCardClick("1st Follow-ups")}
            tooltip="Second LinkedIn messages sent to Prospect"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("1st Follow-ups")}
            onViewMessages={() => handleViewMessages("1st Follow-ups")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* follow up2 */}
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<MessageSquare className="h-5 w-5" />}
            title="3rd Message"
            value={formatValue(
              campaign.follow_ups_sent["3rd_message"],
              campaign?.type === "sales_navigator"
                ? "inMail-message-3"
                : "message-3",
              workflowTypes || [],
            )}
            description="3rd message follow-ups sent"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.follow_ups_sent["3rd_message"] /
                      totalRecipients) *
                      100,
                  )
                : 0
            }
            onClick={() => handleCardClick("2nd Follow-ups")}
            tooltip="Third LinkedIn messages sent to Prospect"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("2nd Follow-ups")}
            onViewMessages={() => handleViewMessages("2nd Follow-ups")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<MessageSquare className="h-5 w-5" />}
            title="4th Message"
            value={formatValue(
              campaign.follow_ups_sent["4th_message"],
              campaign?.type === "sales_navigator"
                ? "inMail-message-4"
                : "message-4",
              workflowTypes || [],
            )}
            description="4th message follow-ups sent"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    (campaign.follow_ups_sent["4th_message"] /
                      totalRecipients) *
                      100,
                  )
                : 0
            }
            onClick={() => handleCardClick("3rd Follow-ups")}
            tooltip="Fourth LinkedIn messages sent to Prospect"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("3rd Follow-ups")}
            onViewMessages={() => handleViewMessages("3rd Follow-ups")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Replies, Warm, Cold */}
      <div className="mb-8 flex justify-center gap-8">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<MessageSquare className="h-5 w-5" />}
            title="Replies"
            value={(() => {
              const hasAnyMessages = workflowTypes?.some(
                (type) =>
                  type.startsWith("message-") ||
                  type.startsWith("inMail-message-"),
              );

              if (!hasAnyMessages) {
                return "N/A";
              }

              return campaign.repliedCounts || 0;
            })()}
            description="Replies"
            variant="default"
            percentage={
              totalRecipients > 0
                ? Math.round((campaign.repliedCounts / totalRecipients) * 100)
                : 0
            }
            onClick={() => handleCardClick("Target Discovery")}
            tooltip="Total Replies received from LinkedIn prospects"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Replies")}
            onViewMessages={() => handleViewMessages("Replies")}
          />
        </div>
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<Smile className="h-5 w-5 text-blue-400" />}
            title="Warm Responses"
            value={(() => {
              const hasAnyMessages = workflowTypes?.some(
                (type) =>
                  type.startsWith("message-") ||
                  type.startsWith("inMail-message-"),
              );

              if (!hasAnyMessages) {
                return "N/A";
              }

              return campaign.positive_responses || 0;
            })()}
            description="Positive replies"
            variant="success"
            percentage={
              totalReplies > 0
                ? Math.round((campaign.positive_responses / totalReplies) * 100)
                : 0
            }
            onClick={() => handleCardClick("Warm Responses")}
            tooltip="Positive responses from LinkedIn prospects"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Warm Responses")}
            onViewMessages={() => handleViewMessages("Warm Responses")}
          />
        </div>
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<Frown className="h-5 w-5 text-red-400" />}
            title="Cold Responses"
            value={(() => {
              const hasAnyMessages = workflowTypes?.some(
                (type) =>
                  type.startsWith("message-") ||
                  type.startsWith("inMail-message-"),
              );

              if (!hasAnyMessages) {
                return "N/A";
              }

              return campaign.negative_responses || 0;
            })()}
            description="Negative replies"
            variant="error"
            percentage={
              totalReplies > 0
                ? Math.round((campaign.negative_responses / totalReplies) * 100)
                : 0
            }
            onClick={() => handleCardClick("Cold Responses")}
            tooltip="Negative responses from LinkedIn prospects"
            showActionButtons={true}
            onViewProspects={() => handleViewProspects("Cold Responses")}
            onViewMessages={() => handleViewMessages("Cold Responses")}
          />
        </div>
      </div>
      <ArrowDownDivider />
      {/* Skipped Section */}
      <div className="mb-8 flex justify-center">
        <div className="w-64">
          <LinkedInWorkflowNode
            icon={<UserMinus className="h-5 w-5 text-red-400" />}
            title="Skipped Prospects"
            value={campaign.skipped_action_count || 0}
            description="Prospect skipped"
            variant="error"
            percentage={
              totalRecipients > 0
                ? Math.round(
                    ((campaign.skipped_action_count || 0) / totalRecipients) *
                      100,
                  )
                : 0
            }
            onClick={() => handleCardClick("Skipped Actions")}
            tooltip="Prospects that were skipped due to prospect wrong URL or error"
            showActionButtons={true}
            onViewProspects={() => handleViewMessages("Skipped")}
          />
        </div>
      </div>
    </div>
  );
};

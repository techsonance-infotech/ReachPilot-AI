import {
  Prospect,
  LiConnectionStatus,
  LiMessageStatus,
  LinkedInCampaign,
  ProspectSentimentStatus,
} from "@/types/linkedin";
import { Text } from "@/client/components/ui/text";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import {
  UserCheck,
  UserPlus,
  Mail,
  ThumbsUp,
  ThumbsDown,
  Minus,
  CheckCircle,
  XCircle,
} from "lucide-react";

type LinkedInMessageListProps = {
  prospects: Prospect[];
  onProspectClick: (prospect: Prospect) => void;
  campaign?: LinkedInCampaign;
  showCampaignName?: boolean;
  selectedProspectId?: string | null;
};

type StatusIndicator = {
  type: "status";
  color: string;
  icon?: React.ReactNode;
  text?: string;
};

type FollowupIndicator = {
  type: "followup";
  number: number;
  color: string;
};

type Indicator = StatusIndicator | FollowupIndicator;

const getProspectStatusIndicators = (prospect: Prospect): Indicator[] => {
  const indicators: Indicator[] = [];

  // Add connection status indicators
  if (prospect.connectStatus === LiConnectionStatus.OPEN_PROFILE) {
    indicators.push({
      type: "status",
      color: "blue",
      text: "Open Profile",
      icon: <UserCheck className="h-3 w-3" />,
    });
  }
  if (
    prospect.connectStatus === LiConnectionStatus.CONNECTED &&
    prospect.message0Status === LiMessageStatus.ALREADY_CONNECTED
  ) {
    indicators.push({
      type: "status",
      color: "green",
      text: "Already Connected",
      icon: <CheckCircle className="h-3 w-3" />,
    });
  }
  if (
    prospect.connectStatus === LiConnectionStatus.PENDING &&
    !(prospect.message0Status === LiMessageStatus.CONNECT_WITHOUT_MESSAGE)
  ) {
    indicators.push({
      type: "status",
      color: "purple",
      text: "Pending",
      icon: <UserPlus className="h-3 w-3" />,
    });
  }
  if (prospect.connectStatus === LiConnectionStatus.IN_MAIL) {
    indicators.push({
      type: "status",
      color: "blue",
      text: "InMail",
      icon: <Mail className="h-3 w-3" />,
    });
  }

  // Add message status indicators
  if (prospect.message0Status === LiMessageStatus.CONNECT_WITHOUT_MESSAGE) {
    indicators.push({
      type: "status",
      color: "blue",
      text: "Connect w/o Message",
      icon: <UserPlus className="h-3 w-3" />,
    });
  }
  if (prospect.message1Status === LiMessageStatus.SENT) {
    indicators.push({
      type: "followup" as const,
      number: 1,
      color: "teal",
    });
  }
  if (prospect.message2Status === LiMessageStatus.SENT) {
    indicators.push({
      type: "followup" as const,
      number: 2,
      color: "purple",
    });
  }
  if (prospect.message3Status === LiMessageStatus.SENT) {
    indicators.push({
      type: "followup" as const,
      number: 3,
      color: "yellow",
    });
  }
  if (prospect.message4Status === LiMessageStatus.SENT) {
    indicators.push({
      type: "followup" as const,
      number: 4,
      color: "blue",
    });
  }

  // Add replied status indicator
  if (prospect.prospectStatus === "replied") {
    indicators.push({
      type: "status",
      color: "green",
      text: "Replied",
      icon: <CheckCircle className="h-3 w-3" />,
    });
  }

  // Add sentiment indicators if they exist
  if (prospect.replySentimentStatus) {
    const sentimentText =
      prospect.replySentimentStatus === ProspectSentimentStatus.POSITIVE
        ? "Positive"
        : prospect.replySentimentStatus === ProspectSentimentStatus.NEGATIVE
          ? "Negative"
          : prospect.replySentimentStatus === ProspectSentimentStatus.NEUTRAL
            ? "Neutral"
            : "Unknown";

    const sentimentIcon =
      prospect.replySentimentStatus === ProspectSentimentStatus.POSITIVE ? (
        <ThumbsUp className="h-3 w-3" />
      ) : prospect.replySentimentStatus === ProspectSentimentStatus.NEGATIVE ? (
        <ThumbsDown className="h-3 w-3" />
      ) : prospect.replySentimentStatus === ProspectSentimentStatus.NEUTRAL ? (
        <Minus className="h-3 w-3" />
      ) : (
        <XCircle className="h-3 w-3" />
      );

    indicators.push({
      type: "status",
      color:
        prospect.replySentimentStatus === ProspectSentimentStatus.POSITIVE
          ? "green"
          : prospect.replySentimentStatus === ProspectSentimentStatus.NEGATIVE
            ? "red"
            : prospect.replySentimentStatus === ProspectSentimentStatus.NEUTRAL
              ? "gray"
              : "red",
      text: sentimentText,
      icon: sentimentIcon,
    });
  }

  return indicators;
};

// Helper function to get ordinal suffix
const getOrdinalSuffix = (num: number): string => {
  if (num >= 11 && num <= 13) {
    return "th";
  }
  switch (num % 10) {
    case 1:
      return "st";
    case 2:
      return "nd";
    case 3:
      return "rd";
    default:
      return "th";
  }
};

// Map simple color keys to Tailwind classes for consistent light/dark styling
const indicatorColorClasses: Record<string, string> = {
  blue: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  green: "bg-blue-500/20 text-blue-300 border-blue-500/30",
  purple: "bg-purple-500/20 text-purple-300 border-purple-500/30",
  teal: "bg-teal-500/20 text-teal-300 border-teal-500/30",
  yellow: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
  gray: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
  red: "bg-red-500/20 text-red-300 border-red-500/30",
};

const getIndicatorClasses = (color: string) =>
  indicatorColorClasses[color] ?? indicatorColorClasses.gray;

export function LinkedInMessageList({
  prospects,
  onProspectClick,
  campaign,
  showCampaignName,
  selectedProspectId,
}: LinkedInMessageListProps) {
  return (
    <div>
      {showCampaignName && campaign && (
        <Text className="border-b border-gray-900 p-4 text-lg font-semibold">
          {campaign.campaignName}
        </Text>
      )}

      {prospects.map((prospect: Prospect) => {
        const prospectInitials = (
          prospect.prospectName || prospect.prospectFirstName
        )
          ?.split(" ")
          .map((name) => name[0])
          .join("");

        const isSelected = selectedProspectId === prospect._id;

        return (
          <div
            className={`cursor-pointer border-b border-gray-900 transition-all duration-300 ${
              isSelected
                ? "border-white/[0.12] bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_15px_30px_rgba(0,0,0,0.8)] backdrop-blur-[10px]"
                : "hover:bg-[radial-gradient(circle_at_30%_20%,rgba(28,28,31,0.95),rgba(15,15,17,0.98))] hover:shadow-[0_12px_25px_rgba(0,0,0,0.7)]"
            }`}
            key={prospect._id}
            onClick={() => onProspectClick(prospect)}>
            <div className="flex flex-col p-4">
              <div className="flex items-center">
                <Avatar className="mr-3 h-12 w-12">
                  <AvatarImage src={prospect.prospectProfileImage} />
                  <AvatarFallback className="bg-gray-600 font-semibold text-white">
                    {prospectInitials}
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1">
                  <div className="flex items-center justify-start">
                    <div>
                      <Text className="font-bold">
                        {prospect.prospectName ||
                          `${prospect.prospectFirstName} ${prospect.prospectLastName}`}
                      </Text>
                      <Text className="text-sm text-gray-400">
                        {prospect.prospectTitle}
                      </Text>
                    </div>
                  </div>
                  <div>
                    {/* Message preview */}
                    {(() => {
                      // Get the most recent message from either replyMessage or messagesSentFromReachPilot
                      let messagePreview = "";

                      if (
                        prospect.replyMessage &&
                        prospect.replyMessage.length > 0
                      ) {
                        messagePreview =
                          prospect.replyMessage[
                            prospect.replyMessage.length - 1
                          ].message;
                      } else if (
                        prospect.messagesSentFromReachPilot &&
                        prospect.messagesSentFromReachPilot.length > 0
                      ) {
                        messagePreview =
                          prospect.messagesSentFromReachPilot[
                            prospect.messagesSentFromReachPilot.length - 1
                          ].message || "";
                      }

                      if (messagePreview) {
                        // Clean up the message: remove line breaks and limit to ~50 words
                        const cleanMessage = messagePreview
                          .replace(/\s+/g, " ")
                          .trim();
                        const words = cleanMessage.split(" ");
                        const truncatedMessage =
                          words.length > 50
                            ? words.slice(0, 50).join(" ") + "..."
                            : cleanMessage;

                        return (
                          <Text className="mt-1 line-clamp-1 text-sm text-gray-300">
                            {truncatedMessage}
                          </Text>
                        );
                      }
                      return null;
                    })()}
                  </div>

                  {/* Status indicators below message */}
                  <div className="mt-2 flex flex-wrap items-center gap-2">
                    {/* Follow-up numbers */}
                    {getProspectStatusIndicators(prospect)
                      .filter(
                        (indicator): indicator is FollowupIndicator =>
                          indicator.type === "followup",
                      )
                      .map((indicator, index) => (
                        <div
                          key={`followup-${index}`}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${getIndicatorClasses(indicator.color)}`}
                          title={`${indicator.number}${getOrdinalSuffix(indicator.number)} follow-up`}>
                          {indicator.number}'
                          {getOrdinalSuffix(indicator.number)}
                        </div>
                      ))}

                    {/* Status indicators with icons and text */}
                    {getProspectStatusIndicators(prospect)
                      .filter(
                        (indicator): indicator is StatusIndicator =>
                          indicator.type === "status",
                      )
                      .map((indicator, index) => (
                        <div
                          key={`status-${index}`}
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${getIndicatorClasses(indicator.color)}`}>
                          {indicator.icon}
                          <span>{indicator.text}</span>
                        </div>
                      ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

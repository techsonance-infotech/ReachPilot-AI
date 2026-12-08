import { Prospect, LinkedInCampaign, LiMessageStatus } from "@/types/linkedin";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { cn } from "@/client/utils/cn";
import { Link } from "../ui/link";
import { Text } from "@/client/components/ui/text";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { MessageCircle } from "lucide-react";

type LinkedInMessageViewProps = {
  prospect: Prospect;
  campaign?: LinkedInCampaign | null;
};

type MessageItem = {
  type: "sent" | "received";
  senderName: string;
  senderImage?: string;
  time?: string | null;
  message: string;
  action?: string;
  _id?: string;
  from?: string;
  sentiment?: string;
};

export function LinkedInMessageView({
  prospect,
  campaign,
}: LinkedInMessageViewProps) {
  // Function to generate initials from name
  const getInitials = (name: string) => {
    const names = name.trim().split(" ");
    if (names.length >= 2) {
      return `${names[0][0]}${names[names.length - 1][0]}`.toUpperCase();
    }
    return name[0]?.toUpperCase() || "?";
  };
  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isYesterday =
      new Date(now.setDate(now.getDate() - 1)).toDateString() ===
      date.toDateString();

    const time = date.toLocaleTimeString("en-US", {
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    });

    if (isToday) {
      return `Today at ${time}`;
    } else if (isYesterday) {
      return `Yesterday at ${time}`;
    } else {
      const formattedDate = date.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
      });
      return `${formattedDate} at ${time}`;
    }
  };

  const formatDateHeader = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    const isYesterday =
      new Date(now.setDate(now.getDate() - 1)).toDateString() ===
      date.toDateString();

    if (isToday) {
      return "Today";
    } else if (isYesterday) {
      return "Yesterday";
    } else {
      const dayOfWeek = date.toLocaleDateString("en-US", { weekday: "long" });
      const month = date.toLocaleDateString("en-US", { month: "short" });
      const day = date.getDate();
      return `${dayOfWeek}, ${month} ${day}`;
    }
  };

  // Group messages by date
  const groupMessagesByDate = (messages: MessageItem[]) => {
    const groups: { [key: string]: MessageItem[] } = {};

    messages.forEach((message) => {
      const date = message.time
        ? new Date(message.time).toDateString()
        : new Date().toDateString();
      if (!groups[date]) {
        groups[date] = [];
      }
      groups[date].push(message);
    });

    return Object.entries(groups).map(([date, messages]) => ({
      date,
      messages: messages.sort((a, b) => {
        const timeA = a.time ? new Date(a.time).getTime() : 0;
        const timeB = b.time ? new Date(b.time).getTime() : 0;
        return timeA - timeB;
      }),
    }));
  };

  const allMessages = [
    ...prospect.messagesSentFromReachPilot
      .filter(
        (p) =>
          p.action !== "follow" &&
          p.action !== "interact" &&
          p.action !== "connect" &&
          p.action !== "endorse",
      )
      .map((message) => ({
        ...message,
        type: "sent" as const,
        senderName: campaign?.senderName || "You",
        senderImage: campaign?.senderProfileImage,
      })),
    ...(prospect.replyMessage || []).map((reply) => ({
      ...reply,
      type: "received" as const,
      senderName:
        prospect.prospectName ||
        `${prospect.prospectFirstName} ${prospect.prospectLastName}`,
      senderImage: prospect.prospectProfileImage,
    })),
  ].filter(
    (message) =>
      message.type === "received" ||
      (message.type === "sent" &&
        !(
          message.action === "connect" &&
          prospect.message0Status === LiMessageStatus.CONNECT_WITHOUT_MESSAGE
        )),
  );

  const groupedMessages = groupMessagesByDate(allMessages);

  return (
    <div
      key={`linkedin-view-${prospect._id}`}
      className="h-screen flex-1 overflow-y-auto border-l border-zinc-800 bg-white">
      {/* LinkedIn-style Header */}
      <div className="sticky left-0 top-0 z-30 border-b border-gray-200 bg-white p-4">
        <div className="flex items-center gap-3">
          <Avatar className="h-12 w-12">
            <AvatarImage src={prospect.prospectProfileImage} />
            <AvatarFallback className="bg-gray-200 font-semibold text-gray-600">
              {getInitials(
                prospect.prospectName ||
                  `${prospect.prospectFirstName} ${prospect.prospectLastName}`,
              )}
            </AvatarFallback>
          </Avatar>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2">
              <Text className="truncate text-lg font-semibold text-gray-900">
                {prospect.prospectName ||
                  `${prospect.prospectFirstName} ${prospect.prospectLastName}`}
              </Text>
            </div>

            <Text className="text-sm text-gray-600">
              {prospect.prospectTitle}
            </Text>
          </div>

          <Link
            className="flex items-center text-sm text-blue-600 transition-colors hover:text-blue-800"
            href={prospect.linkedInUrl}
            target="_blank"
            rel="noopener noreferrer">
            <ArrowTopRightOnSquareIcon className="mr-1 h-4 w-4" />
            <span>View Profile</span>
          </Link>
        </div>
      </div>

      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-4xl">
          {groupedMessages.map(({ date, messages }) => (
            <div key={date} className="mb-6">
              {/* Date Header */}
              <div className="mb-4 flex justify-center">
                <div className="rounded-full bg-gray-100 px-3 py-1 text-xs font-semibold text-gray-600">
                  {formatDateHeader(messages[0]?.time || date)}
                </div>
              </div>

              {/* Messages for this date */}
              {messages.map((message, index) => (
                <div
                  key={`${prospect._id}-${message.type}-${index}`}
                  className={cn(
                    "mb-4 flex",
                    message.type === "sent" ? "justify-end" : "justify-start",
                  )}>
                  <div
                    className={cn(
                      "flex max-w-[70%] gap-3",
                      message.type === "sent" ? "flex-row-reverse" : "flex-row",
                    )}>
                    {/* Avatar */}
                    <Avatar className="h-8 w-8 flex-shrink-0">
                      <AvatarImage src={message.senderImage} />
                      <AvatarFallback className="bg-gray-200 text-xs font-semibold text-gray-600">
                        {getInitials(message.senderName)}
                      </AvatarFallback>
                    </Avatar>

                    {/* Message Content */}
                    <div className="flex min-w-0 flex-col">
                      {/* Message Header */}
                      <div
                        className={cn(
                          "mb-1 flex items-center gap-2",
                          message.type === "sent"
                            ? "justify-end"
                            : "justify-start",
                        )}>
                        <Text className="text-sm font-semibold text-gray-900">
                          {message.senderName}
                        </Text>
                        <Text className="text-xs text-gray-500">
                          {message.time && formatTime(message.time)}
                        </Text>
                      </div>

                      {/* Message Bubble */}
                      <div className="group relative">
                        <div
                          className={cn(
                            "relative rounded-2xl border px-4 py-3 shadow-sm",
                            "whitespace-pre-wrap break-words",
                            message.type === "sent"
                              ? "border-blue-200 bg-blue-50 text-gray-900"
                              : "border-gray-200 bg-gray-50 text-gray-900",
                          )}>
                          <Text className="text-sm leading-relaxed">
                            {message.message}
                          </Text>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ))}

          {/* Empty State */}
          {allMessages.length === 0 && (
            <div className="flex flex-col items-center justify-center py-12 text-center">
              <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-gray-100">
                <MessageCircle className="h-8 w-8 text-gray-400" />
              </div>
              <Text className="mb-2 text-lg font-medium text-gray-900">
                No messages yet
              </Text>
              <Text className="text-sm text-gray-600">
                Start a conversation with
                {prospect.prospectName ||
                  `${prospect.prospectFirstName} ${prospect.prospectLastName}`}
              </Text>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

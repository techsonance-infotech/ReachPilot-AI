"use client";

import { EmailRow } from "@instasdr/db";

import { getEmailAddress, getEmailDate } from "@/common/utils/emails/info";
import {
  Clock,
  Send,
  X,
  AlertTriangle,
  MailOpen,
  ThumbsUp,
  ThumbsDown,
  Hand,
  Mail,
  Reply,
  Link,
  UserX,
  Video,
  VideoOff,
  Paperclip,
  MessageCircleQuestion,
} from "lucide-react";

type Props = {
  emails: EmailRow[];
  onClickEmail(emailId: string): void;
  selectedEmailId: string | null;
};

export function EmailList({ onClickEmail, emails, selectedEmailId }: Props) {
  function getEmailStatusInfo(status: string) {
    switch (status) {
      case "Scheduled":
        return {
          statusIcon: <Clock className="h-3 w-3" />,
          statusColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
          statusLabel: "Scheduled",
        };
      case "Sent":
        return {
          statusIcon: <Send className="h-3 w-3" />,
          statusColor: "bg-blue-500/20 text-blue-300 border-blue-500/30",
          statusLabel: "Sent",
        };
      case "Replied":
        return {
          statusIcon: <Reply className="h-3 w-3" />,
          statusColor: "bg-green-500/20 text-green-300 border-green-500/30",
          statusLabel: "Replied",
        };
      case "Opened":
        return {
          statusIcon: <MailOpen className="h-3 w-3" />,
          statusColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
          statusLabel: "Opened",
        };
      case "Clicked":
        return {
          statusIcon: <Link className="h-3 w-3" />,
          statusColor:
            "bg-emerald-500/20 text-emerald-300 border-emerald-500/30",
          statusLabel: "Clicked",
        };
      case "Out of office":
        return {
          statusIcon: <Clock className="h-3 w-3" />,
          statusColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
          statusLabel: "Out of Office",
        };
      case "Unsubscribed":
        return {
          statusIcon: <UserX className="h-3 w-3" />,
          statusColor: "bg-red-500/20 text-red-300 border-red-500/30",
          statusLabel: "Unsubscribed",
        };
      case "Positive":
        return {
          statusIcon: <ThumbsUp className="h-3 w-3" />,
          statusColor: "bg-green-500/20 text-green-300 border-green-500/30",
          statusLabel: "Positive",
        };
      case "Question":
        return {
          statusIcon: <MessageCircleQuestion className="h-3 w-3" />,
          statusColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
          statusLabel: "Question",
        };
      case "Neutral":
        return {
          statusIcon: <Hand className="h-3 w-3" />,
          statusColor: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
          statusLabel: "Neutral",
        };
      case "Negative":
        return {
          statusIcon: <ThumbsDown className="h-3 w-3" />,
          statusColor: "bg-pink-500/20 text-pink-300 border-pink-500/30",
          statusLabel: "Negative",
        };
      case "Bounced":
        return {
          statusIcon: <AlertTriangle className="h-3 w-3" />,
          statusColor: "bg-orange-500/20 text-orange-300 border-orange-500/30",
          statusLabel: "Bounced",
        };
      case "Video clicked":
        return {
          statusIcon: <Video className="h-3 w-3" />,
          statusColor: "bg-yellow-500/20 text-yellow-300 border-yellow-500/30",
          statusLabel: "Video Clicked",
        };
      case "Video watched":
        return {
          statusIcon: <VideoOff className="h-3 w-3" />,
          statusColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
          statusLabel: "Video Watched",
        };
      case "Failed":
        return {
          statusIcon: <X className="h-3 w-3" />,
          statusColor: "bg-red-600/20 text-red-300 border-red-600/30",
          statusLabel: "Failed",
        };
      case "Received":
        return {
          statusIcon: <Mail className="h-3 w-3" />,
          statusColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
          statusLabel: "Received",
        };
      case "Cancelled":
        return {
          statusIcon: <X className="h-3 w-3" />,
          statusColor: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
          statusLabel: "Cancelled",
        };
      default:
        return {
          statusIcon: <Mail className="h-3 w-3" />,
          statusColor: "bg-zinc-500/20 text-zinc-300 border-zinc-500/30",
          statusLabel: "Unknown",
        };
    }
  }

  const getStatusIconDisplay = (status: string) => {
    const statusInfo = getEmailStatusInfo(status);
    return (
      <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-700">
        <div className="text-white">{statusInfo.statusIcon}</div>
      </div>
    );
  };

  return (
    <div className="h-full overflow-y-auto px-4 py-3">
      <div className="space-y-3">
        {emails && emails.length !== 0 ? (
          emails.map((email) => {
            const isSelected = selectedEmailId === email.id;

            return (
              <div
                key={email.id}
                className={`group cursor-pointer rounded-xl border transition-all duration-300 ${
                  isSelected
                    ? "border-white/[0.12] bg-[radial-gradient(circle_at_30%_20%,rgba(50,50,55,0.95),rgba(35,35,40,0.98))] shadow-[0_15px_30px_rgba(0,0,0,0.8)] backdrop-blur-[10px]"
                    : "border-white/[0.03] bg-[radial-gradient(circle_at_30%_20%,rgba(25,25,28,0.95),rgba(12,12,14,0.98))] shadow-[0_10px_20px_rgba(0,0,0,0.6)] backdrop-blur-[8px] hover:border-white/[0.06] hover:shadow-[0_12px_25px_rgba(0,0,0,0.7)]"
                }`}
                onClick={() => onClickEmail(email.id)}>
                <div className="p-5">
                  {/* Header with email address, attachment, and timestamp */}
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                      {/* Email Address and Date in column next to icon */}
                      <div className="flex items-start gap-2">
                        {getStatusIconDisplay(email.status)}
                        <div className="flex flex-col">
                          <h3 className="w-full break-all text-sm font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                            {getEmailAddress(email)}
                          </h3>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3 text-gray-400" />
                            <span className="text-xs text-white/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                              {getEmailDate(email)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Attachment Indicator */}
                      {email.has_attachments && (
                        <div className="mt-2 flex h-7 w-7 items-center justify-center rounded-lg bg-[#0d0d0ff2] shadow-[0_4px_10px_rgba(0,0,0,0.4)]">
                          <Paperclip className="h-3.5 w-3.5 text-white/80" />
                        </div>
                      )}
                    </div>

                    {/* Selection dot - stays at the right */}
                    {isSelected && (
                      <div className="h-2.5 w-2.5 rounded-full bg-white/70 shadow-[0_2px_4px_rgba(0,0,0,0.3)]" />
                    )}
                  </div>

                  {/* Subject */}
                  <h4 className="mb-3 line-clamp-2 text-sm font-semibold text-white/95 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                    {email.subject || "No Subject"}
                  </h4>

                  {/* Email Body Preview */}
                  <p className="mb-4 line-clamp-2 text-xs text-white/60 drop-shadow-[0_1px_2px_rgba(0,0,0,0.3)]">
                    {email.body_text || "Email body has no text"}
                  </p>

                  {/* Status Pills */}
                  {email.sentiments && email.sentiments.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {email.sentiments.map((sentiment, index) => {
                        const statusInfo = getEmailStatusInfo(sentiment);
                        return (
                          <div
                            key={`${sentiment}-${index}`}
                            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium shadow-[0_2px_6px_rgba(0,0,0,0.3)] ${statusInfo.statusColor}`}>
                            {statusInfo.statusIcon}
                            <span>{statusInfo.statusLabel}</span>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            );
          })
        ) : (
          <div className="flex h-40 items-center justify-center">
            <div className="text-center">
              <Mail className="mx-auto mb-3 h-8 w-8 text-zinc-500" />
              <p className="text-sm text-zinc-500">No emails found</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

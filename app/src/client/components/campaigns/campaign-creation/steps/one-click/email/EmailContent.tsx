import { useMemo, useState } from "react";
import { BuyerPersona, CampaignEmailSequence } from "@reachpilot-ai/db";
import { VideoPreview } from "@/client/components/campaigns/campaign-creation/steps/one-click/email/VideoPreview";
import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import { Video } from "@/client/types/video";
import { ShieldExclamationIcon } from "@heroicons/react/24/outline";
import { Paperclip } from "lucide-react";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import log from "@/client/utils/log";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { SecureEmailHtml } from "@/client/utils/secureHtmlRenderer";

type EmailBodyContentProps = {
  bodyHtml?: string;
  video?: Video;
};

export function EmailBodyContent({ bodyHtml, video }: EmailBodyContentProps) {
  const insertionPoint = useMemo(() => {
    if (!bodyHtml) {
      return { beforeInsert: "", afterInsert: "" };
    }

    try {
      // Find signature section which typically starts with name and title
      const signatureStartPattern = /<\/p><div>/i;
      const signatureMatch = bodyHtml.match(signatureStartPattern);

      if (signatureMatch && signatureMatch.index) {
        const signatureStartIndex = signatureMatch.index;
        const beforeInsert = bodyHtml.substring(0, signatureStartIndex);
        const afterInsert = bodyHtml.substring(signatureStartIndex);

        return { beforeInsert, afterInsert };
      }

      // Fallback: Try to find the last <br><br> before any closing div tags
      const parts = bodyHtml.split("<br><br>");
      if (parts.length > 1) {
        // Join all parts except the last one
        const beforeInsert = parts.slice(0, -1).join("<br><br>") + "<br>";
        const afterInsert = "<br>" + parts[parts.length - 1];

        return { beforeInsert, afterInsert };
      }

      return { beforeInsert: bodyHtml, afterInsert: "" };
    } catch (_error) {
      return { beforeInsert: bodyHtml, afterInsert: "" };
    }
  }, [bodyHtml]);

  if (!video) {
    return (
      <SecureEmailHtml
        html={bodyHtml || "Email content will appear here"}
        fallback={<div>Email content will appear here</div>}
      />
    );
  }

  return (
    <>
      <SecureEmailHtml html={insertionPoint.beforeInsert} />
      <VideoPreview video={video} />
      <SecureEmailHtml html={insertionPoint.afterInsert} />
    </>
  );
}

export type EmailCardProps = {
  email: CampaignEmailSequence["emails"][number];
  persona: BuyerPersona;
  isFirstSequence: boolean;
  colorIndex: number;
  video: CampaignEmailSequence["emails"][number]["video"];
  sequenceIndex: number;
  campaign: CampaignRowWithRelationships;
};

export function EmailCard({
  email,
  persona,
  isFirstSequence,
  colorIndex,
  video,
  sequenceIndex,
  campaign,
}: EmailCardProps) {
  const [hasError, setHasError] = useState(false);

  // Helper function to get attachment URL for current email sequence
  const getAttachmentUrl = (): string | null => {
    try {
      if (
        !campaign?.offer ||
        !Array.isArray(campaign.offer) ||
        sequenceIndex >= campaign.offer.length
      ) {
        return null;
      }

      const offer = campaign.offer[sequenceIndex];
      if (offer?.attach_file_url) {
        return offer.attach_file_url;
      }

      return null;
    } catch (error) {
      log.error("Error getting attachment URL", { error });
      return null;
    }
  };

  const attachmentUrl = getAttachmentUrl();

  // Return fallback UI if there's an error or missing data
  if (hasError || !email || !persona) {
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
        <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
        <p className="mb-1 text-sm text-white">Failed to render email card</p>
        <p className="text-xs text-red-300/70">
          Please try refreshing the page
        </p>
      </div>
    );
  }

  try {
    const subject = email.subject;
    const psychology = email.psychology;
    const positivity = Number(email.positivity?.toFixed(2)) || 15;
    const readingLevel = email.reading_level;
    const spamWordCount = email.spam_word_count;
    const firstPerson = persona.leads?.people?.[0] || {};

    const headerBgColor =
      colorIndex === 0
        ? "bg-blue-100"
        : colorIndex === 1
          ? "bg-purple-100"
          : colorIndex === 2
            ? "bg-blue-100"
            : "bg-orange-100";
    const headerTextColor =
      colorIndex === 0
        ? "text-blue-800"
        : colorIndex === 1
          ? "text-purple-800"
          : colorIndex === 2
            ? "text-blue-800"
            : "text-orange-800";
    const headerBorderColor =
      colorIndex === 0
        ? "border-blue-200"
        : colorIndex === 1
          ? "border-purple-200"
          : colorIndex === 2
            ? "border-blue-200"
            : "border-orange-200";

    return (
      <div className="relative">
        <div
          className={`rounded-t-lg px-4 py-2 text-center ${headerBgColor} border-b ${headerBorderColor}`}>
          <p
            className={`text-sm font-medium uppercase tracking-wide ${headerTextColor}`}>
            {persona?.title || "Lead"}
          </p>
        </div>

        {!isFirstSequence && (
          <div className="absolute -top-8 left-0 right-0 flex justify-center">
            <p className="rounded-full bg-zinc-600 px-4 py-1 text-xs font-medium text-white">
              After {campaign.day_count_between_emails} days
            </p>
          </div>
        )}

        <div className="border-b border-zinc-800 bg-gray-100 px-3 py-2.5 dark:border-zinc-700">
          <div className="mb-1 grid grid-cols-3 gap-2">
            <p className="text-xs text-zinc-500">Psych test</p>
            <p className="text-xs text-zinc-500">Brand-aligned</p>
            <p className="text-xs text-zinc-500">Personalized</p>
          </div>

          <div className="mb-2.5 grid grid-cols-3 gap-2">
            <div className="flex items-center">
              <p className="text-xs font-medium text-zinc-800">{psychology}</p>
            </div>
            <div className="flex items-center">
              <p className="text-xs font-medium text-zinc-800">Good</p>
            </div>
            <div className="flex items-center">
              <p className="text-xs font-medium text-zinc-800">Good</p>
            </div>
          </div>

          <div className="mb-1 grid grid-cols-3 gap-2">
            <p className="text-xs text-zinc-500">Positivity</p>
            <p className="text-xs text-zinc-500">Reading level</p>
            <p className="text-xs text-zinc-500">Spam words</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <p className="text-xs font-medium text-zinc-800">{positivity} %</p>
            <p className="text-xs font-medium text-zinc-800">{readingLevel}</p>
            <p className="text-xs font-medium text-zinc-800">{spamWordCount}</p>
          </div>

          <div className="mt-2 border-t border-zinc-500 pt-2">
            <span className="mr-1 text-xs text-zinc-500">Test name:</span>
            <span className="text-xs font-medium text-zinc-800">
              {email.email_test_prompt_name}
            </span>
          </div>
        </div>

        <div className="flex flex-col rounded-b-lg border border-zinc-800 bg-zinc-900 p-4">
          <div className="mb-4 flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={firstPerson.photo_url ?? undefined} />
              <AvatarFallback>
                {persona.name
                  .split(" ")
                  .map((name) => name[0])
                  .join("")}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium">{persona.name}</p>
              <p className="text-xs text-zinc-400">
                {persona.title}
                <br />
                {persona.company_name}
              </p>
            </div>
          </div>

          <div className="mb-3 flex items-center justify-between">
            <div className="flex-1">
              <span className="inline text-xs font-semibold">Subject: </span>
              <p className="inline font-medium">{subject}</p>
            </div>

            {/* Attachment indicator */}
            {attachmentUrl && (
              <TooltipProvider>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <a
                      href={attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex h-8 w-8 items-center justify-center rounded-lg bg-zinc-800 shadow-md transition-colors hover:bg-zinc-700"
                      title="View attachment">
                      <Paperclip className="h-4 w-4 text-zinc-300" />
                    </a>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>View attachment</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            )}
          </div>

          <div className="flex-1 border-t border-zinc-800 pt-3 text-sm dark:border-zinc-800 [&_a]:text-blue-400 [&_p]:my-3.5">
            <div className="mb-3">
              <p className="text-xs font-semibold">Body:</p>
            </div>

            <EmailBodyContent bodyHtml={email?.body_html} video={video} />
          </div>
        </div>
      </div>
    );
  } catch (_error) {
    setHasError(true);
    return (
      <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
        <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
        <p className="mb-1 text-sm text-white">Failed to render email card</p>
        <p className="text-xs text-red-300/70">
          Please try refreshing the page
        </p>
      </div>
    );
  }
}

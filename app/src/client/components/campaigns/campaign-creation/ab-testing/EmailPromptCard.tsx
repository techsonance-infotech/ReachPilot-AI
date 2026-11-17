"use client";

import {
  Avatar,
  AvatarFallback,
  AvatarImage,
} from "@/client/components/ui/avatar";
import { Button } from "@/client/components/ui/button";
import { Checkbox } from "@/client/components/ui/checkbox";
import Loader from "@/client/components/Loader";
import {
  BeakerIcon,
  SquarePen,
  Trash2,
  User,
  Building2,
  TrendingUp,
  Users,
  Newspaper,
  Search,
  Loader2,
  CheckCircle,
  AlertTriangle,
  MinusCircle,
  Clock,
  AlertCircle,
  RefreshCw,
} from "lucide-react";
import { Label } from "@/client/components/ui/label";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import toast from "react-hot-toast";
import { EmailPromptCardRow, GenericStatus, genericStatus } from "@instasdr/db";
import { ResearchInsightsDisplay } from "@/client/components/campaigns/campaign-creation/common/ResearchInsightsDisplay";
import { SecureEmailHtml } from "@/client/utils/secureHtmlRenderer";
import { isLinkedInCampaignType } from "@instasdr/db";
import { CampaignType } from "@instasdr/db";
import { cn } from "@/client/utils/cn";

type EmailDisplayType = "regular" | "video";

interface PreviewEmail {
  subject: string;
  body_html: string;
  body_text: string;
  spam_word_count?: number | null;
  positivity?: number | null;
  recipient?: {
    name: string;
    title?: string;
    company?: string;
  };
  research_insights?: {
    best_insight?: string;
    insight_type?:
      | "person_achievement"
      | "company_news"
      | "timing_opportunity"
      | "hiring_growth"
      | "media_coverage"
      | "none_found";
    email_opener?: string;
    confidence_level?: "high" | "medium" | "low";
    citations?: string[];
  };
  [key: string]: unknown;
}

interface EmailPromptCardProps {
  prompt: EmailPromptCardRow;
  isSelected: boolean;
  onSelect: () => void;
  onTest: () => void;
  onDelete: () => void;
  onEdit: () => void;
  isLoading: boolean;
  isWaiting?: boolean;
  isDeleting: boolean;
  isEnablingTest: boolean;
  previewEmail: PreviewEmail | null;
  isViewOnly: boolean;
  displayType?: EmailDisplayType;
  customPrompt?: boolean;
  setCreatePromptOpen: (value: boolean) => void;
  setEditCustomPrompt: (value: boolean) => void;
  enhanceWithPerplexity?: boolean;
  campaignType: CampaignType;
  status: GenericStatus;
}

export function EmailPromptCard({
  prompt,
  isSelected,
  onSelect,
  onTest,
  onDelete,
  onEdit,
  isLoading,
  isWaiting = false,
  isDeleting,
  isEnablingTest,
  previewEmail,
  setCreatePromptOpen,
  setEditCustomPrompt,
  isViewOnly,
  enhanceWithPerplexity = true,
  campaignType,
  status,
}: EmailPromptCardProps) {
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showTestEnabledDialog, setShowTestEnabledDialog] = useState(false);

  // Determine card color based on prompt type (default vs custom)
  const isCustom = prompt.prompt_type === "custom";
  const headerBgColor = isCustom ? "bg-purple-100" : "bg-blue-100";
  const headerTextColor = isCustom ? "text-purple-800" : "text-blue-800";
  const headerBorderColor = isCustom ? "border-purple-200" : "border-blue-200";

  const subject = previewEmail?.subject || prompt.example_subject;
  const body = previewEmail?.body_html || prompt.example_body;

  const isLinkedInCampaign = isLinkedInCampaignType(campaignType);

  // This prevents the flash of "not generated yet" message
  const shouldShowLoading =
    isLoading ||
    isWaiting ||
    (prompt.prompt_type === "custom" && !previewEmail);

  const handleDelete = () => {
    setShowDeleteDialog(true);
  };

  const handleTests = () => {
    setShowTestEnabledDialog(true);
  };

  const handleConfirmDelete = () => {
    try {
      onDelete?.();
      toast.success("Prompt deleted successfully");
    } catch (_error) {
      toast.error("Failed to delete prompt");
    }
  };

  const handleConfirmTestEnabled = () => {
    try {
      onSelect();
      setShowTestEnabledDialog(false);

      // Show success toast
      if (isSelected) {
        toast.success("Prompt disabled successfully");
      } else {
        toast.success("Prompt enabled successfully");
      }
    } catch (_error) {
      // Show error toast
      if (isSelected) {
        toast.error("Failed to disable prompt");
      } else {
        toast.error("Failed to enable prompt");
      }
    }
  };

  return (
    <>
      <div className="relative flex h-full flex-col">
        {/* Card header with name and badges combined */}
        <div
          className={`rounded-t-lg px-4 py-3 ${headerBgColor} border-b ${headerBorderColor}`}>
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {/* Test badge */}
              <div className="mr-2 flex items-center">
                <span className="flex items-center rounded-md bg-blue-600 px-2 py-0.5 text-xs font-bold text-white">
                  Test{" "}
                  {prompt.name.includes("Test")
                    ? // Extract the number from "Test X:" format
                      prompt.name.split(":")[0].trim().match(/\d+/)?.[0] || "1"
                    : // Use the email type number if no test number in name
                      prompt.email_prompt_type === "send_email_1"
                      ? "1"
                      : prompt.email_prompt_type === "send_email_2"
                        ? "2"
                        : prompt.email_prompt_type === "send_email_3"
                          ? "3"
                          : prompt.email_prompt_type === "send_email_4"
                            ? "4"
                            : "1"}
                </span>
              </div>

              {/* Email prompt name */}
              <h3 className={`text-sm font-medium ${headerTextColor}`}>
                {prompt.name.includes("Test")
                  ? prompt.name.split(":").slice(1).join(":").trim()
                  : prompt.name}
              </h3>
            </div>

            <div className="flex items-center gap-2">
              {/* Type indicator as small tag */}
              <span
                className={`text-xs font-semibold ${isCustom ? "text-purple-800" : "text-blue-800"}`}>
                {isCustom ? "Custom" : "Default"}
              </span>
            </div>
          </div>

          <div className="mt-2">
            <p className="text-xs text-zinc-800">
              {prompt.description || "No description provided"}
            </p>
          </div>

          {/* Email type as subtle text below */}
          <div className="mt-1 text-left text-xs text-zinc-600">
            {prompt.email_prompt_type === "send_email_1" &&
              (isLinkedInCampaign ? "Initial Message" : "Initial Email")}
            {prompt.email_prompt_type === "send_email_2" && "First Follow Up"}
            {prompt.email_prompt_type === "send_email_3" && "Second Follow Up"}
            {prompt.email_prompt_type === "send_email_4" &&
              (isLinkedInCampaign ? "Goodbye Message" : "Goodbye Email")}
          </div>

          {/* Research Status Indicators - Show only if deep research is enabled */}
          {enhanceWithPerplexity && (
            <div className="mt-2">
              {isLoading ? (
                <div className="space-y-1">
                  <div className="flex items-center gap-1 rounded bg-blue-50 px-2 py-1">
                    <Loader2 className="h-3 w-3 animate-spin text-blue-600" />
                    <span className="text-xs font-medium text-blue-800">
                      AI Research in Progress...
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="flex items-center gap-1 rounded bg-green-50 px-2 py-0.5">
                      <User className="h-2.5 w-2.5 text-green-600" />
                      <span className="text-green-700">LinkedIn Posts</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-purple-50 px-2 py-0.5">
                      <Building2 className="h-2.5 w-2.5 text-purple-600" />
                      <span className="text-purple-700">Company News</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-orange-50 px-2 py-0.5">
                      <Newspaper className="h-2.5 w-2.5 text-orange-600" />
                      <span className="text-orange-700">Recent Articles</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-teal-50 px-2 py-0.5">
                      <Users className="h-2.5 w-2.5 text-teal-600" />
                      <span className="text-teal-700">Job Openings</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5">
                      <TrendingUp className="h-2.5 w-2.5 text-indigo-600" />
                      <span className="text-indigo-700">Achievements</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-pink-50 px-2 py-0.5">
                      <Search className="h-2.5 w-2.5 text-pink-600" />
                      <span className="text-pink-700">Media Coverage</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-1">
                    <CheckCircle className="h-3 w-3 text-green-600" />
                    <span className="text-xs font-medium text-green-800">
                      AI Research Completed
                    </span>
                  </div>

                  {/* Show what research was performed - specific activities with checkmarks */}
                  <div className="grid grid-cols-2 gap-1 text-xs">
                    <div className="flex items-center gap-1 rounded bg-green-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <User className="h-2.5 w-2.5 text-green-600" />
                      <span className="text-green-700">LinkedIn Posts</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-purple-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <Building2 className="h-2.5 w-2.5 text-purple-600" />
                      <span className="text-purple-700">Company News</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-orange-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <Newspaper className="h-2.5 w-2.5 text-orange-600" />
                      <span className="text-orange-700">Recent Articles</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-teal-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <Users className="h-2.5 w-2.5 text-teal-600" />
                      <span className="text-teal-700">Job Openings</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-indigo-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <TrendingUp className="h-2.5 w-2.5 text-indigo-600" />
                      <span className="text-indigo-700">Achievements</span>
                    </div>
                    <div className="flex items-center gap-1 rounded bg-pink-50 px-2 py-0.5">
                      <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                      <Search className="h-2.5 w-2.5 text-pink-600" />
                      <span className="text-pink-700">Media Coverage</span>
                    </div>
                  </div>

                  {/* Research Results - only show if we found something */}
                  {previewEmail?.research_insights &&
                    previewEmail.research_insights.insight_type !==
                      "none_found" && (
                      <div className="flex flex-wrap items-center gap-1">
                        {/* Research Type Badge */}
                        <div className="flex items-center gap-1 rounded bg-green-100 px-2 py-1">
                          {previewEmail.research_insights.insight_type ===
                            "person_achievement" && (
                            <User className="h-3 w-3 text-green-600" />
                          )}
                          {previewEmail.research_insights.insight_type ===
                            "company_news" && (
                            <Building2 className="h-3 w-3 text-green-600" />
                          )}
                          {previewEmail.research_insights.insight_type ===
                            "timing_opportunity" && (
                            <TrendingUp className="h-3 w-3 text-green-600" />
                          )}
                          {previewEmail.research_insights.insight_type ===
                            "hiring_growth" && (
                            <Users className="h-3 w-3 text-green-600" />
                          )}
                          {previewEmail.research_insights.insight_type ===
                            "media_coverage" && (
                            <Newspaper className="h-3 w-3 text-green-600" />
                          )}
                          <span className="text-xs font-medium text-green-800">
                            {previewEmail.research_insights.insight_type ===
                              "person_achievement" && "Found Achievement"}
                            {previewEmail.research_insights.insight_type ===
                              "company_news" && "Found Company News"}
                            {previewEmail.research_insights.insight_type ===
                              "timing_opportunity" && "Found Timing Opp"}
                            {previewEmail.research_insights.insight_type ===
                              "hiring_growth" && "Found Hiring Growth"}
                            {previewEmail.research_insights.insight_type ===
                              "media_coverage" && "Found Media Coverage"}
                          </span>
                        </div>

                        {/* Confidence Badge */}
                        {previewEmail.research_insights.confidence_level && (
                          <div
                            className={`flex items-center gap-1 rounded px-2 py-1 ${
                              previewEmail.research_insights
                                .confidence_level === "high"
                                ? "bg-green-100"
                                : previewEmail.research_insights
                                      .confidence_level === "medium"
                                  ? "bg-yellow-100"
                                  : "bg-red-100"
                            }`}>
                            {previewEmail.research_insights.confidence_level ===
                              "high" && (
                              <CheckCircle className="h-2.5 w-2.5 text-green-600" />
                            )}
                            {previewEmail.research_insights.confidence_level ===
                              "medium" && (
                              <AlertTriangle className="h-2.5 w-2.5 text-yellow-600" />
                            )}
                            {previewEmail.research_insights.confidence_level ===
                              "low" && (
                              <MinusCircle className="h-2.5 w-2.5 text-red-600" />
                            )}
                            <span
                              className={`text-xs font-medium ${
                                previewEmail.research_insights
                                  .confidence_level === "high"
                                  ? "text-green-800"
                                  : previewEmail.research_insights
                                        .confidence_level === "medium"
                                    ? "text-yellow-800"
                                    : "text-red-800"
                              }`}>
                              {previewEmail.research_insights.confidence_level}
                            </span>
                          </div>
                        )}

                        {/* Citations Count */}
                        {previewEmail.research_insights.citations &&
                          previewEmail.research_insights.citations.length >
                            0 && (
                            <div className="flex items-center gap-1 rounded bg-blue-100 px-2 py-1">
                              <span className="text-xs font-medium text-blue-800">
                                {
                                  previewEmail.research_insights.citations
                                    .length
                                }{" "}
                                sources
                              </span>
                            </div>
                          )}
                      </div>
                    )}

                  {/* Full Research Insights Display */}
                  <div className="mt-2">
                    <ResearchInsightsDisplay
                      researchData={previewEmail?.research_insights}
                      researchDisabled={!previewEmail?.research_insights}
                      className=""
                    />
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Example email content */}
        <div
          className={cn(
            "flex flex-col rounded-b-lg border border-zinc-800 bg-zinc-900 p-4",
            { "flex-1": isLoading },
          )}>
          {/* Recipient information */}
          <div className="mb-4 flex items-center gap-3">
            <Avatar className="h-12 w-12">
              <AvatarImage src={undefined} />
              <AvatarFallback>
                {isLoading && !previewEmail?.recipient
                  ? null
                  : (
                      previewEmail?.recipient?.name ||
                      prompt.example_recipient ||
                      "Example Recipient"
                    )
                      .split(" ")
                      .map((name: string) => name[0])
                      .join("")}
              </AvatarFallback>
            </Avatar>
            <div className="w-full">
              {previewEmail?.recipient ? (
                <>
                  <p className="font-medium">{previewEmail.recipient.name}</p>
                  {(previewEmail.recipient.title ||
                    previewEmail.recipient.company) && (
                    <p className="text-xs text-zinc-400">
                      {previewEmail.recipient.title}
                      {previewEmail.recipient.title &&
                        previewEmail.recipient.company &&
                        " at "}
                      {previewEmail.recipient.company}
                    </p>
                  )}
                </>
              ) : isLoading ? (
                <>
                  <div className="bg-muted mb-1 h-5 w-1/2 rounded"></div>
                  <div className="bg-muted h-4 rounded"></div>
                </>
              ) : (
                <>
                  <p className="font-medium">
                    {prompt.example_recipient || "Example Recipient"}
                  </p>
                  <p className="text-xs text-zinc-400">Recipient</p>
                </>
              )}
            </div>
          </div>

          {status === genericStatus.Values.Error ? (
            <div className="my-6 flex flex-1 flex-col items-center justify-center text-center">
              <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-500" />
              <h3 className="mb-2 text-lg font-semibold text-red-400">
                Email Generation Failed
              </h3>
              <p className="mb-4 text-sm text-zinc-400">
                We encountered an error while generating your email preview.
                Please try again.
              </p>
              <Button
                onClick={onTest}
                disabled={isLoading || isWaiting || isViewOnly}
                variant="outline"
                size="sm"
                className="rounded-md border-red-500/50 bg-red-500/10 px-4 py-2 text-red-400 transition-colors hover:bg-red-500/20 hover:text-red-300">
                <div className="flex items-center justify-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry Generation</span>
                </div>
              </Button>
            </div>
          ) : shouldShowLoading ? (
            <div className="my-6 flex flex-1 items-center justify-center">
              <div className="text-center">
                {isWaiting ? (
                  <>
                    <Clock className="mx-auto mb-4 h-10 w-10 text-orange-400" />
                    <p className="text-sm text-orange-400">
                      Waiting in queue...
                    </p>
                  </>
                ) : (
                  <>
                    <Loader
                      position="relative"
                      size={40}
                      className="mx-auto mb-4"
                    />
                    <p className="text-sm text-zinc-400">
                      {isLinkedInCampaign
                        ? "Generating message preview..."
                        : "Generating email preview..."}
                    </p>
                  </>
                )}
              </div>
            </div>
          ) : (
            <>
              {/* Subject line */}
              {!campaignType.toLowerCase().includes("linkedin") && (
                <div className="mb-3">
                  <span className="inline text-[15px] font-semibold">
                    Subject:&nbsp;{" "}
                  </span>
                  <p className="inline font-medium">
                    {subject || "Not yet generated"}
                  </p>
                </div>
              )}

              {/* Body content */}
              <div className="flex-1 border-t border-zinc-800 pt-3 text-sm dark:border-zinc-800 [&_a]:text-blue-400 [&_p]:my-3.5">
                <div className="mb-3">
                  <p className="text-[15px] font-semibold">
                    {" "}
                    {campaignType.toLowerCase().includes("linkedin")
                      ? "Message :"
                      : "Body:"}
                  </p>
                </div>
                <div className="mb-4 flex h-[calc(100%-16px)] max-h-[300px] flex-col overflow-y-auto whitespace-pre-line text-zinc-300">
                  {body ? (
                    <SecureEmailHtml
                      html={body}
                      fallback={
                        <div className="flex h-full flex-col items-center justify-center text-center text-zinc-400">
                          <p>Failed to render content safely</p>
                        </div>
                      }
                    />
                  ) : (
                    <div className="flex h-full flex-col items-center justify-center text-center text-zinc-400">
                      <p>
                        {isLinkedInCampaign
                          ? "The message content hasn't been generated yet."
                          : "The email content hasn't been generated yet."}
                      </p>
                      <p className="text-sm">
                        Click the "Update preview" button below to generate an
                        {isLinkedInCampaign ? "message" : "email"} preview.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}

          {/* Card actions */}
          <div className="mt-4 flex items-center justify-between gap-2">
            {/* Checkbox moved to bottom left */}
            <div className="flex items-center gap-2">
              <Checkbox
                id={`prompt-${prompt.id}`}
                checked={isSelected}
                onCheckedChange={handleTests}
                disabled={isLoading || isWaiting || isViewOnly}
                className="h-5 w-5 border-2 border-zinc-500 data-[state=checked]:border-blue-600 data-[state=checked]:bg-blue-600"
              />
              <Label
                htmlFor={`prompt-${prompt.id}`}
                className="text-xs text-zinc-400">
                Test Enabled
              </Label>
            </div>

            <div className="flex items-center gap-2">
              {/* Edit and Delete buttons: only show for custom prompts */}
              {isCustom && (
                <div className="flex items-center gap-2">
                  <Button
                    onClick={() => {
                      setCreatePromptOpen(true);
                      setEditCustomPrompt(true);
                      onEdit();
                    }}
                    disabled={isLoading || isWaiting || isViewOnly}
                    variant="outline"
                    size="sm"
                    className="!h-6 rounded-md border-none bg-zinc-800 px-3 py-1 text-xs text-green-400 transition-colors hover:bg-green-900/20 hover:text-green-300">
                    <div className="flex items-center justify-center gap-1">
                      <SquarePen className="h-3 w-3" />
                    </div>
                  </Button>

                  <Button
                    onClick={handleDelete}
                    disabled={isLoading || isWaiting || isViewOnly}
                    variant="outline"
                    size="sm"
                    className="!h-6 rounded-md border-none bg-zinc-800 px-3 py-1 text-xs text-red-400 transition-colors hover:bg-red-900/20 hover:text-red-300">
                    <div className="flex items-center justify-center gap-1">
                      <Trash2 className="h-3 w-3" />
                    </div>
                  </Button>
                </div>
              )}

              <Button
                onClick={onTest}
                disabled={isLoading || isWaiting || isViewOnly}
                variant="outline"
                size="sm"
                className="!h-6 rounded-md border-none bg-zinc-800 px-3 py-1 text-xs text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white">
                <div className="flex items-center justify-center gap-1">
                  <BeakerIcon className="h-3 w-3" />
                  <span>Update preview</span>
                </div>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="border border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">Delete Prompt</DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to delete this prompt?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              Cancel
            </Button>
            <Button
              onClick={handleConfirmDelete}
              disabled={isLoading || isDeleting}
              className="border-red-500/50 bg-red-500/10 hover:bg-red-500 hover:text-white">
              {isDeleting ? <Loader position="relative" /> : "Delete"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Test Enabled Confirmation Dialog */}
      <Dialog
        open={showTestEnabledDialog}
        onOpenChange={setShowTestEnabledDialog}>
        <DialogContent className="border border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">
              {isSelected ? "Disable Prompt" : "Enable Prompt"}
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to {isSelected ? "disable" : "enable"} this
              prompt?
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-3">
            <Button
              variant="outline"
              onClick={() => setShowTestEnabledDialog(false)}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              Cancel
            </Button>
            <Button
              onClick={handleConfirmTestEnabled}
              disabled={isEnablingTest}
              className={
                isSelected
                  ? "border-red-500/50 bg-red-500/10 hover:bg-red-500 hover:text-white"
                  : "border-green-500/50 bg-green-500/10 hover:bg-green-500 hover:text-white"
              }>
              {isEnablingTest ? (
                <Loader position="relative" />
              ) : isSelected ? (
                "Disable Prompt"
              ) : (
                "Enable Prompt"
              )}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

"use client";

import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Copy, Mail, User, Building2, Calendar } from "lucide-react";
import toast from "react-hot-toast";
import { EmailPromptCardRow } from "@reachpilot-ai/db";

interface PromptModalProps {
  isOpen: boolean;
  onClose: () => void;
  promptData: EmailPromptCardRow | null;
  isLoading?: boolean;
  isVideoCampaign?: boolean;
}

export const PromptModal: React.FC<PromptModalProps> = ({
  isOpen,
  onClose,
  promptData,
  isLoading = false,
  isVideoCampaign = false,
}) => {
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard`);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) {
      return "N/A";
    }
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  if (!promptData && !isLoading) {
    return null;
  }

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-h-[90vh] max-w-4xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold text-white">
            {isLoading ? "Loading..." : promptData?.name || "Prompt Details"}
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            {isLoading
              ? "Fetching prompt details..."
              : promptData?.description ||
                "View the complete prompt content and examples"}
          </DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <div className="h-8 w-8 animate-spin rounded-full border-b-2 border-blue-500"></div>
          </div>
        ) : promptData ? (
          <div className="space-y-6">
            {/* Basic Information */}
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Mail className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-medium text-zinc-300">
                    Email Type
                  </span>
                </div>
                <p className="text-sm text-zinc-400">
                  {promptData.email_prompt_type || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-medium text-zinc-300">
                    Created
                  </span>
                </div>
                <p className="text-sm text-zinc-400">
                  {formatDate(promptData.created_at)}
                </p>
              </div>
            </div>

            {/* Subject Line Prompt */}
            {promptData.subject_prompt && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Subject Line Prompt
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        promptData.subject_prompt!,
                        "Subject line prompt",
                      )
                    }
                    className="text-xs">
                    <Copy className="mr-1 h-3 w-3" />
                    Copy Prompt
                  </Button>
                </div>

                <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                  <p className="whitespace-pre-wrap font-mono text-sm text-zinc-200">
                    {promptData.subject_prompt}
                  </p>
                </div>
              </div>
            )}

            {/* Video Subject Line Prompt - Only show for video campaigns */}
            {isVideoCampaign && promptData.video_subject_prompt && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Video Subject Line Prompt
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        promptData.video_subject_prompt!,
                        "Video subject line prompt",
                      )
                    }
                    className="text-xs">
                    <Copy className="mr-1 h-3 w-3" />
                    Copy Prompt
                  </Button>
                </div>

                <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                  <p className="whitespace-pre-wrap font-mono text-sm text-zinc-200">
                    {promptData.video_subject_prompt}
                  </p>
                </div>
              </div>
            )}

            {/* Email Body Prompt */}
            {promptData.body_prompt && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Email Body Prompt
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        promptData.body_prompt!,
                        "Email body prompt",
                      )
                    }
                    className="text-xs">
                    <Copy className="mr-1 h-3 w-3" />
                    Copy Prompt
                  </Button>
                </div>

                <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                  <p className="whitespace-pre-wrap font-mono text-sm text-zinc-200">
                    {promptData.body_prompt}
                  </p>
                </div>

                {/* Complete Email Example */}
                {(promptData.example_subject || promptData.example_body) && (
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-white">
                      Complete Email Example
                    </h4>
                    <div className="rounded-lg border border-zinc-600 bg-zinc-700/20 p-6">
                      <div className="space-y-4">
                        {/* Subject */}
                        {promptData.example_subject && (
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-zinc-400">
                                Subject:
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  copyToClipboard(
                                    promptData.example_subject!,
                                    "Subject line",
                                  )
                                }
                                className="text-xs">
                                <Copy className="mr-1 h-3 w-3" />
                                Copy
                              </Button>
                            </div>
                            <div className="rounded border border-zinc-600 bg-zinc-800/30 p-3">
                              <p className="text-sm text-zinc-100">
                                {promptData.example_subject}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Body */}
                        {promptData.example_body && (
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-zinc-400">
                                Body:
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  copyToClipboard(
                                    promptData.example_body!,
                                    "Email body",
                                  )
                                }
                                className="text-xs">
                                <Copy className="mr-1 h-3 w-3" />
                                Copy
                              </Button>
                            </div>
                            <div className="rounded border border-zinc-600 bg-zinc-800/30 p-3">
                              <p className="whitespace-pre-wrap text-sm text-zinc-100">
                                {promptData.example_body}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Video Email Body Prompt - Only show for video campaigns */}
            {isVideoCampaign && promptData.video_body_prompt && (
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-white">
                    Video Email Body Prompt
                  </h3>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(
                        promptData.video_body_prompt!,
                        "Video email body prompt",
                      )
                    }
                    className="text-xs">
                    <Copy className="mr-1 h-3 w-3" />
                    Copy Prompt
                  </Button>
                </div>

                <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                  <p className="whitespace-pre-wrap font-mono text-sm text-zinc-200">
                    {promptData.video_body_prompt}
                  </p>
                </div>

                {/* Complete Video Email Example */}
                {(promptData.example_subject_video ||
                  promptData.example_body_video) && (
                  <div className="space-y-3">
                    <h4 className="text-lg font-semibold text-white">
                      Complete Video Email Example
                    </h4>
                    <div className="rounded-lg border border-zinc-600 bg-zinc-700/20 p-6">
                      <div className="space-y-4">
                        {/* Subject */}
                        {promptData.example_subject_video && (
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-zinc-400">
                                Subject:
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  copyToClipboard(
                                    promptData.example_subject_video!,
                                    "Video subject line",
                                  )
                                }
                                className="text-xs">
                                <Copy className="mr-1 h-3 w-3" />
                                Copy
                              </Button>
                            </div>
                            <div className="rounded border border-zinc-600 bg-zinc-800/30 p-3">
                              <p className="text-sm text-zinc-100">
                                {promptData.example_subject_video}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Body */}
                        {promptData.example_body_video && (
                          <div>
                            <div className="mb-2 flex items-center justify-between">
                              <span className="text-sm font-medium text-zinc-400">
                                Body:
                              </span>
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() =>
                                  copyToClipboard(
                                    promptData.example_body_video!,
                                    "Video email body",
                                  )
                                }
                                className="text-xs">
                                <Copy className="mr-1 h-3 w-3" />
                                Copy
                              </Button>
                            </div>
                            <div className="rounded border border-zinc-600 bg-zinc-800/30 p-3">
                              <p className="whitespace-pre-wrap text-sm text-zinc-100">
                                {promptData.example_body_video}
                              </p>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sender and Recipient Examples */}
            {(promptData.example_sender || promptData.example_recipient) && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {promptData.example_sender && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <User className="h-4 w-4 text-blue-400" />
                      <span className="text-sm font-medium text-zinc-300">
                        Example Sender
                      </span>
                    </div>
                    <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
                      <p className="text-sm text-zinc-200">
                        {promptData.example_sender}
                      </p>
                    </div>
                  </div>
                )}
                {promptData.example_recipient && (
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Building2 className="h-4 w-4 text-purple-400" />
                      <span className="text-sm font-medium text-zinc-300">
                        Example Recipient
                      </span>
                    </div>
                    <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
                      <p className="text-sm text-zinc-200">
                        {promptData.example_recipient}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Additional Properties */}
            <div className="grid grid-cols-1 gap-4 border-t border-zinc-700 pt-4 md:grid-cols-3">
              <div className="space-y-2">
                <span className="text-sm font-medium text-zinc-300">
                  Video Email
                </span>
                <p className="text-sm text-zinc-400">
                  {promptData.is_video_email ? "Yes" : "No"}
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-sm font-medium text-zinc-300">
                  CTA Preference
                </span>
                <p className="text-sm text-zinc-400">
                  {promptData.cta_preference || "N/A"}
                </p>
              </div>
              <div className="space-y-2">
                <span className="text-sm font-medium text-zinc-300">
                  Prompt Type
                </span>
                <p className="text-sm text-zinc-400">
                  {promptData.prompt_type || "N/A"}
                </p>
              </div>
            </div>
          </div>
        ) : null}
      </DialogContent>
    </Dialog>
  );
};

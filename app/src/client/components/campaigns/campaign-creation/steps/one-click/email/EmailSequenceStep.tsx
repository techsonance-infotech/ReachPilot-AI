"use client";

import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Button } from "@/client/components/ui/button";
import {
  ArrowDownIcon,
  ChatBubbleLeftRightIcon,
  ClockIcon,
  EnvelopeIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import React, { useEffect, useRef, useState } from "react";
import { TestEmail } from "./TestEmail";
import { CampaignCreationHeader } from "../../../CampaignCreationHeader";
import { RefreshCw } from "lucide-react";
import { EmailCard } from "@/client/components/campaigns/campaign-creation/steps/one-click/email/EmailContent";
import { AutoHandleCard } from "@/client/components/campaigns/campaign-creation/steps/one-click/email/AutoHandleCard";
import {
  genericStatus,
  campaignType,
  CampaignEmailSequence,
} from "@reachpilot-ai/db";
import { useQueryClient } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import toast from "react-hot-toast";
import { TriggerCampaignDummyDataAlert } from "../../../trigger/TriggerCampaignDummyDataAlert";

// Placeholder for email card with loading spinner
const EmailPlaceholder = ({ colorIndex }: { colorIndex: number }) => {
  const colorClasses = [
    "border-blue-500/20 bg-blue-500/5",
    "border-purple-500/20 bg-purple-500/5",
    "border-amber-500/20 bg-amber-500/5",
  ];

  return (
    <div
      className={`relative rounded-md border border-dashed p-5 ${colorClasses[colorIndex % 3]} flex min-h-[180px] flex-col items-center justify-center`}>
      <div className="relative h-8 w-8">
        <div className="absolute inset-0 animate-spin rounded-full border-2 border-b-zinc-700 border-l-zinc-700 border-r-zinc-700 border-t-blue-400" />
      </div>
      <p className="mt-3 text-xs text-zinc-500">Generating email...</p>
    </div>
  );
};

// Add a proper interface for email status instead of using 'any'
interface EmailStepStatus {
  status: string;
  emailSequences: Array<{
    emails: Array<{
      subject: string;
      body_html: string;
      body_text: string;
      psychology: string;
      status?: string;
      error?: string;
      positivity?: number;
      reading_level?: number | null;
      spam_word_count?: number;
      email_test_prompt_name: string;
      video?: unknown;
    }>;
    persona: {
      title: string;
      name: string;
      company_name: string;
      leads: {
        people: Array<{
          photo_url?: string | null;
        }>;
      };
    };
  }>;
  errorMessage?: string;
  progress?: {
    current: number;
    total: number;
    lastUpdated: string;
  };
}

type EmailItem = CampaignEmailSequence["emails"][number];

export function EmailSequenceStep() {
  const {
    data: { campaign },
    loaders: { isGeneratingEmailSequences },
    state: { isViewOnly },
    mutations: { generateEmailSequences },
  } = useCampaignCreationContext();

  // Add error state
  const [runtimeError, setRuntimeError] = useState<Error | null>(null);

  // Remove unused state and progress tracking
  const queryClient = useQueryClient();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Reset error state when refreshing
  useEffect(() => {
    if (isGeneratingEmailSequences) {
      setRuntimeError(null);
    }
  }, [isGeneratingEmailSequences]);

  // Add defensive check for campaign id
  const campaignId = campaign?.id;

  // Set up polling while emails are generating
  useEffect(() => {
    if (isGeneratingEmailSequences && campaignId) {
      // Function to poll for updates
      const pollForUpdates = async () => {
        try {
          // Refresh the campaign data
          await queryClient.invalidateQueries({
            queryKey: campaignApi.single(campaignId).queryKey,
          });
        } catch (_error) {
          // Ignore errors during polling - they will be handled by the main query
        }
      };

      // Start polling every 5 seconds
      pollingIntervalRef.current = setInterval(pollForUpdates, 5000);

      // Cleanup on unmount or when done generating
      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    } else {
      // Clean up interval if generation is complete
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  }, [isGeneratingEmailSequences, campaignId, queryClient]);

  useEffect(() => {}, [isGeneratingEmailSequences]);

  // Function to refresh emails - will cancel any ongoing operation
  const handleRefreshEmails = () => {
    setRuntimeError(null);
    generateEmailSequences();
    toast("Refreshing email sequences...", {
      icon: "🔄",
      duration: 3000,
    });
  };

  // Wrap the content in an error handler
  const renderEmailContent = () => {
    try {
      if (isGeneratingEmailSequences) {
        return (
          // Always show placeholder skeletons when generating
          <>
            <CampaignCreationHeader
              title="Email Sequences (Generating...)"
              subtext="We're generating personalized email sequences for different buyer personas. Emails will appear as they're created."
            />
            {/* Warning alert for trigger-based campaigns */}
            {campaign?.type === campaignType.Values["Trigger-Based"] && (
              <div className="mx-auto mb-6 max-w-[1200px] pb-4">
                <TriggerCampaignDummyDataAlert />
              </div>
            )}
            <div className="relative mx-auto max-w-[1200px] pb-20 pt-12">
              <div className="relative mb-4 grid grid-cols-3 gap-10">
                {Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div className="mb-4">
                      <p className="rounded-full bg-blue-600 px-6 py-1.5 text-sm font-medium text-white shadow-sm">
                        Start
                      </p>
                    </div>
                    <div className="h-16 w-[1px] bg-zinc-700"></div>
                    <div className="absolute bottom-0">
                      <ArrowDownIcon className="h-4 w-4 text-zinc-500" />
                    </div>
                  </div>
                ))}
              </div>

              {Array.from({ length: campaign.email_count_per_lead }).map(
                (_, sequenceIndex) => (
                  <div
                    key={sequenceIndex}
                    className="relative mb-7"
                    style={{
                      marginBottom: sequenceIndex < 3 ? "7rem" : "4rem",
                    }}>
                    <div className="grid grid-cols-3 gap-10">
                      {Array.from({ length: 3 }).map((_, personaIndex) => {
                        try {
                          // Check if this email has already been generated
                          const emailSequences =
                            campaign.metadata?.wizard?.steps?.emails
                              ?.emailSequences || [];
                          const hasRealData =
                            personaIndex < emailSequences.length &&
                            sequenceIndex <
                              (emailSequences[personaIndex]?.emails?.length ||
                                0);

                          // Verify all required properties exist before rendering the real email
                          const hasRequiredProperties =
                            hasRealData &&
                            emailSequences[personaIndex] &&
                            emailSequences[personaIndex].emails &&
                            emailSequences[personaIndex].emails[
                              sequenceIndex
                            ] &&
                            emailSequences[personaIndex].persona;

                          const emailItem: EmailItem | null =
                            hasRequiredProperties
                              ? (emailSequences[personaIndex].emails[
                                  sequenceIndex
                                ] as EmailItem)
                              : null;
                          const status = emailItem?.status;
                          const hasContent = Boolean(
                            emailItem &&
                              (emailItem.subject || emailItem.body_html),
                          );
                          return (
                            <div
                              key={`${sequenceIndex}-${personaIndex}`}
                              className="relative">
                              {hasRequiredProperties &&
                              status === genericStatus.Values.Success &&
                              hasContent ? (
                                <EmailCard
                                  email={emailItem as EmailItem}
                                  persona={emailSequences[personaIndex].persona}
                                  isFirstSequence={sequenceIndex === 0}
                                  colorIndex={personaIndex}
                                  video={
                                    campaign.add_video_to_emails?.[
                                      sequenceIndex
                                    ] === true
                                      ? (emailItem?.video as EmailItem["video"])
                                      : undefined
                                  }
                                  sequenceIndex={sequenceIndex}
                                  campaign={campaign}
                                />
                              ) : status === genericStatus.Values.Error ? (
                                <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
                                  <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
                                  <p className="mb-1 text-sm text-white">
                                    Failed to generate email
                                  </p>
                                </div>
                              ) : (
                                <EmailPlaceholder colorIndex={personaIndex} />
                              )}
                              {sequenceIndex <
                                campaign.email_count_per_lead - 1 && (
                                <div className="absolute left-1/2 top-full flex h-[85px] -translate-x-1/2 flex-col items-center">
                                  <div className="h-full w-[1px] bg-zinc-700"></div>
                                  <div className="absolute bottom-0 -translate-y-2">
                                    <ArrowDownIcon className="h-4 w-4 text-zinc-500" />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        } catch (_error) {
                          return (
                            <div
                              key={`${sequenceIndex}-${personaIndex}`}
                              className="relative">
                              <EmailPlaceholder colorIndex={personaIndex} />
                              {sequenceIndex <
                                campaign.email_count_per_lead - 1 && (
                                <div className="absolute left-1/2 top-full flex h-[85px] -translate-x-1/2 flex-col items-center">
                                  <div className="h-full w-[1px] bg-zinc-700"></div>
                                  <div className="absolute bottom-0 -translate-y-2">
                                    <ArrowDownIcon className="h-4 w-4 text-zinc-500" />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        }
                      })}
                    </div>
                  </div>
                ),
              )}
            </div>
          </>
        );
      } else if (
        campaign.metadata?.wizard?.steps?.emails?.status ===
        genericStatus.Values.Error
      ) {
        return (
          // Show error state with specific error message if available
          <>
            <CampaignCreationHeader
              title="Email Sequences (Error)"
              subtext="There was an error generating the email sequences. Please try again."
            />
            {/* Warning alert for trigger-based campaigns */}
            {campaign?.type === campaignType.Values["Trigger-Based"] && (
              <div className="mx-auto mb-6 max-w-[1200px] pb-4">
                <TriggerCampaignDummyDataAlert />
              </div>
            )}
            <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 text-center">
              <div className="flex max-w-lg flex-col items-center gap-4">
                <ShieldExclamationIcon className="h-12 w-12 text-red-500" />
                <h3 className="text-xl font-medium text-white">
                  Error generating email sequences
                </h3>
                {(campaign.metadata?.wizard?.steps?.emails as EmailStepStatus)
                  ?.errorMessage && (
                  <div className="flex items-start gap-2 rounded-md border border-red-500 bg-red-900/70 p-4 text-sm text-white shadow-md">
                    <span className="mt-0.5 inline-flex shrink-0">
                      <ShieldExclamationIcon className="h-4 w-4 text-red-300" />
                    </span>
                    <span>
                      {
                        (
                          campaign.metadata?.wizard?.steps
                            ?.emails as EmailStepStatus
                        )?.errorMessage
                      }
                    </span>
                  </div>
                )}
              </div>
              <Button size="xl" onClick={handleRefreshEmails}>
                Try Again
              </Button>
            </div>
          </>
        );
      } else {
        return (
          // Show completed sequences
          <>
            <CampaignCreationHeader
              title="Email Sequences (preview & test)"
              subtext="These 3 preview sequences show how your emails will connect with different
            personas, implementing psychological triggers and professional techniques for maximum impact."
            />
            {/* Warning alert for trigger-based campaigns */}
            {campaign?.type === campaignType.Values["Trigger-Based"] && (
              <div className="mx-auto mb-6 max-w-[1200px] pb-4">
                <TriggerCampaignDummyDataAlert />
              </div>
            )}

            <div className="relative mx-auto max-w-[1200px] pb-20 pt-12">
              <div className="relative mb-4 grid grid-cols-3 gap-10">
                {(
                  campaign.metadata?.wizard?.steps?.emails?.emailSequences || []
                ).map((_, index) => (
                  <div key={index} className="flex flex-col items-center">
                    <div className="mb-4">
                      <p className="rounded-full bg-blue-600 px-6 py-1.5 text-sm font-medium text-white shadow-sm">
                        Start
                      </p>
                    </div>
                    <div className="h-16 w-[1px] bg-zinc-700"></div>
                    <div className="absolute bottom-0">
                      <ArrowDownIcon className="h-4 w-4 text-zinc-500" />
                    </div>
                  </div>
                ))}
              </div>

              {Array.from({ length: campaign.email_count_per_lead }).map(
                (_, sequenceIndex) => (
                  <div
                    key={sequenceIndex}
                    className="relative mb-7"
                    style={{
                      marginBottom:
                        sequenceIndex < campaign.email_count_per_lead - 1
                          ? "7rem"
                          : "4rem",
                    }}>
                    <div className="grid grid-cols-3 gap-10">
                      {(
                        campaign.metadata?.wizard?.steps?.emails
                          ?.emailSequences || []
                      ).map((emailSequence, emailIndex) => {
                        try {
                          // Check if all required data is available
                          if (
                            !emailSequence?.emails ||
                            !emailSequence.emails[sequenceIndex] ||
                            !emailSequence.persona
                          ) {
                            return (
                              <div
                                key={`${sequenceIndex}-${emailIndex}`}
                                className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
                                <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
                                <p className="mb-1 text-sm text-white">
                                  Missing email data
                                </p>
                                <p className="text-xs text-red-300/70">
                                  Please try refreshing
                                </p>
                              </div>
                            );
                          }

                          const email = emailSequence.emails[
                            sequenceIndex
                          ] as EmailItem;
                          const persona = emailSequence.persona;
                          const status = email?.status;
                          const hasContent = Boolean(
                            email &&
                              (email.subject ||
                                email.body_html ||
                                email.body_text),
                          );
                          const video =
                            campaign.add_video_to_emails?.[sequenceIndex] ===
                            true
                              ? email.video
                              : undefined;

                          return (
                            <div
                              key={`${sequenceIndex}-${emailIndex}`}
                              className="relative">
                              {status === genericStatus.Values.Error ? (
                                <div className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
                                  <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
                                  <p className="mb-1 text-sm text-white">
                                    Failed to generate email
                                  </p>
                                </div>
                              ) : status === genericStatus.Values.Success &&
                                hasContent ? (
                                <EmailCard
                                  email={email}
                                  persona={persona}
                                  isFirstSequence={sequenceIndex === 0}
                                  colorIndex={emailIndex}
                                  video={video}
                                  sequenceIndex={sequenceIndex}
                                  campaign={campaign}
                                />
                              ) : (
                                <EmailPlaceholder colorIndex={emailIndex} />
                              )}
                              {sequenceIndex <
                                campaign.email_count_per_lead - 1 && (
                                <div className="absolute left-1/2 top-full flex h-[85px] -translate-x-1/2 flex-col items-center">
                                  <div className="h-full w-[1px] bg-zinc-700"></div>
                                  <div className="absolute bottom-0 -translate-y-2">
                                    <ArrowDownIcon className="h-4 w-4 text-zinc-500" />
                                  </div>
                                </div>
                              )}
                            </div>
                          );
                        } catch (_error) {
                          return (
                            <div
                              key={`${sequenceIndex}-${emailIndex}`}
                              className="flex min-h-[200px] flex-col items-center justify-center rounded-lg border border-red-500/50 bg-red-900/20 p-4 text-center">
                              <ShieldExclamationIcon className="mb-2 h-8 w-8 text-red-500" />
                              <p className="mb-1 text-sm text-white">
                                Failed to render email
                              </p>
                              <p className="text-xs text-red-300/70">
                                Please try refreshing
                              </p>
                            </div>
                          );
                        }
                      })}
                    </div>
                  </div>
                ),
              )}

              <div className="mx-auto mb-20 grid max-w-[900px] grid-cols-2 gap-8">
                <AutoHandleCard
                  title="Positive or negative response"
                  description="Send the owner a notification"
                  badgeText="Instant"
                  icon={<ChatBubbleLeftRightIcon className="h-6 w-6" />}
                  color="green"
                />

                <AutoHandleCard
                  title="Out of office response"
                  description="We'll send it after the prospect returns to office"
                  badgeText="2 weeks"
                  icon={<ClockIcon className="h-6 w-6" />}
                  color="purple"
                />

                <AutoHandleCard
                  title="Re-initiate email warmup"
                  description="You'll be notified once the mailbox is healed"
                  badgeText="Auto"
                  icon={<EnvelopeIcon className="h-6 w-6" />}
                  color="blue"
                />

                <AutoHandleCard
                  title="Mailbox rotation and deliverability"
                  description="Maintaining optimal sending reputation"
                  badgeText="Always on"
                  icon={<ShieldExclamationIcon className="h-6 w-6" />}
                  color="amber"
                />
              </div>

              <TestEmail />
            </div>
          </>
        );
      }
    } catch (error) {
      // Catch any runtime errors during rendering
      if (error instanceof Error && !runtimeError) {
        setRuntimeError(error);
      }

      // Show error UI
      return (
        <>
          <CampaignCreationHeader
            title="Email Sequences (Error)"
            subtext="There was an unexpected error displaying the email sequences. Please try refreshing."
          />
          <div className="flex min-h-[60vh] flex-col items-center justify-center space-y-4 text-center">
            <div className="flex max-w-lg flex-col items-center gap-4">
              <ShieldExclamationIcon className="h-12 w-12 text-red-500" />
              <h3 className="text-xl font-medium text-white">
                Unexpected error displaying emails
              </h3>
              <div className="flex items-start gap-2 rounded-md border border-red-500 bg-red-900/70 p-4 text-sm text-white shadow-md">
                <span className="mt-0.5 inline-flex shrink-0">
                  <ShieldExclamationIcon className="h-4 w-4 text-red-300" />
                </span>
                <span>
                  {runtimeError?.message ||
                    "An error occurred. Please try refreshing the page."}
                </span>
              </div>
            </div>
            <Button size="xl" onClick={handleRefreshEmails}>
              Try Again
            </Button>
          </div>
        </>
      );
    }
  };

  return (
    <>
      <div className="relative min-h-screen bg-black pb-20">
        {/* Always show the Refresh Preview button in the top right */}
        <div className="absolute right-10 top-12 z-20">
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-zinc-700 bg-zinc-800 text-xs transition-all hover:bg-zinc-700"
            onClick={handleRefreshEmails}
            disabled={isViewOnly}
            icon={
              isGeneratingEmailSequences ? (
                <RefreshCw className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-4 w-4" />
              )
            }>
            Refresh Preview
          </Button>
        </div>

        {renderEmailContent()}
      </div>
    </>
  );
}

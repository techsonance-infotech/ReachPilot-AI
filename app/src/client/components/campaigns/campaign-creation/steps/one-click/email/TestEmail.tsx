"use client";

import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import {
  EnvelopeIcon,
  ShieldExclamationIcon,
} from "@heroicons/react/24/outline";
import { CheckIcon } from "lucide-react";
import React, { useState } from "react";
import toast from "react-hot-toast";
import { useCampaignCreationContext } from "../../../CampaignCreationContext";
import { Form, Field, FieldProps, FormikProvider, useFormik } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { useSendTestEmail } from "@/client/api/mutations/email-tests";
import { videoJobStatus } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { mailboxApi } from "@/client/api/query-keys/mailbox";

const formSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Required")
    .email("Please enter a valid email address"),
  recipientName: z
    .string()
    .trim()
    .min(1, "Required")
    .max(100, "Name must be less than 100 characters")
    .optional(),
  senderEmail: z
    .string()
    .min(1, "Please select a sender mailbox")
    .refine(
      (value) => value !== "default",
      "Please select a specific sender mailbox",
    ),
  selectedEmailIndex: z.object({
    sequenceIndex: z.number(),
    emailIndex: z.number(),
  }),
});

type TestEmailFormValues = z.infer<typeof formSchema>;

export const TestEmail = () => {
  const [isEmailSent, setIsEmailSent] = useState(false);
  const [renderError, setRenderError] = useState<Error | null>(null);
  const { mutateAsync: sendTestEmail, isPending: isSending } =
    useSendTestEmail();

  const {
    data: { campaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  // Fetch workspace mailboxes
  const { data: mailboxes = [], isLoading: isLoadingMailboxes } = useQuery({
    ...mailboxApi.all._ctx.allForFilters,
  });

  const initialValues: TestEmailFormValues = {
    email: "",
    recipientName: "",
    senderEmail: "",
    selectedEmailIndex: {
      sequenceIndex: 0,
      emailIndex: 0,
    },
  };

  // Safely access email sequences with error handling
  const emailSequences =
    campaign?.metadata?.wizard?.steps?.emails?.emailSequences || [];
  const isDisabled = !emailSequences?.length;

  // Create email items safely for select dropdown
  const getEmailItems = () => {
    try {
      return Array.from({ length: campaign.email_count_per_lead }).map(
        (_, emailIndex) => (
          <SelectGroup key={`group-${emailIndex}`}>
            <SelectLabel className="text-xs text-zinc-300">
              Email {emailIndex + 1}
            </SelectLabel>
            {emailSequences
              .map((emailSequence, seqIndex) => {
                // Check if this email exists in the sequence
                if (
                  !emailSequence?.emails ||
                  !emailSequence.emails[emailIndex] ||
                  !emailSequence.persona
                ) {
                  return null; // Skip invalid entries
                }

                return (
                  <SelectItem
                    key={`item-${seqIndex}-${emailIndex}`}
                    value={`${seqIndex}-${emailIndex}`}
                    className="text-primary flex cursor-pointer items-center py-2 pl-5 pr-3 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200">
                    {`${emailSequence.persona.name} - ${emailSequence.emails[emailIndex].subject}`}
                  </SelectItem>
                );
              })
              .filter(Boolean)}{" "}
            {/* Filter out null values */}
          </SelectGroup>
        ),
      );
    } catch (error) {
      setRenderError(
        error instanceof Error
          ? error
          : new Error("Failed to render email items"),
      );
      return [];
    }
  };

  const formik = useFormik<TestEmailFormValues>({
    initialValues,
    validationSchema: toFormikValidationSchema(formSchema),
    onSubmit: async (values) => {
      try {
        // Verify email sequence exists
        const emailSequence =
          emailSequences[values.selectedEmailIndex.sequenceIndex];
        if (!emailSequence || !emailSequence.emails) {
          throw new Error("Selected email sequence not found");
        }

        // Verify email exists
        const email =
          emailSequence.emails[values.selectedEmailIndex.emailIndex];
        if (!email) {
          throw new Error("Selected email not found");
        }

        const data = await sendTestEmail({
          email,
          campaignId: campaign.id,
          workspaceId: campaign.workspace_id,
          recipientContactId: emailSequence.contact_id,
          recipientEmail: values.email,
          recipientName: values.recipientName,
          senderEmail: values.senderEmail,
          selectedEmailIndex: values.selectedEmailIndex,
          // Check if the video is still processing for the email sequence
          isProcessingVideo:
            emailSequence.emails[values.selectedEmailIndex.emailIndex]?.video
              ?.status === videoJobStatus.Values.PROCESSING,
          videoGenerationJobId:
            emailSequence.emails[values.selectedEmailIndex.emailIndex]?.video
              ?.campaign_video_id,
          // Pass the email sequence number (1-4)
          emailSequenceNumber: values.selectedEmailIndex.emailIndex + 1,
        });
        toast.success(data.message);

        setIsEmailSent(true);
        setTimeout(() => {
          setIsEmailSent(false);
        }, 3000);
      } catch (error) {
        toast.error(
          error instanceof Error ? error.message : "Failed to send test email",
        );
      }
    },
  });

  // If there's a rendering error, show error UI
  if (renderError) {
    return (
      <div className="mb-10 mt-16">
        <div className="mx-auto max-w-[900px] rounded-lg border border-red-800/50 bg-red-900/20 p-6">
          <div className="mb-4 flex items-center gap-3">
            <ShieldExclamationIcon className="h-6 w-6 text-red-500" />
            <h2 className="text-xl font-bold text-white">
              Error Loading Test Email Form
            </h2>
          </div>
          <p className="mb-6 text-sm text-zinc-200">
            There was a problem loading the test email form. Please try
            refreshing the page.
          </p>
          <p className="text-xs text-red-300">{renderError.message}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-10 mt-16">
      <div className="mx-auto max-w-[900px] rounded-lg border border-zinc-800 bg-zinc-900/80 p-6">
        <h2 className="mb-4 text-xl font-bold text-white">Test Any Email</h2>
        <p className="mb-6 text-sm text-zinc-400">
          Send any of the preview emails to yourself or a colleague to see how
          they look in a real inbox.
        </p>

        <FormikProvider value={formik}>
          <Form className="gap-6">
            <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
              <div>
                <Label
                  htmlFor="email-select"
                  className="mb-2 block text-sm font-medium text-zinc-300">
                  Select Email to Send
                </Label>
                <Field name="selectedEmailIndex">
                  {({ field }: FieldProps) => (
                    <Select
                      value={`${field.value.sequenceIndex}-${field.value.emailIndex}`}
                      onValueChange={(value) => {
                        const [seqIndex, emailIndex] = value
                          .split("-")
                          .map(Number);
                        formik.setFieldValue("selectedEmailIndex", {
                          sequenceIndex: seqIndex,
                          emailIndex,
                        });
                      }}
                      disabled={isDisabled || isViewOnly}>
                      <SelectTrigger
                        id="email-select"
                        className="h-12 w-full border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
                        disabled={isDisabled || isViewOnly}>
                        <SelectValue placeholder="Select an email" />
                      </SelectTrigger>
                      <SelectContent className="border border-white/10 bg-[#1a1a1a]">
                        {getEmailItems()}
                      </SelectContent>
                    </Select>
                  )}
                </Field>
              </div>

              <div>
                <Label
                  htmlFor="sender-email"
                  className="mb-2 block text-sm font-medium text-zinc-300">
                  Sender Email Address
                </Label>
                <Field name="senderEmail">
                  {({ field, meta }: FieldProps) => (
                    <div>
                      <Select
                        value={field.value || ""}
                        onValueChange={(value) => {
                          formik.setFieldValue("senderEmail", value);
                        }}
                        disabled={
                          isDisabled || isViewOnly || isLoadingMailboxes
                        }>
                        <SelectTrigger
                          id="sender-email"
                          className="h-12 w-full border-zinc-700 bg-zinc-800 px-3 py-2 text-sm"
                          disabled={
                            isDisabled || isViewOnly || isLoadingMailboxes
                          }>
                          <SelectValue
                            placeholder={
                              isLoadingMailboxes
                                ? "Loading mailboxes..."
                                : mailboxes.filter(
                                      (m) => m.status === "Connected",
                                    ).length === 0
                                  ? "No connected mailboxes available"
                                  : "Select a mailbox email"
                            }
                          />
                        </SelectTrigger>
                        <SelectContent className="border border-white/10 bg-[#1a1a1a]">
                          {(() => {
                            const connectedMailboxes = mailboxes.filter(
                              (mailbox) => mailbox.status === "Connected",
                            );

                            if (connectedMailboxes.length === 0) {
                              return (
                                <div
                                  className="flex cursor-default items-center py-2 pl-5 pr-3 text-sm text-zinc-400"
                                  role="option"
                                  aria-disabled="true"
                                  aria-selected="false">
                                  <div className="flex flex-col gap-1">
                                    <span>
                                      No connected mailboxes available
                                    </span>
                                    <button
                                      onClick={(e) => {
                                        e.preventDefault();
                                        window.open("/mailboxes/add", "_blank");
                                      }}
                                      className="text-left text-xs text-blue-400 hover:text-blue-300 hover:underline"
                                      type="button">
                                      Connect a mailbox first →
                                    </button>
                                  </div>
                                </div>
                              );
                            }

                            return connectedMailboxes.map((mailbox) => (
                              <SelectItem
                                key={mailbox.id}
                                value={mailbox.email}
                                className="text-primary flex cursor-pointer items-center py-2 pl-5 pr-3 text-sm text-zinc-400 hover:!bg-white/5 hover:!text-zinc-200">
                                {mailbox.email}
                              </SelectItem>
                            ));
                          })()}
                        </SelectContent>
                      </Select>
                      {meta.touched && meta.error && (
                        <p className="mt-1 text-sm text-red-500">
                          {meta.error}
                        </p>
                      )}
                    </div>
                  )}
                </Field>
                <p className="mt-1 text-xs text-zinc-500">
                  Select a connected mailbox to send the test email from
                </p>
              </div>

              <div>
                <Label
                  htmlFor="recipient-email"
                  className="mb-2 block text-sm font-medium text-zinc-300">
                  Recipient Email Address
                </Label>
                <Field name="email">
                  {({ field, meta }: FieldProps) => (
                    <div>
                      <Input
                        {...field}
                        id="recipient-email"
                        type="email"
                        className="border-zinc-700 bg-zinc-800"
                        placeholder="you@example.com"
                        disabled={isDisabled || isViewOnly}
                      />
                      {meta.touched && meta.error && (
                        <p className="mt-1 text-sm text-red-500">
                          {meta.error}
                        </p>
                      )}
                    </div>
                  )}
                </Field>
              </div>

              <div>
                <Label
                  htmlFor="recipient-name"
                  className="mb-2 block text-sm font-medium text-zinc-300">
                  Recipient Name (Optional)
                </Label>
                <Field name="recipientName">
                  {({ field, meta }: FieldProps) => (
                    <div>
                      <Input
                        {...field}
                        id="recipient-name"
                        type="text"
                        className="border-zinc-700 bg-zinc-800"
                        placeholder="John Doe"
                        disabled={isDisabled || isViewOnly}
                      />
                      {meta.touched && meta.error && (
                        <p className="mt-1 text-sm text-red-500">
                          {meta.error}
                        </p>
                      )}
                    </div>
                  )}
                </Field>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <p className="text-xs text-zinc-500">
                The test email will be sent from the selected mailbox.
              </p>
              <Button
                type="submit"
                disabled={isSending || isEmailSent || isDisabled || isViewOnly}
                className="ring-offset-background focus-visible:ring-ring text-primary-foreground inline-flex h-10 min-w-32 items-center justify-center whitespace-nowrap rounded-md border-none bg-blue-600 px-4 py-2 text-sm font-medium transition-colors hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50">
                {isSending ? (
                  <div className="flex items-center">
                    <div className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"></div>
                    Sending...
                  </div>
                ) : isEmailSent ? (
                  <div className="flex items-center">
                    <CheckIcon className="mr-2 h-4 w-4" />
                    Sent!
                  </div>
                ) : (
                  <div className="flex items-center">
                    <EnvelopeIcon className="mr-2 h-4 w-4" />
                    Send Test Email
                  </div>
                )}
              </Button>
            </div>
          </Form>
        </FormikProvider>
      </div>
    </div>
  );
};

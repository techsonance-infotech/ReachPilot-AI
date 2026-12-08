"use client";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Button } from "@/client/components/ui/button";
import { Card, CardSection } from "@/client/components/ui/card";
import { useUser } from "@/client/hooks/useUser";
import { LinkedInUser } from "@/types/linkedin";
import {
  campaignRecipientTimezoneSetting,
  CampaignRowLightweight,
  campaignType,
  CampaignType,
  unsubscribeType,
} from "@reachpilot-ai/db";
import { Form, FormikProps, FormikProvider } from "formik";
import {
  Calendar,
  ChartLine,
  HelpCircle,
  Loader2,
  Mail,
  Rocket,
  Settings,
  Target,
  Users,
} from "lucide-react";
import { z } from "zod";
import { CampaignInfo } from "./CampaignInfo";
import { CampaignTargeting } from "./CampaignTargeting";
import { SendingSchedule } from "./SendingSchedule";
import CreditUsageSection from "./CreditUsageSection";
import { PerformanceTrackingSection } from "./PerformanceTrackingSection";
import { UnsubscribeSettingsSection } from "./UnsubscribeSettingsSection";
import { AdditionalTestingLeadsSection } from "./AdditionalTestingLeadsSection";
import React, { useState } from "react";
import { isLinkedInCampaignType, WorkspaceSettingRow } from "@reachpilot-ai/db";
import { Save } from "lucide-react";
import { Input } from "@/client/components/forms/components/Input";
import { Checkbox } from "@/client/components/ui/checkbox";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { EmailLimitsSettings } from "@/client/components/mailboxes/mailbox-list/EmailLimitsSettings";

export type SellerPersonaSectionProps = {
  linkedInSenderPersona?: LinkedInUser[];
  campaigns?: Omit<CampaignRowLightweight, "metadata">[];
  isViewOnly?: boolean;
  loader?: boolean;
  type?: CampaignType;
  onClickLaunchCampaign: (searchParams?: URLSearchParams) => void;
  onClickSaveCampaign?: () => void;
  isCsvImportCampaign?: boolean;
  workspaceSetting?: WorkspaceSettingRow | null;
};

export const campaignLaunchFormikSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, { message: "Campaign name is required" })
      .max(255, { message: "Campaign name must be less than 255 characters" }),
    leadCount: z
      .number()
      .int()
      .min(1, { message: "Lead count must be at least 1" }),
    accountQuantity: z
      .number()
      .int()
      .min(1, { message: "Account quantity must be at least 1" })
      .max(5000, { message: "Account quantity must be less than 5000" })
      .default(200),
    excludeLeadsFromCampaignIds: z.string().array().optional(),
    campaignOwners: z
      .string()
      .array()
      .min(1, { message: "At least one campaign owner is required" }),
    recipientTimezone: campaignRecipientTimezoneSetting,
    sendingSchedule: z.tuple([
      z.boolean(),
      z.boolean(),
      z.boolean(),
      z.boolean(),
      z.boolean(),
      z.boolean(),
      z.boolean(),
    ]),
    autoPurchaseBundleCredit: z.boolean(),
    creditLimit: z.number(),
    performanceTrackingEnabled: z.boolean().default(true),
    unsubscribe_type: unsubscribeType,
    additionalTestingLeadsListId: z.string().optional(),
    additionalTestingLeadsListName: z.string().optional(),
    custom_signature: z.string().nullable().optional(),
    emailCountPerLead: z.number(),
    dayCountBetweenEmails: z.number(),
    enableEmailRampUp: z.boolean().default(true),
  })
  .superRefine((data, ctx) => {
    if (!data.sendingSchedule.some((value) => value)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "You must choose at least one day",
        path: ["sendingSchedule"],
      });
    }

    if (data.autoPurchaseBundleCredit && data.creditLimit < 1) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Credit limit must be at least 1",
        path: ["creditLimit"],
      });
    }

    if (
      data.unsubscribe_type === unsubscribeType.Values.SIGNATURE &&
      (!data.custom_signature || data.custom_signature.trim() === "")
    ) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message:
          "Custom signature text is required when signature option is selected",
        path: ["custom_signature"],
      });
    }
  });

export type CampaignLaunchFormValues = z.infer<
  typeof campaignLaunchFormikSchema
>;

export function CampaignEmailConfig({
  linkedInSenderPersona,
  onClickLaunchCampaign,
  onClickSaveCampaign,
  campaigns,
  isViewOnly,
  formik,
  isExistingLeadsCampaign = false,
  loader,
  isCsvImportCampaign = false,
  workspaceSetting: _workspaceSetting,
}: SellerPersonaSectionProps & {
  formik: FormikProps<CampaignLaunchFormValues>;
  isExistingLeadsCampaign?: boolean;
}) {
  const user = useUser();
  const [isLaunching, setIsLaunching] = useState(false);

  const {
    data: { campaign },
    loaders: { isUpdatingCampaign, isLaunchingCampaign },
    errors: { campaignUpdate },
  } = useCampaignCreationContext();

  const excludedTypes = [
    campaignType.Values.LinkedIn,
    campaignType.Values["LinkedIn Basic Search"],
    campaignType.Values["LinkedIn Sales Navigator"],
    campaignType.Values["LinkedIn Post Engagement"],
    campaignType.Values["LinkedIn CSV Upload"],
  ] as string[];

  const sellerPersonas = campaign.seller_personas;
  const type = campaign?.type;
  const isUnsubscribeVisible = excludedTypes.includes(type);
  const isLinkedInCampaign = isLinkedInCampaignType(type);

  // Check if it's a trigger campaign with only lead count validation error
  const isTriggerCampaignWithLeadCountError = () => {
    if (type !== campaignType.Values["Trigger-Based"]) {
      return false;
    }

    // Check if the only error is leadCount
    const errors = formik.errors;
    const errorKeys = Object.keys(errors);

    // If there's only one error and it's leadCount, ignore it for trigger campaigns
    return errorKeys.length === 1 && errorKeys.includes("leadCount");
  };

  let ownerEmails = [];

  ownerEmails =
    type === campaignType.Values.LinkedIn
      ? linkedInSenderPersona
        ? linkedInSenderPersona?.map((persona) =>
            persona.status === "active" ? persona?.liEmail : null,
          )
        : []
      : sellerPersonas?.map((persona) => persona?.owner_email);

  if (user && user.user?.email && !(type === campaignType.Values.LinkedIn)) {
    ownerEmails.push(user.user?.email);
  }

  if (ownerEmails.length) {
    ownerEmails = Array.from(
      new Set(ownerEmails.filter((email) => email !== null)),
    );
  }

  /* Email Limits handled by shared component */

  return (
    <FormikProvider value={formik}>
      <Form>
        <Card className="mx-auto flex w-full max-w-4xl flex-col !p-8">
          <div className="space-y-8">
            <CardSection
              heading={
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
                    <Mail className="h-5 w-5" />
                  </div>
                  Campaign Info
                </div>
              }
              className="space-y-6 pb-4">
              <CampaignInfo
                isViewOnly={isViewOnly}
                isExistingLeadsCampaign={isExistingLeadsCampaign}
                campaign={campaign}
                isCsvImportCampaign={isCsvImportCampaign}
              />
            </CardSection>
            {!isLinkedInCampaign && (
              <CardSection
                heading={
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
                      <Users className="h-5 w-5" />
                    </div>
                    Additional Testing Leads
                  </div>
                }
                className="space-y-6 pb-4">
                <AdditionalTestingLeadsSection isViewOnly={isViewOnly} />
              </CardSection>
            )}
            <CardSection
              heading={
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-purple-500/20 bg-purple-500/10 text-purple-500">
                    <Target className="h-5 w-5" />
                  </div>
                  Campaign Targeting & Ownership
                </div>
              }
              className="space-y-6 pb-4">
              <CampaignTargeting
                campaigns={campaigns ?? []}
                ownerEmails={ownerEmails.filter((email) => email !== null)}
                isViewOnly={isViewOnly}
                currentCampaign={campaign}
              />
            </CardSection>
            {!isLinkedInCampaignType(type) && (
              <CardSection
                heading={
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
                      <Calendar className="h-5 w-5" />
                    </div>
                    Sending Schedule
                  </div>
                }
                className="space-y-6 pb-4">
                <SendingSchedule isViewOnly={isViewOnly} />
              </CardSection>
            )}
            {!isUnsubscribeVisible && (
              <>
                <CardSection
                  heading={
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-yellow-500/20 bg-orange-500/10 text-yellow-500">
                        <ChartLine className="h-5 w-5" />
                      </div>
                      <h2 className="text-lg font-medium text-white">
                        Campaign Performance
                      </h2>
                    </div>
                  }
                  className="space-y-6 pb-4">
                  <PerformanceTrackingSection isViewOnly={isViewOnly} />
                </CardSection>

                <CardSection
                  heading={
                    <div className="flex items-center gap-3">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/20 bg-red-500/10 text-red-500">
                        <Mail className="h-5 w-5" />
                      </div>
                      <h2 className="text-lg font-medium text-white">
                        Unsubscribe Settings
                      </h2>
                    </div>
                  }
                  className="space-y-6 pb-4">
                  <UnsubscribeSettingsSection isViewOnly={isViewOnly} />
                </CardSection>
              </>
            )}

            <CardSection
              heading={
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-orange-500/20 bg-orange-500/10 text-orange-500">
                    <Settings className="h-5 w-5" />
                  </div>
                  <h2 className="text-lg font-medium text-white">
                    Credit Usage
                  </h2>
                </div>
              }
              className="space-y-6 pb-4">
              <CreditUsageSection
                autoPurchaseBundleCredit={
                  formik.values.autoPurchaseBundleCredit ?? false
                }
                creditLimit={formik.values.creditLimit ?? 0}
                isViewOnly={isViewOnly}
                errors={formik?.errors}
              />
            </CardSection>

            {/* Email Limits */}
            {!isLinkedInCampaign && (
              <CardSection
                heading={
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-blue-500/20 bg-blue-500/10 text-blue-500">
                      <Settings className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      Email Limits
                    </h2>
                  </div>
                }
                className="space-y-6 pb-4">
                <EmailLimitsSettings />
                <div className="mt-4 rounded-lg border border-amber-400/20 bg-amber-400/10 p-3 text-sm text-amber-400">
                  <strong>Note:</strong> Changing these values will apply across
                  all your campaigns in this workspace.
                </div>
              </CardSection>
            )}

            {!isLinkedInCampaign && (
              <CardSection
                heading={
                  <div className="flex items-center gap-3">
                    <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-indigo-500/20 bg-indigo-500/10 text-indigo-500">
                      <Settings className="h-5 w-5" />
                    </div>
                    <h2 className="text-lg font-semibold text-white">
                      Sequence Settings
                    </h2>
                  </div>
                }
                className="space-y-6 pb-4">
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                  <Input
                    name="emailCountPerLead"
                    label="Emails per lead"
                    type="number"
                    min={2}
                    max={4}
                    className="border-border h-auto !py-2.5 px-3.5"
                    containerProps={{
                      className: "space-y-2",
                    }}
                    readOnly={isViewOnly}
                  />
                  <Input
                    name="dayCountBetweenEmails"
                    label="Days between emails"
                    type="number"
                    min={2}
                    max={10}
                    className="border-border h-auto !py-2.5 px-3.5"
                    containerProps={{
                      className: "space-y-2",
                    }}
                    readOnly={isViewOnly}
                  />
                </div>

                <div className="mt-6">
                  <TooltipProvider>
                    <div className="flex items-center space-x-3">
                      <Checkbox
                        id="enableEmailRampUp"
                        checked={formik.values.enableEmailRampUp}
                        onCheckedChange={(checked) => {
                          formik.setFieldValue("enableEmailRampUp", checked);
                        }}
                        disabled={isViewOnly}
                      />
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor="enableEmailRampUp"
                          className="cursor-pointer text-base font-medium text-white">
                          Enable email ramp up
                        </label>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <HelpCircle className="h-4 w-4 cursor-help text-gray-400 hover:text-gray-300" />
                          </TooltipTrigger>
                          <TooltipContent className="max-w-xs">
                            <p className="text-sm">
                              We will send a lower amount of emails at the start
                              of the campaign and gradually increase the sending
                              amount as the campaign progresses
                              <br />
                              <br />
                              This is to not hurt the mailboxes' reputations and
                              to increase email deliverability
                            </p>
                          </TooltipContent>
                        </Tooltip>
                      </div>
                    </div>
                  </TooltipProvider>
                </div>
              </CardSection>
            )}
          </div>

          <div className="mx-auto mt-12 flex justify-center gap-4">
            {/* Save Button - Show for launched campaigns */}
            {onClickSaveCampaign && campaign.status !== "Draft" && (
              <Button
                className="ring-offset-background focus-visible:ring-ring inline-flex h-10 items-center justify-center whitespace-nowrap rounded-md border border-blue-500/30 bg-blue-500/10 px-6 py-6 text-lg font-medium text-blue-500 shadow-xl transition-colors hover:bg-blue-500/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                size="xl"
                type="button"
                onClick={async () => {
                  await onClickSaveCampaign();
                }}
                disabled={
                  isUpdatingCampaign || loader || !!formik.errors.name // Only require campaign name to be valid for save
                }>
                {isUpdatingCampaign ? (
                  <Loader2 className="!h-5 !w-5 animate-spin" />
                ) : (
                  <Save className="!h-5 !w-5" />
                )}
                Save Changes
              </Button>
            )}

            {/* Launch Button - Show for draft campaigns or when not in edit mode */}
            {campaign.status === "Draft" && (
              <Button
                className="ring-offset-background focus-visible:ring-ring hover:bg-primary/90 inline-flex h-10 w-[280px] items-center justify-center whitespace-nowrap rounded-md border-none bg-gradient-to-r from-[#2563eb] to-[#2563eb] px-10 py-6 text-lg font-medium text-white shadow-xl transition-colors hover:from-[#1d4ed8] hover:to-[#2563eb] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                size="xl"
                type="button"
                onClick={async () => {
                  setIsLaunching(true);
                  try {
                    const searchParams = new URLSearchParams();
                    const hasCreditLimit = formik.values.creditLimit > 0;
                    searchParams.append(
                      "auto_purchase_bundle_credit",
                      (
                        hasCreditLimit || formik.values.autoPurchaseBundleCredit
                      ).toString(),
                    );
                    if (hasCreditLimit) {
                      searchParams.append(
                        "credit_limit",
                        formik.values.creditLimit.toString(),
                      );
                    }
                    await onClickLaunchCampaign(searchParams);
                  } finally {
                    setIsLaunching(false);
                  }
                }}
                disabled={
                  isLaunching ||
                  isUpdatingCampaign ||
                  isLaunchingCampaign ||
                  loader ||
                  isViewOnly ||
                  (!formik.isValid && !isTriggerCampaignWithLeadCountError())
                }>
                {isLaunching || isLaunchingCampaign ? (
                  <Loader2 className="!h-5 !w-5 animate-spin" />
                ) : (
                  <Rocket className="!h-5 !w-5" />
                )}
                Launch campaign
              </Button>
            )}
          </div>
        </Card>

        {(campaignUpdate ||
          (!formik.isValid && !isTriggerCampaignWithLeadCountError())) && (
          <div className="mx-auto mt-2 max-w-4xl text-center text-lg font-medium text-red-500">
            There are invalid fields in the form
          </div>
        )}
      </Form>
    </FormikProvider>
  );
}

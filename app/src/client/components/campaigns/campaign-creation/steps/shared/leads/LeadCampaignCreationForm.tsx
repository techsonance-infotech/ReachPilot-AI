"use client";

import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { hubspotApi } from "@/client/api/query-keys/hubspot";
import { listApi } from "@/client/api/query-keys/list";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import { HubspotIcon, SalesforceIcon } from "@/client/components/icons";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Card, CardSection } from "@/client/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/collapsible";
import { FormDescription } from "@/client/components/ui/form";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { cn } from "@/client/utils/cn";
import { useQuery } from "@tanstack/react-query";
import { ErrorMessage, Field, FieldProps, Form, Formik } from "formik";
import {
  CircleAlert,
  CloudUpload,
  Database,
  Globe,
  GlobeIcon,
  LucideIcon,
  PencilLine,
  Sparkles,
  Users,
  PlusCircle,
  MessageSquare,
} from "lucide-react";
import { ComponentProps, HTMLAttributes, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { PrivacyPolicyText } from "../PrivacyPolicyText";
import { campaignType, CampaignType } from "@reachpilot-ai/db";
import { CampaignFeatures } from "../CampaignFeatures";
import { ExistingLeadsCampaignCreation } from "./ExistingLeadsCampaignCreation";
import { CustomRadioButton } from "../url/URLForm";
import { useCampaignCreationContext } from "../../../CampaignCreationContext";
import { Textarea } from "@/client/components/ui/textarea";
import { formatCompanyDetails } from "../url/URLStep";
import { urlRegex } from "@/common/utils/assert";
import Link from "next/link";
import { UploadCSVButton } from "../../../shared/UploadDomainsCSVButton";
import { SecureErrorHtml } from "@/client/utils/secureHtmlRenderer";
import { Text } from "@/client/components/ui/text";
import { FormErrorMessage } from "@/client/components/ui/form-error-message";
import { SmartVariableDropdown } from "../url/SmartVariableDropdown";

type LeadSource = "CSV" | "Salesforce" | "Hubspot";

const sourceList = [
  {
    id: "CSV",
    name: "Imported Leads",
    icon: CloudUpload,
    description: "CSV Uploads",
  },
  {
    id: "Salesforce",
    name: "Salesforce Leads",
    icon: SalesforceIcon,
    description: "CRM Integration",
  },
  {
    id: "Hubspot",
    name: "Hubspot Leads",
    icon: HubspotIcon,
    description: "Marketing Automation",
  },
];

const listSelectionDescription: Record<LeadSource, string> = {
  CSV: "These are leads that were previously uploaded from Settings > CSV Import.",
  Salesforce: "These are leads synced from your Salesforce account.",
  Hubspot: "These are leads synced from your Hubspot account.",
};

const formSchema = z
  .object({
    website: z.string().optional(),
    leadSource: z.enum(["CSV", "Salesforce", "Hubspot"]),
    listId: z.string().min(1, "Please select a lead list"),
    isManualEntrySelected: z.boolean().default(false),
    isFreeformEntrySelected: z.boolean().default(false),
    company_overview: z.string().optional(),
    // Freeform campaign fields
    freeform_campaign_context: z.string().optional(),
    freeform_target_audience: z.string().optional(),
    freeform_sample_subject: z.string().optional(),
    freeform_sample_body: z.string().optional(),
    error: z.string().optional(),
    company_overview_error: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const isManual = data.isManualEntrySelected;
    const isFreeform = data.isFreeformEntrySelected;
    const website = data.website?.trim() || "";
    const overview = data.company_overview?.trim() || "";

    // Only one option can be selected at a time
    if (isManual && isFreeform) {
      ctx.addIssue({
        path: ["isManualEntrySelected"],
        code: z.ZodIssueCode.custom,
        message: "Only one option can be selected at a time",
      });
    }

    // URL validation for URL option
    if (!isManual && !isFreeform) {
      if (!website) {
        ctx.addIssue({
          path: ["website"],
          code: z.ZodIssueCode.custom,
          message: "URL is required if manual entry is not selected",
        });
      } else if (!urlRegex.test(website)) {
        ctx.addIssue({
          path: ["website"],
          code: z.ZodIssueCode.custom,
          message:
            "Please enter a valid website URL or domain name (e.g., https://example.com or www.example.com)",
        });
      }
    }

    // Company overview validation for manual option
    if (isManual && !overview) {
      ctx.addIssue({
        path: ["company_overview"],
        code: z.ZodIssueCode.custom,
        message: "Company overview is required when manual entry is selected",
      });
    }

    // Freeform validation
    if (isFreeform) {
      if (!data.freeform_campaign_context?.trim()) {
        ctx.addIssue({
          path: ["freeform_campaign_context"],
          code: z.ZodIssueCode.custom,
          message: "Campaign context is required",
        });
      }
      if (!data.freeform_target_audience?.trim()) {
        ctx.addIssue({
          path: ["freeform_target_audience"],
          code: z.ZodIssueCode.custom,
          message: "Target audience is required",
        });
      }
      if (!data.freeform_sample_subject?.trim()) {
        ctx.addIssue({
          path: ["freeform_sample_subject"],
          code: z.ZodIssueCode.custom,
          message: "Sample subject is required",
        });
      }
      if (!data.freeform_sample_body?.trim()) {
        ctx.addIssue({
          path: ["freeform_sample_body"],
          code: z.ZodIssueCode.custom,
          message: "Sample body is required",
        });
      }
    }
  });

type FormValues = z.infer<typeof formSchema>;

const urlSectionDefaultContent = {
  title: "Company or Product Information",
  icon: Globe,
  url: {
    label: "Enter your website or product URL",
    placeholder: "https://www.example.com",
    helperText:
      "We'll analyze your website to extract company information and create personalized campaign content. Our AI system will generate your target audience, craft compelling messaging, and build complete email sequences - all automatically.",
  },
  overview: {
    label:
      "Your company or product details (We have prefilled it from Settings but feel free to edit)",
    placeholder:
      "Describe your company's products, services, target audience, value proposition, etc. The more details you provide, the better the campaign will be.",
    helperText:
      "Include information about your products/services, target audience, and unique selling points. Our AI will use this to find real prospects from our database of 750M+ professionals and create personalized email sequences.",
  },
  toggle: {
    manualEntry: (
      <>
        <PencilLine className="mr-2 h-5 w-5" />
        <span>Enter company or product information manually</span>
      </>
    ),
    urlEntry: (
      <>
        <Globe className="mr-2 h-5 w-5" />
        <span>Enter your company URL</span>
      </>
    ),
  },
};

const eventCampaignUrlSectionContent = {
  title: "Event or Webinar Information",
  icon: Globe,
  url: {
    label: "Enter your event or webinar URL",
    placeholder: "https://www.example.com/event",
    helperText:
      "We'll analyze your event or webinar to extract event information and create personalized campaign content. Our AI system will generate your target audience, craft compelling messaging, and build complete email sequences - all automatically.",
  },
  overview: {
    label:
      "Your event or webinar details (We have prefilled it from Settings but feel free to edit)",
    placeholder:
      "Describe your event or webinar's details, speakers, agenda, location, date and time, etc. The more details you provide, the better the campaign will be.",
    helperText:
      "Include information about your event or webinar, speakers, agenda, location, date and time, etc. Our AI will use this to create personalized email sequences.",
  },
  toggle: {
    manualEntry: (
      <>
        <PencilLine className="mr-2 h-5 w-5" />
        <span>Enter event or webinar information manually</span>
      </>
    ),
    urlEntry: (
      <>
        <Globe className="mr-2 h-5 w-5" />
        <span>Enter your event or webinar URL</span>
      </>
    ),
  },
};

const getUrlSectionContent = (type: CampaignType) => {
  if (type === campaignType.Enum.Event) {
    return eventCampaignUrlSectionContent;
  }

  return urlSectionDefaultContent;
};

export const LeadCampaignCreationForm = ({
  type = campaignType.Enum["Existing leads"],
  channel = "email",
}: {
  channel?: "linkedin" | "email";
  type?: CampaignType;
}) => {
  const [formValues, setFormValues] = useState<FormValues | null>(null);
  const [campaignCreationError, setCampaignCreationError] = useState<
    string | null
  >(null);
  const { data: contactLists } = useQuery(listApi.all("", "CONTACT"));
  const { data: hubspotContactLists } = useQuery(hubspotApi.contactLists);
  const { data: salesforceCampaigns } = useQuery(salesforceApi.campaigns);
  const { data: companyDetail, isLoading: isLoadingCompanyDetail } = useQuery(
    companyDetailApi.single,
  );

  const searchParams = useSearchParams();
  const context = useCampaignCreationContext({ strictCampaign: false });
  const isViewOnly = context?.state.isViewOnly;

  const leadListOptions = useMemo(() => {
    return {
      CSV: contactLists || [],
      Salesforce: salesforceCampaigns || [],
      Hubspot: hubspotContactLists || [],
    };
  }, [contactLists, hubspotContactLists, salesforceCampaigns]);

  const urlSectionContent = getUrlSectionContent(type);

  const handleCampaignCreationError = (error: string) => {
    setCampaignCreationError(error);
    setFormValues(null);
  };

  // Helper function to get the initial lead source based on URL source parameter
  const getInitialLeadSource = (): LeadSource => {
    const urlSource = searchParams?.get("source");

    // Map URL source parameter to lead source
    switch (urlSource?.toLowerCase()) {
      case "salesforce":
        return "Salesforce";
      case "hubspot":
        return "Hubspot";
      default:
        return "CSV";
    }
  };

  // Get initial values for the URLForm
  const getInitialFormValues = (): FormValues => {
    // For existing campaigns
    if (context && context.data) {
      const campaign = context.data.campaign;
      const url = campaign.url_submitted || "";
      const companyDetails = context.data.companyDetail;

      // Determine which radio button option was used based on saved data
      const isFreeformCampaign = campaign.is_freeform_campaign;
      const hasUrl = !!url;
      const hasFreeformData = !!(
        campaign.freeform_context_description ||
        campaign.freeform_target_audience ||
        campaign.freeform_sample_subject ||
        campaign.freeform_sample_body
      );

      // Logic for determining the selected option:
      // 1. If is_freeform_campaign is true OR has freeform data -> Freeform option (3rd radio)
      // 2. If has URL -> URL option (1st radio)  
      // 3. Otherwise -> Manual entry option (2nd radio)
      const wasManualEntryUsed = !hasUrl && !isFreeformCampaign && !hasFreeformData;

      // Get the existing company overview if it was saved with the campaign
      // This preserves any custom edits the user made in the manual entry form
      // We should prioritize getting the campaign's saved company_overview value
      const campaignCompany = campaign.campaign_company;
      const savedCompanyOverview = campaignCompany?.company_overview;

      if (isFreeformCampaign || hasFreeformData) {
        return {
          isManualEntrySelected: false,
          isFreeformEntrySelected: true,
          website: companyDetails.company_website || "",
          company_overview:
            savedCompanyOverview || formatCompanyDetails(companyDetails),
          error: "",
          company_overview_error: "",
          freeform_campaign_context:
            campaign.freeform_context_description || "",
          freeform_target_audience: campaign.freeform_target_audience || "",
          freeform_sample_subject: campaign.freeform_sample_subject || "",
          freeform_sample_body: campaign.freeform_sample_body || "",
          leadSource:
            campaign?.lead_info?.include?.emailList?.type || "CSV",
          listId:
            campaign?.lead_info?.include?.emailList?.listId || "",
        };
      }

      if (wasManualEntryUsed) {
        return {
          isManualEntrySelected: true,
          isFreeformEntrySelected: false,
          website: companyDetails.company_website || "",
          // Prioritize using the saved company overview from the campaign if it exists
          // This preserves user's custom edits rather than regenerating from company details
          company_overview:
            savedCompanyOverview || formatCompanyDetails(companyDetails),
          error: "",
          company_overview_error: "",
          freeform_campaign_context: "",
          freeform_target_audience: "",
          freeform_sample_subject: "",
          freeform_sample_body: "",
          leadSource:
            context.data.campaign?.lead_info?.include?.emailList?.type || "CSV",
          listId:
            context.data.campaign?.lead_info?.include?.emailList?.listId || "",
        };
      }

      // If URL exists, use URL mode
      return {
        isManualEntrySelected: false,
        isFreeformEntrySelected: false,
        website: url,
        // Still preserve any saved company overview in case they switch to manual mode
        company_overview:
          savedCompanyOverview || formatCompanyDetails(companyDetails),
        error: "",
        company_overview_error: "",
        freeform_campaign_context: "",
        freeform_target_audience: "",
        freeform_sample_subject: "",
        freeform_sample_body: "",
        leadSource:
          context.data.campaign?.lead_info?.include?.emailList?.type || "CSV",
        listId:
          context.data.campaign?.lead_info?.include?.emailList?.listId || "",
      };
    }

    // For new campaign creation - use company details fetched directly from settings
    if (companyDetail?.use_in_campaigns) {
      return {
        isManualEntrySelected: false,
        isFreeformEntrySelected: false,
        website: companyDetail.company_website || "",
        company_overview: formatCompanyDetails(companyDetail),
        error: "",
        company_overview_error: "",
        freeform_campaign_context: "",
        freeform_target_audience: "",
        freeform_sample_subject: "",
        freeform_sample_body: "",
        leadSource: getInitialLeadSource(),
        listId: "",
      };
    }

    // If use_in_campaigns is false, start with empty values
    return {
      isManualEntrySelected: false,
      isFreeformEntrySelected: false,
      website: "",
      company_overview: "",
      error: "",
      company_overview_error: "",
      freeform_campaign_context: "",
      freeform_target_audience: "",
      freeform_sample_subject: "",
      freeform_sample_body: "",
      leadSource: getInitialLeadSource(),
      listId: "",
    };
  };

  if (formValues) {
    // Prepare freeform data if freeform option is selected
    const freeformData = formValues.isFreeformEntrySelected
      ? {
          campaignContext: formValues.freeform_campaign_context || "",
          targetAudience: formValues.freeform_target_audience || "",
          sampleSubject: formValues.freeform_sample_subject || "",
          sampleBody: formValues.freeform_sample_body || "",
        }
      : undefined;

    return (
      <ExistingLeadsCampaignCreation
        listId={formValues.listId}
        sourceType={formValues.leadSource}
        url={
          formValues.isManualEntrySelected || formValues.isFreeformEntrySelected
            ? null
            : formValues.website
        }
        companyOverview={
          formValues.isManualEntrySelected ? formValues.company_overview : null
        }
        freeformData={freeformData}
        onError={handleCampaignCreationError}
        type={type}
      />
    );
  }

  return (
    <div className="mx-auto max-w-3xl">
      {/* Error Alert */}
      {campaignCreationError && (
        <Collapsible defaultOpen>
          <CollapsibleContent>
            <Alert variant="destructive" className="mb-6">
              <CircleAlert className="h-5 w-5" />
              <div>
                <AlertTitle>Campaign Generation Failed</AlertTitle>
                <AlertDescription>{campaignCreationError}</AlertDescription>

                <CollapsibleTrigger asChild>
                  <Button variant="soft-destructive" className="mt-6">
                    Dismiss
                  </Button>
                </CollapsibleTrigger>
              </div>
            </Alert>
          </CollapsibleContent>
        </Collapsible>
      )}

      {/* Form */}
      <Card variant="animated" className="p-8">
        <Formik
          initialValues={getInitialFormValues()}
          validationSchema={toFormikValidationSchema(formSchema)}
          onSubmit={async (values: FormValues) => {
            setFormValues(values);
          }}
          enableReinitialize>
          {({
            isSubmitting,
            errors,
            touched,
            values,
            setFieldValue,
            setValues,
          }) => (
            <Form>
              {/* Website URL or manual entry section */}
              <div className="mb-8">
                <CardSection heading={urlSectionContent.title}>
                  <div className="space-y-6">
                    <div className="space-y-6">
                      {/* URL Option */}
                      <div className="flex items-start space-x-3">
                        <CustomRadioButton
                          id="url-option"
                          checked={
                            !values.isManualEntrySelected &&
                            !values.isFreeformEntrySelected
                          }
                          onChange={() => {
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: false,
                                isFreeformEntrySelected: false,
                                error: "",
                                company_overview_error: "",
                              },
                              false,
                            );
                          }}
                          disabled={isViewOnly}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor="url-option"
                            className="flex cursor-pointer items-center text-lg font-medium"
                            onClick={() => {
                              if (!isViewOnly) {
                                setValues(
                                  {
                                    ...values,
                                    isManualEntrySelected: false,
                                    isFreeformEntrySelected: false,
                                    error: "",
                                    company_overview_error: "",
                                  },
                                  false,
                                );
                              }
                            }}>
                            {urlSectionContent.toggle.urlEntry}
                          </Label>

                          {!values.isManualEntrySelected &&
                            !values.isFreeformEntrySelected && (
                              <div className="mt-4 space-y-2">
                                <Field name="website">
                                  {({ field }: FieldProps) => (
                                    <div className="space-y-2">
                                      <div className="relative">
                                        <Input
                                          size="lg"
                                          placeholder={
                                            urlSectionContent.url.placeholder
                                          }
                                          disabled={
                                            isSubmitting ||
                                            isLoadingCompanyDetail
                                          }
                                          readOnly={isViewOnly}
                                          {...field}
                                          className="h-[90%] border-zinc-800 bg-zinc-900 py-3.5 pr-10 text-white"
                                        />
                                        <GlobeIcon className="text-muted-foreground absolute right-3 top-1/2 h-5 w-5 -translate-y-1/2" />
                                      </div>
                                    </div>
                                  )}
                                </Field>

                                {errors.error && (
                                  <div className="mt-2 text-sm text-red-400">
                                    <SecureErrorHtml
                                      html={errors.error}
                                      className="[&_a]:text-blue-500 [&_a]:underline hover:[&_a]:opacity-80"
                                      fallback={<span>Error occurred</span>}
                                    />
                                  </div>
                                )}

                                {errors.website && touched.website && (
                                  <Text className="mt-2 text-sm text-red-400">
                                    {errors.website}
                                  </Text>
                                )}

                                <FormDescription className="mt-2">
                                  {urlSectionContent.url.helperText}
                                </FormDescription>
                              </div>
                            )}
                        </div>
                      </div>

                      {/* Manual Entry Option */}
                      <div className="flex items-start space-x-3">
                        <CustomRadioButton
                          id="manual-option"
                          checked={values.isManualEntrySelected}
                          onChange={() => {
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: true,
                                isFreeformEntrySelected: false,
                                error: "",
                                company_overview_error: "",
                              },
                              false,
                            );
                          }}
                          disabled={isViewOnly}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor="manual-option"
                            className="flex cursor-pointer items-center text-lg font-medium"
                            onClick={() => {
                              if (!isViewOnly) {
                                setValues(
                                  {
                                    ...values,
                                    isManualEntrySelected: true,
                                    isFreeformEntrySelected: false,
                                    error: "",
                                    company_overview_error: "",
                                  },
                                  false,
                                );
                              }
                            }}>
                            {urlSectionContent.toggle.manualEntry}
                          </Label>

                          {values.isManualEntrySelected && (
                            <div className="mt-4 space-y-2">
                              <div className="relative w-full space-y-2">
                                <Field name="company_overview">
                                  {({ field }: FieldProps) => (
                                    <Textarea
                                      rows={8}
                                      placeholder={
                                        urlSectionContent.overview.placeholder
                                      }
                                      disabled={
                                        isSubmitting || isLoadingCompanyDetail
                                      }
                                      readOnly={isViewOnly}
                                      {...field}
                                      className="resize-none border-zinc-800 bg-zinc-900 text-white"
                                    />
                                  )}
                                </Field>
                                {(values.company_overview_error ||
                                  errors.company_overview) &&
                                  touched.company_overview && (
                                    <FormErrorMessage className="mb-8">
                                      {values.company_overview_error ||
                                        errors.company_overview}
                                    </FormErrorMessage>
                                  )}
                                <FormDescription>
                                  {urlSectionContent.overview.helperText}
                                </FormDescription>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Freeform Entry Option */}
                      <div className="flex items-start space-x-3">
                        <CustomRadioButton
                          id="freeform-option"
                          checked={values.isFreeformEntrySelected}
                          onChange={() => {
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: false,
                                isFreeformEntrySelected: true,
                                error: "",
                                company_overview_error: "",
                              },
                              false,
                            );
                          }}
                          disabled={isViewOnly}
                        />
                        <div className="flex-1">
                          <Label
                            htmlFor="freeform-option"
                            className="flex cursor-pointer items-center text-lg font-medium"
                            onClick={() => {
                              if (!isViewOnly) {
                                setValues(
                                  {
                                    ...values,
                                    isManualEntrySelected: false,
                                    isFreeformEntrySelected: true,
                                    error: "",
                                    company_overview_error: "",
                                  },
                                  false,
                                );
                              }
                            }}>
                            <MessageSquare className="mr-2 h-5 w-5" />
                            <span>Enter campaign context and sample email</span>
                          </Label>

                          {values.isFreeformEntrySelected && (
                            <div className="mt-4 space-y-4">
                              {/* Campaign Context */}
                              <div className="relative w-full space-y-2">
                                <Label className="text-sm font-medium">
                                  Campaign context: Describe the purpose of
                                  running this campaign
                                </Label>
                                <Field name="freeform_campaign_context">
                                  {({ field }: FieldProps) => (
                                    <Textarea
                                      rows={3}
                                      placeholder="We are reaching out to potential investors for our Series A funding round..."
                                      disabled={
                                        isSubmitting || isLoadingCompanyDetail
                                      }
                                      readOnly={isViewOnly}
                                      {...field}
                                      className="resize-none border-zinc-800 bg-zinc-900 text-white"
                                    />
                                  )}
                                </Field>
                                {errors.freeform_campaign_context &&
                                  touched.freeform_campaign_context && (
                                    <FormErrorMessage className="mb-2">
                                      {errors.freeform_campaign_context}
                                    </FormErrorMessage>
                                  )}
                              </div>

                              {/* Target Audience */}
                              <div className="relative w-full space-y-2">
                                <Label className="text-sm font-medium">
                                  Who are we targeting? (job title or cohort)
                                </Label>
                                <Field name="freeform_target_audience">
                                  {({ field }: FieldProps) => (
                                    <Input
                                      placeholder="VCs, Angel Investors, CTOs who attended our webinar, etc."
                                      disabled={
                                        isSubmitting || isLoadingCompanyDetail
                                      }
                                      readOnly={isViewOnly}
                                      {...field}
                                      className="border-zinc-800 bg-zinc-900 text-white"
                                    />
                                  )}
                                </Field>
                                {errors.freeform_target_audience &&
                                  touched.freeform_target_audience && (
                                    <FormErrorMessage className="mb-2">
                                      {errors.freeform_target_audience}
                                    </FormErrorMessage>
                                  )}
                              </div>

                              {/* Sample Subject and Body */}
                              <div className="space-y-6">
                                {/* Sample Subject */}
                                <div className="relative w-full space-y-2">
                                  <Label className="text-sm font-medium">
                                    Sample email subject
                                  </Label>
                                  <Field name="freeform_sample_subject">
                                    {({ field }: FieldProps) => (
                                      <Input
                                        placeholder="Funding opportunity for [Company Name]"
                                        disabled={
                                          isSubmitting || isLoadingCompanyDetail
                                        }
                                        readOnly={isViewOnly}
                                        {...field}
                                        className="border-zinc-800 bg-zinc-900 text-white"
                                      />
                                    )}
                                  </Field>
                                  {errors.freeform_sample_subject &&
                                    touched.freeform_sample_subject && (
                                      <FormErrorMessage className="mb-2">
                                        {errors.freeform_sample_subject}
                                      </FormErrorMessage>
                                    )}
                                  <SmartVariableDropdown
                                    fieldName="freeform_sample_subject"
                                    currentValue={values.freeform_sample_subject || ""}
                                    setFieldValue={setFieldValue}
                                    variant="basic"
                                    onInsertVariable={(_fieldName, _parameter) => {
                                      // Optional: Add any additional logic when variables are inserted
                                    }}
                                  />
                                </div>

                                {/* Sample Body */}
                                <div className="relative w-full space-y-2">
                                  <Label className="text-sm font-medium">
                                    Sample email body
                                  </Label>
                                  <Field name="freeform_sample_body">
                                    {({ field }: FieldProps) => (
                                      <Textarea
                                        rows={15}
                                        placeholder="Hi [Name], I hope this email finds you well. We are reaching out because..."
                                        disabled={
                                          isSubmitting || isLoadingCompanyDetail
                                        }
                                        readOnly={isViewOnly}
                                        {...field}
                                        className="resize-none border-zinc-800 bg-zinc-900 text-white"
                                      />
                                    )}
                                  </Field>
                                  {errors.freeform_sample_body &&
                                    touched.freeform_sample_body && (
                                      <FormErrorMessage className="mb-2">
                                        {errors.freeform_sample_body}
                                      </FormErrorMessage>
                                    )}
                                  <FormDescription>
                                    Provide a sample email that represents the
                                    tone and content you want for this campaign.
                                    Use variables like [Name], [Company Name],
                                    etc. for personalization.
                                  </FormDescription>
                                  <SmartVariableDropdown
                                    fieldName="freeform_sample_body"
                                    currentValue={values.freeform_sample_body || ""}
                                    setFieldValue={setFieldValue}
                                    variant="basic"
                                    onInsertVariable={(_fieldName, _parameter) => {
                                      // Optional: Add any additional logic when variables are inserted
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardSection>
              </div>

              {/* Lead Source Selection */}
              <div>
                <SectionHeader icon={Users}>
                  Select a Source List that Contains{" "}
                  {channel === "linkedin" ? "LinkedIn Profiles" : "Emails"}
                </SectionHeader>

                <div className="mb-6 grid grid-cols-3 gap-4">
                  <Field name="leadSource">
                    {({ field, form }: FieldProps) =>
                      sourceList.map((source) => (
                        <SourceCard
                          key={source.id}
                          source={source}
                          selectedLeadSource={field.value}
                          setSelectedLeadSource={(value) => {
                            form.setFieldValue(field.name, value);
                            // Clear the listId when the lead source changes
                            form.setFieldValue("listId", "");
                          }}
                        />
                      ))
                    }
                  </Field>
                </div>
              </div>

              {/* Lead list selection */}
              <div
                className={cn(
                  "mt-7 rounded-lg bg-gradient-to-br p-5 shadow-xl backdrop-blur-sm",
                  {
                    "from-zinc-800/80 to-zinc-900/90 ring-1 ring-white/10":
                      values.leadSource === "CSV",
                    "from-blue-900/30 to-blue-800/10 ring-1 ring-blue-500/20":
                      values.leadSource === "Salesforce",
                    "from-orange-900/30 to-orange-800/10 ring-1 ring-orange-500/20":
                      values.leadSource === "Hubspot",
                  },
                )}>
                <div className="mb-2 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <Label className="block text-sm font-medium tracking-wide text-white">
                      {channel === "linkedin"
                        ? "Select the list with LinkedIn profile URLs"
                        : "Select the email list"}
                    </Label>
                    {channel !== "linkedin" && values.leadSource === "CSV" && (
                      <Link
                        href="/leads.csv"
                        className="text-xs text-white/60 underline hover:text-white/80"
                        target="_blank"
                        rel="noopener noreferrer">
                        Download sample CSV
                      </Link>
                    )}
                  </div>
                  {values.leadSource === "CSV" && (
                    <UploadCSVButton
                      csvType="contact"
                      variant="link"
                      className="inline-flex h-auto items-center p-0 text-xs text-white/80 underline hover:text-white"
                      onListCreation={async (listId) => {
                        await setFieldValue("listId", listId);
                      }}>
                      <PlusCircle className="h-3 w-3" />
                      Click here to upload CSV
                    </UploadCSVButton>
                  )}
                  {values.leadSource === "Salesforce" && (
                    <Link
                      href="/settings/salesforce"
                      className="inline-flex items-center text-xs text-white/80 underline hover:text-white">
                      <PlusCircle className="mr-1 h-3 w-3" />
                      Click here to connect Salesforce
                    </Link>
                  )}
                  {values.leadSource === "Hubspot" && (
                    <Link
                      href="/settings/hubspot"
                      className="inline-flex items-center text-xs text-white/80 underline hover:text-white">
                      <PlusCircle className="mr-1 h-3 w-3" />
                      Click here to connect Hubspot
                    </Link>
                  )}
                </div>
                <Field name="listId">
                  {({ field, form }: FieldProps) =>
                    !leadListOptions[values.leadSource]?.length &&
                    values.leadSource === "CSV" ? (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-700 bg-white/[0.03] p-6 text-center">
                        <Users className="text-primary/80 h-10 w-10 opacity-70" />
                        <div>
                          <p className="text-foreground/90 font-medium">
                            No contact lists available
                          </p>
                          <p className="text-muted-foreground text-sm">
                            Upload a list of contacts to target for your
                            campaign
                          </p>
                        </div>

                        <UploadCSVButton
                          csvType="contact"
                          type="button"
                          className="mt-2 px-4"
                          size="sm"
                          onListCreation={async (listId) => {
                            await setFieldValue("listId", listId);
                          }}>
                          <PlusCircle className="h-4 w-4" />
                          Upload Contact List
                        </UploadCSVButton>
                      </div>
                    ) : (
                      <div>
                        <Select
                          name={field.name}
                          onValueChange={(value) => {
                            if (value) {
                              form.setFieldValue(field.name, value);
                            }
                          }}
                          value={field.value}>
                          <SelectTrigger className="bg-background text-white">
                            <SelectValue placeholder="Select a lead list" />
                          </SelectTrigger>
                          <SelectContent>
                            {leadListOptions[values.leadSource]?.length ? (
                              leadListOptions[values.leadSource]?.map(
                                (list) => (
                                  <SelectItem key={list.id} value={list.id}>
                                    {list.name} ({list.count})
                                  </SelectItem>
                                ),
                              )
                            ) : (
                              <p className="text-muted-foreground py-1 text-center text-sm">
                                No lists found
                              </p>
                            )}
                          </SelectContent>
                        </Select>
                        <ErrorMessage
                          name="listId"
                          component="div"
                          className="text-destructive mt-2 text-sm"
                        />
                      </div>
                    )
                  }
                </Field>
                <FormDescription className="mt-2.5 flex items-center">
                  <Database className="mr-1.5 h-3.5 w-3.5 text-zinc-500" />
                  {listSelectionDescription[values.leadSource]}
                </FormDescription>
              </div>

              {/* Generate Campaign Button */}
              <div className="mt-10 flex flex-col items-center">
                <Button
                  type="submit"
                  variant="prominent"
                  className="mb-6 rounded-xl pt-4">
                  <Sparkles className="mr-3 h-5 w-5" />
                  Generate campaign
                </Button>

                <CampaignFeatures
                  className="border-t"
                  features={["Lead-specific content", "Better response rates"]}
                />
              </div>
            </Form>
          )}
        </Formik>
      </Card>

      <PrivacyPolicyText />
    </div>
  );
};

const SectionHeader = ({
  children,
  icon: Icon,
}: HTMLAttributes<HTMLHeadingElement> & { icon?: LucideIcon }) => {
  return (
    <h2 className="mb-4 flex items-center border-b border-zinc-800 pb-3 text-lg font-medium">
      <div className="mr-3 rounded-full bg-white/5 p-1.5 shadow-inner ring-1 ring-white/10 backdrop-blur-sm">
        {Icon && <Icon className="h-4 w-4 text-white" />}
      </div>
      <span>{children}</span>
    </h2>
  );
};

const SourceCard = ({
  source,
  selectedLeadSource,
  setSelectedLeadSource,
  ...props
}: ComponentProps<"div"> & {
  source: (typeof sourceList)[number];
  selectedLeadSource: LeadSource;
  setSelectedLeadSource: (source: LeadSource) => void;
}) => {
  return (
    <div
      className={cn(
        "cursor-pointer rounded-lg p-4",
        "bg-zinc-800/40 ring-1 ring-white/5 hover:bg-zinc-800/60",
        {
          "ring-2": selectedLeadSource === source.id,
          "bg-gradient-to-br from-blue-900/80 to-blue-800/40 ring-blue-400/30":
            selectedLeadSource === source.id && source.id === "Salesforce",
          "bg-gradient-to-br from-orange-900/80 to-orange-800/40 ring-orange-400/30":
            selectedLeadSource === source.id && source.id === "Hubspot",
          "bg-gradient-to-br from-zinc-800/80 to-zinc-900/90 ring-white/20":
            selectedLeadSource === source.id && source.id === "CSV",
        },
      )}
      onClick={() => setSelectedLeadSource(source.id as LeadSource)}
      {...props}>
      <div className="flex flex-col items-center justify-center text-center">
        <div
          className={cn(
            "mb-3 flex h-12 w-12 items-center justify-center rounded-full",
            {
              "bg-blue-500/20 text-blue-300":
                selectedLeadSource === source.id && source.id === "Salesforce",
              "bg-orange-500/20 text-orange-300":
                selectedLeadSource === source.id && source.id === "Hubspot",
              "bg-zinc-700/80 text-white":
                selectedLeadSource === source.id && source.id === "CSV",
              "bg-zinc-700/30 text-zinc-400": selectedLeadSource !== source.id,
            },
          )}>
          <source.icon className={`h-7 w-7`} />
        </div>
        <span
          className={`text-sm font-medium ${
            selectedLeadSource === source.id ? "text-white" : "text-zinc-300"
          } `}>
          {source.name}
        </span>
        <span className="mt-1 text-xs text-zinc-500">{source.description}</span>
      </div>
    </div>
  );
};

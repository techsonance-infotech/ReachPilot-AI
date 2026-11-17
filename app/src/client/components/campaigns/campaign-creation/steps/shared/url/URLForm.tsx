"use client";

import { Field, FieldProps, Form, Formik, FormikConfig } from "formik";
import {
  Globe,
  GlobeIcon,
  LucideIcon,
  PencilLine,
  Sparkles,
  MessageSquare,
  Linkedin,
  Crown,
  PlusCircle,
  Users,
  Building,
  Database,
  Loader2,
} from "lucide-react";
import { SmartVariableDropdown } from "./SmartVariableDropdown";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { FormDescription } from "../../../../../ui/form";
import { Input } from "../../../../../ui/input";
import { Button } from "../../../../../ui/button";
import { Textarea } from "../../../../../ui/textarea";
import { Label } from "../../../../../ui/label";
import { CardSection } from "../../../../../ui/card";
import { ReactNode } from "react";
import { urlRegex } from "@/common/utils/assert";
import { UploadCSVButton } from "../../../shared/UploadDomainsCSVButton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";

import { useQuery } from "@tanstack/react-query";
import { listApi } from "@/client/api/query-keys/list";
import { salesforceApi } from "@/client/api/query-keys/salesforce";
import { hubspotApi } from "@/client/api/query-keys/hubspot";
import React, { useEffect } from "react";
import { FormErrorMessage } from "@/client/components/ui/form-error-message";

/**
 * New version of the URL form component.
 * This component will eventually replace the old version located at `@/client/components/campaigns/forms/UrlForm.tsx`
 * Currently in transition - some parts of the application still use the old component.
 */

// LinkedIn URL validation regex patterns - Updated to handle all LinkedIn search types
const LINKEDIN_SEARCH_URL_REGEX =
  /^https:\/\/(www\.)?linkedin\.com\/search\/results\/(people)\/?(\?.*)?$/;
const SALES_NAVIGATOR_SEARCH_URL_REGEX =
  /^https:\/\/(www\.)?linkedin\.com\/sales\/search\/(people|company)\/?(\?.*)?$/;
const LINKEDIN_POST_URL_REGEX =
  /^https:\/\/(www\.)?linkedin\.com\/posts\/[^\/\?]+(\/)?(\?.*)?$/;
const LINKEDIN_SHORT_URL_REGEX = /^https:\/\/lnkd\.in\/[a-zA-Z0-9\/]+$/;

const formValues = z
  .object({
    url: z.string().optional(),
    isManualEntrySelected: z.boolean(),
    isFreeformEntrySelected: z.boolean(),
    company_overview: z.string().optional(),
    company_overview_error: z.any().optional(),
    error: z.string().optional(),
    // LinkedIn URL fields
    linkedin_search_url: z.string().optional(),
    linkedin_sales_navigator_url: z.string().optional(),
    linkedin_post_url: z.string().optional(),
    // Freeform campaign fields
    freeform_campaign_context: z.string().optional(),
    freeform_target_audience: z.string().optional(),
    freeform_sample_subject: z.string().optional(),
    freeform_sample_body: z.string().optional(),
    listId: z.string().optional(),
    leadSource: z.string().optional(),
  })
  .superRefine((data, ctx) => {
    const isManual = data.isManualEntrySelected;
    const isFreeform = data.isFreeformEntrySelected;
    const url = data.url?.trim() || "";
    const overview = data.company_overview?.trim() || "";
    const linkedinSearchUrl = data.linkedin_search_url?.trim() || "";
    const linkedinSalesNavigatorUrl =
      data.linkedin_sales_navigator_url?.trim() || "";
    const linkedinPostUrl = data.linkedin_post_url?.trim() || "";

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
      if (!url) {
        ctx.addIssue({
          path: ["url"],
          code: z.ZodIssueCode.custom,
          message:
            "URL is required if manual entry or freeform is not selected",
        });
      } else if (!urlRegex.test(url)) {
        ctx.addIssue({
          path: ["url"],
          code: z.ZodIssueCode.custom,
          message:
            "Please enter a valid website URL or domain name (e.g., https://example.com or www.example.com)",
        });
      }
    }

    // Manual entry validation
    if (isManual && !isFreeform && !overview) {
      ctx.addIssue({
        path: ["company_overview"],
        code: z.ZodIssueCode.custom,
        message: "Company overview is required when manual entry is selected",
      });
    }

    // Freeform entry validation
    if (isFreeform && !isManual) {
      if (!data.freeform_campaign_context?.trim()) {
        ctx.addIssue({
          path: ["freeform_campaign_context"],
          code: z.ZodIssueCode.custom,
          message: "Campaign context is required for freeform campaigns",
        });
      }
      if (!data.freeform_target_audience?.trim()) {
        ctx.addIssue({
          path: ["freeform_target_audience"],
          code: z.ZodIssueCode.custom,
          message: "Target audience is required for freeform campaigns",
        });
      }
      if (!data.freeform_sample_subject?.trim()) {
        ctx.addIssue({
          path: ["freeform_sample_subject"],
          code: z.ZodIssueCode.custom,
          message: "Sample subject is required for freeform campaigns",
        });
      }
      if (!data.freeform_sample_body?.trim()) {
        ctx.addIssue({
          path: ["freeform_sample_body"],
          code: z.ZodIssueCode.custom,
          message: "Sample body is required for freeform campaigns",
        });
      }
    }

    // LinkedIn URL validation
    if (
      linkedinSearchUrl &&
      !LINKEDIN_SEARCH_URL_REGEX.test(linkedinSearchUrl)
    ) {
      ctx.addIssue({
        path: ["linkedin_search_url"],
        code: z.ZodIssueCode.custom,
        message:
          "Please enter a valid LinkedIn search URL (e.g., https://www.linkedin.com/search/results/people/?keywords=...)",
      });
    }

    if (
      linkedinSalesNavigatorUrl &&
      !SALES_NAVIGATOR_SEARCH_URL_REGEX.test(linkedinSalesNavigatorUrl)
    ) {
      ctx.addIssue({
        path: ["linkedin_sales_navigator_url"],
        code: z.ZodIssueCode.custom,
        message:
          "Please enter a valid LinkedIn Sales Navigator search URL (e.g., https://www.linkedin.com/sales/search/people?...)",
      });
    }

    // LinkedIn Post URL validation
    if (
      linkedinPostUrl &&
      !LINKEDIN_POST_URL_REGEX.test(linkedinPostUrl) &&
      !LINKEDIN_SHORT_URL_REGEX.test(linkedinPostUrl)
    ) {
      ctx.addIssue({
        path: ["linkedin_post_url"],
        code: z.ZodIssueCode.custom,
        message:
          "Please enter a valid LinkedIn post URL (e.g., https://www.linkedin.com/posts/username_post-id... or https://lnkd.in/...)",
      });
    }

    const hasLinkedInUrl =
      linkedinSearchUrl || linkedinSalesNavigatorUrl || linkedinPostUrl;
    // Require listId if leadSource is set (CSV, Salesforce, Hubspot)
    if (
      !hasLinkedInUrl &&
      data.leadSource &&
      (!data.listId || !data.listId.trim())
    ) {
      ctx.addIssue({
        path: ["listId"],
        code: z.ZodIssueCode.custom,
        message: "You must select or upload a list to generate a campaign.",
      });
    }
    // Make LinkedIn URLs required for LinkedIn campaigns
    // This validation will be checked in the parent component based on campaignType
  });

export type UrlFormValues = z.infer<typeof formValues>;

export type UrlFormContent = {
  title: string;
  icon?: LucideIcon;
  url: {
    label?: string;
    placeholder?: string;
    helperText?: string;
  };
  overview: {
    label?: string;
    placeholder?: string;
    helperText?: string;
  };
  toggle: {
    manualEntry: ReactNode;
    urlEntry: ReactNode;
  };
  submit: string;
};

const defaultContent: UrlFormContent = {
  title: "Company or Product Information",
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
  submit: "Generate campaign",
};

export type URLFormProps = FormikConfig<UrlFormValues> & {
  isLoading?: boolean;
  isViewOnly?: boolean;
  campaignType?: string;
  content?: Partial<UrlFormContent>;
  onFormValuesChange?: (values: UrlFormValues) => void;
};

const mergeContent = (content: Partial<UrlFormContent>) => ({
  ...defaultContent,
  ...content,
  url: { ...defaultContent.url, ...content.url },
  overview: { ...defaultContent.overview, ...content.overview },
  toggle: { ...defaultContent.toggle, ...content.toggle },
});

// Function to get LinkedIn campaign configuration and state
const getLinkedInConfiguration = (campaignType?: string) => {
  const linkedInConfig = {
    "LinkedIn Basic Search": {
      title: "LinkedIn Search URL",
      placeholder:
        "https://www.linkedin.com/search/results/people/?keywords=...",
      icon: <Linkedin className="h-4 w-4" />,
      headerIcon: <Linkedin className="h-4 w-4 text-green-500" />,
      fieldName: "linkedin_search_url",
      instructionsTitle: "How to get your LinkedIn search URL:",
      instructions: [
        "Go to LinkedIn and perform your desired search",
        "Use filters to narrow down your target audience",
        "Copy the URL from your browser's address bar",
        "Paste it in the field above",
      ],
      // note: "Note: To ensure reliable search results, we currently support filters for Connections and Location only. Other filters will not be applied due to LinkedIn's platform limitations.",
      note: "",
    },
    "LinkedIn Sales Navigator": {
      title: "LinkedIn Sales Navigator URL",
      placeholder: "https://www.linkedin.com/sales/search/people?...",
      icon: <Crown className="h-4 w-4 text-yellow-500" />,
      headerIcon: (
        <div className="flex items-center gap-1">
          <Linkedin className="h-4 w-4 text-green-600" />
        </div>
      ),
      fieldName: "linkedin_sales_navigator_url",
      instructionsTitle: "How to get your LinkedIn Sales Navigator search URL:",
      instructions: [
        "Log into LinkedIn Sales Navigator",
        "Use advanced filters to target your ideal prospects",
        "Apply company size, industry, geography, and other filters",
        "Copy the URL from your browser's address bar",
        "Paste it in the field above",
      ],
      note: "",
    },
    "LinkedIn Post Engagement": {
      title: "LinkedIn Post URL",
      placeholder: "https://www.linkedin.com/posts/username_post-id...",
      icon: <MessageSquare className="h-4 w-4" />,
      headerIcon: <MessageSquare className="h-4 w-4 text-green-500" />,
      fieldName: "linkedin_post_url",
      instructionsTitle: "How to get your LinkedIn post URL:",
      instructions: [
        "Navigate to the LinkedIn post you want to target",
        "Click on the post to open it",
        "Copy the URL from your browser's address bar",
        "Paste it in the field above",
        "The system will extract leads from reactions and comments",
      ],
      note: "",
    },
  } as const;

  const isLinkedInCampaign =
    campaignType === "LinkedIn Basic Search" ||
    campaignType === "LinkedIn Sales Navigator" ||
    campaignType === "LinkedIn Post Engagement";
  const linkedInConfiguration = isLinkedInCampaign
    ? linkedInConfig[campaignType as keyof typeof linkedInConfig]
    : linkedInConfig["LinkedIn Basic Search"];
  const isSalesNavigator = campaignType === "LinkedIn Sales Navigator";

  const isCSVUploadCampaign = campaignType === "LinkedIn CSV Upload";
  const isPostEngagementCampaign = campaignType === "LinkedIn Post Engagement";

  return {
    isLinkedInCampaign,
    linkedInConfiguration,
    isSalesNavigator,
    isCSVUploadCampaign,
    isPostEngagementCampaign,
  };
};

// Custom radio button component with prominent green indicator
export const CustomRadioButton = ({
  id,
  checked,
  onChange,
  disabled,
}: {
  id: string;
  checked: boolean;
  onChange: () => void;
  disabled?: boolean;
}) => {
  return (
    <div
      className="relative flex h-7 w-7 cursor-pointer items-center justify-center rounded-full border-2 border-[#00a65a]"
      onClick={disabled ? undefined : onChange}>
      {checked && <div className="h-4 w-4 rounded-full bg-[#00a65a]"></div>}
      <input
        type="radio"
        id={id}
        checked={checked}
        onChange={onChange}
        disabled={disabled}
        className="sr-only"
      />
    </div>
  );
};

export function URLForm({
  isLoading,
  isViewOnly,
  content = {},
  campaignType,
  onFormValuesChange,
  ...props
}: URLFormProps) {
  const formContent = mergeContent(content);
  const [_expandedSection, _setExpandedSection] =
    React.useState<string>("cta-media");
  const prevValuesRef = React.useRef<UrlFormValues | null>(null);

  // Get LinkedIn configuration and state
  const {
    isLinkedInCampaign,
    isCSVUploadCampaign,
    linkedInConfiguration,
    isPostEngagementCampaign,
  } = getLinkedInConfiguration(campaignType);

  // ABM campaign detection
  const isABMCampaign = campaignType === "ABM";

  // Fetch lists for each source
  const { data: contactLists } = useQuery(listApi.all("", "LINKEDIN"));
  const { data: hubspotContactLists } = useQuery(hubspotApi.contactLists);
  const { data: salesforceCampaigns } = useQuery(salesforceApi.campaigns);
  // Fetch domain lists for ABM campaigns
  const { data: domainLists, isLoading: isLoadingDomainLists } = useQuery({
    ...listApi.all("", "DOMAIN"),
    enabled: isABMCampaign,
  });

  // Memoize the lists for the select
  const allLists = React.useMemo(
    () => ({
      CSV: contactLists || [],
      Salesforce: salesforceCampaigns || [],
      Hubspot: hubspotContactLists || [],
    }),
    [contactLists, salesforceCampaigns, hubspotContactLists],
  );

  // Helper function to check if campaign type is LinkedIn
  const isLinkedInCampaignType = (type: string) => {
    return (
      type === "LinkedIn" ||
      type === "LinkedIn Basic Search" ||
      type === "LinkedIn Sales Navigator" ||
      type === "LinkedIn CSV Upload" ||
      type === "LinkedIn Post Engagement"
    );
  };

  // Create dynamic validation schema based on campaign type
  const dynamicValidationSchema = React.useMemo(() => {
    const isLinkedIn = isLinkedInCampaignType(campaignType || "");
    const isABM = campaignType === "ABM";

    return toFormikValidationSchema(
      z
        .object({
          url: z.string().optional(),
          isManualEntrySelected: z.boolean(),
          isFreeformEntrySelected: z.boolean(),
          company_overview: z.string().optional(),
          company_overview_error: z.any().optional(),
          error: z.string().optional(),
          // LinkedIn URL fields
          linkedin_search_url: z.string().optional(),
          linkedin_sales_navigator_url: z.string().optional(),
          linkedin_post_url: z.string().optional(),
          // Freeform campaign fields
          freeform_campaign_context: z.string().optional(),
          freeform_target_audience: z.string().optional(),
          freeform_sample_subject: z.string().optional(),
          freeform_sample_body: z.string().optional(),
          listId: z.string().optional(),
          leadSource: z.string().optional(),
        })
        .superRefine((data, ctx) => {
          const isManual = data.isManualEntrySelected;
          const isFreeform = data.isFreeformEntrySelected;
          const url = data.url?.trim() || "";
          const overview = data.company_overview?.trim() || "";
          const linkedinSearchUrl = data.linkedin_search_url?.trim() || "";
          const linkedinSalesNavigatorUrl =
            data.linkedin_sales_navigator_url?.trim() || "";
          const linkedinPostUrl = data.linkedin_post_url?.trim() || "";

          // Only one option can be selected at a time
          if (isManual && isFreeform) {
            ctx.addIssue({
              path: ["isManualEntrySelected"],
              code: z.ZodIssueCode.custom,
              message: "Only one option can be selected at a time",
            });
          }

          // URL validation for URL option
          if (!isManual && !isFreeform && !url) {
            ctx.addIssue({
              path: ["url"],
              code: z.ZodIssueCode.custom,
              message: "Please enter a URL or select manual entry",
            });
          }

          // Company overview validation for manual entry
          if (isManual && !overview) {
            ctx.addIssue({
              path: ["company_overview"],
              code: z.ZodIssueCode.custom,
              message: "Company overview is required for manual entry",
            });
          }

          // Freeform campaign validation
          if (isFreeform) {
            if (!data.freeform_campaign_context?.trim()) {
              ctx.addIssue({
                path: ["freeform_campaign_context"],
                code: z.ZodIssueCode.custom,
                message: "Campaign context is required for freeform campaigns",
              });
            }
            if (!data.freeform_target_audience?.trim()) {
              ctx.addIssue({
                path: ["freeform_target_audience"],
                code: z.ZodIssueCode.custom,
                message: "Target audience is required for freeform campaigns",
              });
            }
            if (!data.freeform_sample_subject?.trim()) {
              ctx.addIssue({
                path: ["freeform_sample_subject"],
                code: z.ZodIssueCode.custom,
                message: isLinkedIn
                  ? "Sample message subject is required for freeform campaigns"
                  : "Sample email subject is required for freeform campaigns",
              });
            }
            if (!data.freeform_sample_body?.trim()) {
              ctx.addIssue({
                path: ["freeform_sample_body"],
                code: z.ZodIssueCode.custom,
                message: isLinkedIn
                  ? "Sample message body is required for freeform campaigns"
                  : "Sample email body is required for freeform campaigns",
              });
            }
          }

          // LinkedIn URL validation
          if (
            linkedinSearchUrl &&
            !LINKEDIN_SEARCH_URL_REGEX.test(linkedinSearchUrl)
          ) {
            ctx.addIssue({
              path: ["linkedin_search_url"],
              code: z.ZodIssueCode.custom,
              message:
                "Please enter a valid LinkedIn search URL (e.g., https://www.linkedin.com/search/results/people/?keywords=...)",
            });
          }

          if (
            linkedinSalesNavigatorUrl &&
            !SALES_NAVIGATOR_SEARCH_URL_REGEX.test(linkedinSalesNavigatorUrl)
          ) {
            ctx.addIssue({
              path: ["linkedin_sales_navigator_url"],
              code: z.ZodIssueCode.custom,
              message:
                "Please enter a valid LinkedIn Sales Navigator search URL (e.g., https://www.linkedin.com/sales/search/people?...)",
            });
          }

          // LinkedIn Post URL validation
          if (
            linkedinPostUrl &&
            !LINKEDIN_POST_URL_REGEX.test(linkedinPostUrl) &&
            !LINKEDIN_SHORT_URL_REGEX.test(linkedinPostUrl)
          ) {
            ctx.addIssue({
              path: ["linkedin_post_url"],
              code: z.ZodIssueCode.custom,
              message:
                "Please enter a valid LinkedIn post URL (e.g., https://www.linkedin.com/posts/username_post-id... or https://lnkd.in/...)",
            });
          }

          const hasLinkedInUrl =
            linkedinSearchUrl || linkedinSalesNavigatorUrl || linkedinPostUrl;
          // Require listId if leadSource is set (CSV, Salesforce, Hubspot) or for ABM campaigns
          if (
            (!hasLinkedInUrl &&
              data.leadSource &&
              (!data.listId || !data.listId.trim())) ||
            (isABM && (!data.listId || !data.listId.trim()))
          ) {
            ctx.addIssue({
              path: ["listId"],
              code: z.ZodIssueCode.custom,
              message:
                "You must select or upload a list to generate a campaign.",
            });
          }
          // Make LinkedIn URLs required for LinkedIn campaigns
          // This validation will be checked in the parent component based on campaignType
        }),
    );
  }, [campaignType]);

  // Handle onFormValuesChange callback in useEffect to avoid state updates during render
  useEffect(() => {
    if (onFormValuesChange && prevValuesRef.current !== null) {
      onFormValuesChange(prevValuesRef.current);
    }
  }, [onFormValuesChange]);

  return (
    <Formik
      validationSchema={dynamicValidationSchema}
      enableReinitialize
      {...props}>
      {({
        isSubmitting,
        errors,
        touched,
        values,
        setValues,
        setFieldValue,
      }) => {
        // Update prevValuesRef when values change
        if (prevValuesRef.current !== values) {
          prevValuesRef.current = values;
        }

        return (
          <Form>
            <CardSection
              icon={formContent.icon}
              heading={
                isLinkedInCampaign || isCSVUploadCampaign ? (
                  <>
                    <div className="flex items-center gap-4">
                      <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-600/30 text-lg font-bold text-emerald-400 shadow-lg shadow-emerald-500/10">
                        1
                      </div>
                      <div className="flex-1">
                        <h2 className="mb-1 text-white">
                          {formContent.title}
                          <span className="ml-2 text-red-400">*</span>
                        </h2>
                      </div>
                    </div>
                  </>
                ) : (
                  formContent.title
                )
              }>
              <div className="space-y-8">
                {/* Company Information Section */}
                <div
                  className={`space-y-6 ${isCSVUploadCampaign || isLinkedInCampaign ? "rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 p-6 backdrop-blur-sm" : ""}`}>
                  {/* URL Option */}
                  <div className="flex items-start space-x-3">
                    <CustomRadioButton
                      id="url-option"
                      checked={
                        !values?.isManualEntrySelected &&
                        !values?.isFreeformEntrySelected
                      }
                      onChange={() => {
                        // Use setValues to avoid triggering validation/resubmission
                        setValues(
                          {
                            ...values,
                            isManualEntrySelected: false,
                            isFreeformEntrySelected: false,
                            error: "", // Clear previous errors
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
                            // Use setValues to avoid triggering validation/resubmission
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: false,
                                isFreeformEntrySelected: false,
                                error: "", // Clear previous errors
                                company_overview_error: "",
                              },
                              false,
                            );
                          }
                        }}>
                        {formContent.toggle.urlEntry}
                      </Label>

                      {!values?.isManualEntrySelected &&
                        !values?.isFreeformEntrySelected && (
                          <div className="mt-4 space-y-2">
                            <div className="relative w-full space-y-2">
                              <Field name="url">
                                {({ field }: FieldProps) => (
                                  <div className="space-y-2">
                                    <div className="relative">
                                      <Input
                                        size="lg"
                                        placeholder={
                                          formContent.url.placeholder
                                        }
                                        disabled={
                                          !isViewOnly &&
                                          (isSubmitting || isLoading)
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

                              {errors.url && touched.url && (
                                <FormErrorMessage className="mb-8">
                                  {errors.url}
                                </FormErrorMessage>
                              )}

                              <FormDescription className="mt-2">
                                {formContent.url.helperText}
                              </FormDescription>
                            </div>
                          </div>
                        )}
                    </div>
                  </div>

                  {/* Manual Entry Option */}
                  <div className="flex items-start space-x-3">
                    <CustomRadioButton
                      id="manual-option"
                      checked={values?.isManualEntrySelected}
                      onChange={() => {
                        // Use setValues to avoid triggering validation/resubmission
                        setValues(
                          {
                            ...values,
                            isManualEntrySelected: true,
                            isFreeformEntrySelected: false,
                            error: "", // Clear previous errors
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
                            // Use setValues to avoid triggering validation/resubmission
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: true,
                                isFreeformEntrySelected: false,
                                error: "", // Clear previous errors
                                company_overview_error: "",
                              },
                              false,
                            );
                          }
                        }}>
                        {formContent.toggle.manualEntry}
                      </Label>

                      {values?.isManualEntrySelected && (
                        <div className="mt-4 space-y-2">
                          <div className="relative w-full space-y-2">
                            <Field name="company_overview">
                              {({ field }: FieldProps) => (
                                <Textarea
                                  rows={8}
                                  placeholder={formContent.overview.placeholder}
                                  disabled={isSubmitting || isLoading}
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
                              {formContent.overview.helperText}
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
                      checked={values?.isFreeformEntrySelected}
                      onChange={() => {
                        // Use setValues to avoid triggering validation/resubmission
                        setValues(
                          {
                            ...values,
                            isManualEntrySelected: false,
                            isFreeformEntrySelected: true,
                            error: "", // Clear previous errors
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
                            // Use setValues to avoid triggering validation/resubmission
                            setValues(
                              {
                                ...values,
                                isManualEntrySelected: false,
                                isFreeformEntrySelected: true,
                                error: "", // Clear previous errors
                                company_overview_error: "",
                              },
                              false,
                            );
                          }
                        }}>
                        <MessageSquare className="mr-2 h-5 w-5" />
                        <span>Enter campaign context and sample email</span>
                      </Label>

                      {values?.isFreeformEntrySelected && (
                        <div className="mt-4 space-y-4">
                          {/* Campaign Context */}
                          <div className="relative w-full space-y-2">
                            <Label className="text-sm font-medium">
                              Campaign context: Describe the purpose of running
                              this campaign
                            </Label>
                            <Field name="freeform_campaign_context">
                              {({ field }: FieldProps) => (
                                <Textarea
                                  rows={3}
                                  placeholder="We are reaching out to potential investors for our Series A funding round..."
                                  disabled={isSubmitting || isLoading}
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
                                  disabled={isSubmitting || isLoading}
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

                          {/* Sample Subject and Body with Smart Variable Dropdowns */}
                          <div className="space-y-6">
                            {/* Sample Subject */}
                            <div className="relative w-full space-y-2">
                              <Label className="text-sm font-medium">
                                {isLinkedInCampaignType(campaignType || "")
                                  ? "Sample message subject"
                                  : "Sample email subject"}
                              </Label>
                              <Field name="freeform_sample_subject">
                                {({ field }: FieldProps) => (
                                  <Input
                                    placeholder={
                                      isLinkedInCampaign
                                        ? "Funding opportunity for [Company Name]"
                                        : "Funding opportunity for [Company Name]"
                                    }
                                    disabled={isSubmitting || isLoading}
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
                                currentValue={
                                  values.freeform_sample_subject || ""
                                }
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
                                {isLinkedInCampaignType(campaignType || "")
                                  ? "Sample message body"
                                  : "Sample email body"}
                              </Label>
                              <Field name="freeform_sample_body">
                                {({ field }: FieldProps) => (
                                  <Textarea
                                    rows={15}
                                    placeholder={
                                      isLinkedInCampaignType(campaignType || "")
                                        ? "Hi [Name], I hope this message finds you well. We are reaching out because..."
                                        : "Hi [Name], I hope this email finds you well. We are reaching out because..."
                                    }
                                    disabled={isSubmitting || isLoading}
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
                                Provide a sample{" "}
                                {isLinkedInCampaignType(campaignType || "")
                                  ? "message"
                                  : "email"}{" "}
                                that shows the tone and approach you'd like to
                                use for this campaign.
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

                {/* Step 2: LinkedIn Campaign Configuration - Only for LinkedIn campaigns */}
                {(isLinkedInCampaign || isCSVUploadCampaign) && (
                  <>
                    <div className="relative">
                      {/* Step 2 Header with improved design */}
                      <div className="">
                        <div className="mb-6 flex items-center gap-4 border-b border-zinc-700 py-3">
                          <div className="flex h-8 w-8 items-center justify-center rounded-full border border-emerald-500/30 bg-gradient-to-br from-emerald-500/20 to-emerald-600/30 text-lg font-bold text-emerald-400 shadow-lg shadow-emerald-500/10">
                            2
                          </div>
                          <div className="flex-1">
                            <h2 className="text-lg text-white">
                              {isCSVUploadCampaign
                                ? "Contact List Selection"
                                : "LinkedIn Search Configuration"}
                              <span className="ml-2 text-red-400">*</span>
                            </h2>
                          </div>
                        </div>

                        {isCSVUploadCampaign && (
                          <div className="rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 p-6 backdrop-blur-sm">
                            {/* Upload/connect button */}
                            <div className="mb-4 flex items-center justify-between">
                              <div className="flex items-center gap-3">
                                <div className="rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-2">
                                  <Users className="h-4 w-4 text-emerald-400" />
                                </div>
                                <span className="text-base font-medium text-zinc-200">
                                  Select the list with LinkedIn profile URLs
                                </span>
                              </div>

                              <Field name="leadSource">
                                {({ field }: FieldProps) => {
                                  if (field.value === "CSV") {
                                    return (
                                      <UploadCSVButton
                                        csvType="linkedIn"
                                        variant="link"
                                        type="button"
                                        className="inline-flex h-auto items-center p-0 text-sm text-emerald-400 underline transition-colors hover:text-emerald-300"
                                        size="sm"
                                        onListCreation={async (
                                          listId: string,
                                        ) => {
                                          if (typeof setValues === "function") {
                                            setValues(
                                              (prev: UrlFormValues) => ({
                                                ...prev,
                                                listId,
                                              }),
                                              false,
                                            );
                                          }
                                        }}>
                                        <PlusCircle className="mr-1 h-4 w-4" />
                                        Click here to upload CSV
                                      </UploadCSVButton>
                                    );
                                  } else if (field.value === "Salesforce") {
                                    return (
                                      <a
                                        href="/settings/salesforce"
                                        className="inline-flex items-center text-sm text-emerald-400 underline transition-colors hover:text-emerald-300">
                                        <PlusCircle className="mr-1 h-3 w-3" />
                                        Click here to connect Salesforce
                                      </a>
                                    );
                                  } else if (field.value === "Hubspot") {
                                    return (
                                      <a
                                        href="/settings/hubspot"
                                        className="inline-flex items-center text-sm text-emerald-400 underline transition-colors hover:text-emerald-300">
                                        <PlusCircle className="mr-1 h-3 w-3" />
                                        Click here to connect Hubspot
                                      </a>
                                    );
                                  }
                                  return null;
                                }}
                              </Field>
                            </div>

                            {/* List selection or empty state */}
                            <Field name="listId">
                              {({ field, form }: FieldProps) => {
                                const selectedSource = (
                                  ["CSV", "Salesforce", "Hubspot"].includes(
                                    form.values.leadSource,
                                  )
                                    ? form.values.leadSource
                                    : "CSV"
                                ) as "CSV" | "Salesforce" | "Hubspot";
                                const contactLists =
                                  allLists[selectedSource] || [];
                                const hasLists = contactLists.length > 0;
                                return hasLists ? (
                                  <Select
                                    name={field.name}
                                    onValueChange={(value) => {
                                      if (value) {
                                        form.setFieldValue(field.name, value);
                                      }
                                    }}
                                    value={field.value}>
                                    <SelectTrigger
                                      className={`border border-zinc-600 bg-zinc-800/80 text-white transition-all duration-200 hover:border-emerald-400/50 hover:bg-zinc-800 ${selectedSource === "Hubspot" ? "bg-gradient-to-br from-orange-900/80 to-orange-800/40 ring-orange-400/30" : selectedSource === "Salesforce" ? "bg-gradient-to-br from-blue-900/80 to-blue-800/40 ring-blue-400/30" : "bg-gradient-to-br from-zinc-800/80 to-zinc-900/90 ring-white/20"}`}>
                                      <SelectValue placeholder="Select a lead list" />
                                    </SelectTrigger>
                                    <SelectContent>
                                      {contactLists.map((list) => (
                                        <SelectItem
                                          key={list.id}
                                          value={list.id}>
                                          {list.name} ({list.count})
                                        </SelectItem>
                                      ))}
                                    </SelectContent>
                                  </Select>
                                ) : (
                                  <div
                                    className={`flex flex-col items-center justify-center gap-4 rounded-lg border border-dashed border-zinc-600 bg-zinc-800/30 p-8 text-center`}>
                                    <div className="rounded-full bg-zinc-700/50 p-4">
                                      <Users className="h-8 w-8 text-zinc-400" />
                                    </div>
                                    <div>
                                      <p className="mb-2 text-lg font-medium text-zinc-200">
                                        No contact lists available
                                      </p>
                                      <p className="text-sm text-zinc-400">
                                        Upload a list of contacts to target for
                                        your campaign
                                      </p>
                                    </div>
                                    {selectedSource === "CSV" && (
                                      <UploadCSVButton
                                        csvType="linkedIn"
                                        type="button"
                                        className="mt-2 rounded-lg bg-emerald-600 px-6 py-2 text-white transition-colors hover:bg-emerald-700"
                                        size="sm"
                                        onListCreation={async (
                                          listId: string,
                                        ) => {
                                          if (typeof setValues === "function") {
                                            setValues(
                                              (prev: UrlFormValues) => ({
                                                ...prev,
                                                listId,
                                              }),
                                              false,
                                            );
                                          }
                                        }}>
                                        <PlusCircle className="mr-2 h-4 w-4" />
                                        Upload Contact List
                                      </UploadCSVButton>
                                    )}
                                    {selectedSource === "Salesforce" && (
                                      <a
                                        href="/settings/salesforce"
                                        className="inline-flex items-center text-sm text-emerald-400 underline transition-colors hover:text-emerald-300">
                                        <PlusCircle className="mr-1 h-3 w-3" />
                                        Connect Salesforce
                                      </a>
                                    )}
                                    {selectedSource === "Hubspot" && (
                                      <a
                                        href="/settings/hubspot"
                                        className="inline-flex items-center text-sm text-emerald-400 underline transition-colors hover:text-emerald-300">
                                        <PlusCircle className="mr-1 h-3 w-3" />
                                        Connect Hubspot
                                      </a>
                                    )}
                                  </div>
                                );
                              }}
                            </Field>
                          </div>
                        )}

                        {/* LinkedIn Search URL Input */}
                        {!isCSVUploadCampaign && (
                          <div className="rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/50 to-zinc-900/50 p-6 backdrop-blur-sm">
                            <div className="mb-6 flex items-center gap-3">
                              <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3">
                                {linkedInConfiguration.headerIcon}
                              </div>
                              <div>
                                <h3 className="text-base text-white">
                                  {linkedInConfiguration.title}
                                </h3>

                                <p className="text-xs text-zinc-400">
                                  {}
                                  Enter your LinkedIn&nbsp;
                                  {isPostEngagementCampaign ? "Post" : "Search"}
                                  &nbsp;URL to target specific prospects
                                </p>
                              </div>
                            </div>

                            <div className="relative w-full space-y-2">
                              <Field name={linkedInConfiguration.fieldName}>
                                {({ field }: FieldProps) => (
                                  <div className="space-y-2">
                                    <div className="relative">
                                      <Input
                                        size="lg"
                                        placeholder={
                                          linkedInConfiguration.placeholder
                                        }
                                        disabled={
                                          isViewOnly ||
                                          isSubmitting ||
                                          isLoading
                                        }
                                        readOnly={isViewOnly}
                                        {...field}
                                        className="h-[90%] border-zinc-700 bg-zinc-800/80 py-3.5 pr-10 text-white transition-all duration-200 hover:border-blue-400/50 focus:border-blue-400/50"
                                      />
                                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                                        {linkedInConfiguration.icon}
                                      </div>
                                    </div>
                                  </div>
                                )}
                              </Field>

                              {linkedInConfiguration.fieldName &&
                                errors[
                                  linkedInConfiguration.fieldName as keyof typeof errors
                                ] &&
                                touched[
                                  linkedInConfiguration.fieldName as keyof typeof touched
                                ] && (
                                  <FormErrorMessage className="mb-8">
                                    {
                                      errors[
                                        linkedInConfiguration.fieldName as keyof typeof errors
                                      ] as string
                                    }
                                  </FormErrorMessage>
                                )}

                              <div className="mt-4 space-y-3">
                                {linkedInConfiguration?.note && (
                                  <div className="rounded-lg border border-yellow-500/20 bg-yellow-500/5 p-3">
                                    <p className="text-xs font-medium text-yellow-300">
                                      {linkedInConfiguration.note}
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </CardSection>

            {/* ABM Domain List Sections */}
            {isABMCampaign && (
              <>
                {/* Select target company domains list */}
                <CardSection
                  icon={Building}
                  heading="Select target company domains list"
                  className="mt-8">
                  <div className="mt-3 space-y-4">
                    <div className="flex items-end justify-between">
                      <Label className="flex items-center gap-2">
                        <Building className="h-4 w-4" /> Company domains to
                        target
                      </Label>
                      <UploadCSVButton
                        variant="link"
                        className="inline-flex h-auto items-center p-0 text-xs text-white/80 underline hover:text-white"
                        onListCreation={async (listId) => {
                          await setFieldValue("listId", listId);
                        }}>
                        <PlusCircle className="h-3 w-3" />
                        Click here to upload CSV
                      </UploadCSVButton>
                    </div>
                    {isLoadingDomainLists ? (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-700 bg-white/[0.03] p-4 text-center">
                        <Loader2 className="h-7 w-7 animate-spin" />
                      </div>
                    ) : domainLists?.length ? (
                      <Field name="listId">
                        {({ field, form }: FieldProps) => (
                          <Select
                            name={field.name}
                            value={field.value}
                            onValueChange={(value) => {
                              if (value) {
                                form.setFieldValue(field.name, value);
                              }
                            }}>
                            <SelectTrigger className="bg-background h-11">
                              <SelectValue placeholder="Select a company domains list" />
                            </SelectTrigger>
                            <SelectContent>
                              {domainLists?.map((list) => (
                                <SelectItem key={list.id} value={list.id}>
                                  {list.name} ({list.count}{" "}
                                  {list.count === 1 ? "domain" : "domains"})
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        )}
                      </Field>
                    ) : (
                      <div className="flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-zinc-700 bg-white/[0.03] p-6 text-center">
                        <Database className="text-primary/80 h-10 w-10 opacity-70" />
                        <div>
                          <p className="text-foreground/90 font-medium">
                            No domain lists available
                          </p>
                          <p className="text-muted-foreground mt-1 text-sm">
                            Upload a list of company domains to target for your
                            campaign
                          </p>
                        </div>
                        <UploadCSVButton
                          onListCreation={async (listId) => {
                            await setFieldValue("listId", listId);
                          }}>
                          Upload Domain List
                        </UploadCSVButton>
                      </div>
                    )}
                    <p className="text-muted-foreground mt-2 text-xs">
                      Select the list of company domains you want to target for
                      your ABM campaign. These domains will be used to find
                      relevant contacts at those companies and personalize your
                      messaging.
                    </p>
                  </div>
                </CardSection>
              </>
            )}

            <div className="mt-10 flex w-full justify-center">
              <Button
                className="w-[80%] border border-[#00724c] bg-[#006239] text-white shadow-[0_8px_20px_rgba(0,0,0,0.4)] hover:bg-[#005c33] hover:shadow-[0_10px_25px_rgba(0,0,0,0.5)]"
                size="lg"
                type="submit"
                disabled={
                  (isCSVUploadCampaign || isABMCampaign) && !values.listId
                }>
                <Sparkles />
                {formContent.submit}
              </Button>
            </div>
          </Form>
        );
      }}
    </Formik>
  );
}

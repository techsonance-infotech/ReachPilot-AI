import {
  useGenerateCampaign,
  useRegenerateCampaign,
} from "@/client/api/mutations/campaign";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { CampaignCreationHeader } from "@/client/components/campaigns/campaign-creation/CampaignCreationHeader";
import { ProgressLoaderWithSteps } from "@/client/components/campaigns/campaign-creation/shared/ProgressLoaderWithSteps";
import {
  URLForm,
  UrlFormValues,
} from "@/client/components/campaigns/campaign-creation/steps/shared/url/URLForm";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Card } from "@/client/components/ui/card";
import { GenerateCampaignResponse } from "@/common/models/api/campaigns/generate";
import { ArrowTopRightOnSquareIcon } from "@heroicons/react/24/outline";
import { CampaignType, CompanyDetailRow, campaignLeadListType } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { FormikHelpers } from "formik";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useEffect, ComponentProps, useMemo } from "react";
import toast from "react-hot-toast";

type URLStepProps = {
  campaignType: CampaignType;
  title?: string;
  subtext?: string;
  formContent?: ComponentProps<typeof URLForm>["content"];
};

const DEFAULT_GENERATION_ERROR_MESSAGE =
  "We've encountered an error while creating the campaign. Please try again.";

const DB_CONNECTION_ERROR_MESSAGE =
  "Our system is currently experiencing high demand. Please try again in a few minutes.";

// Format company details into a comprehensive overview
export const formatCompanyDetails = (
  details: CompanyDetailRow | undefined,
): string => {
  if (!details) {
    return "";
  }

  const parts = [
    details.company_name && `Company: ${details.company_name}`,
    details.company_website && `Website: ${details.company_website}`,
    details.company_description &&
      `Description: ${details.company_description}`,
    details.industries &&
      details.industries.length > 0 &&
      `Industries: ${details.industries.join(", ")}`,
    details.company_address && `Address: ${details.company_address}`,
    details.offerings && `Offerings: ${details.offerings}`,
  ].filter(Boolean);

  return parts.join("\n\n");
};

export function URLStep({
  title = "Create a 1-click email campaign",
  subtext,
  formContent,
  campaignType,
}: URLStepProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRegenerating, setIsRegenerating] = useState(false);
  const [isFreeform, setIsFreeform] = useState(false);
  const [generationError, setGenerationError] = useState<string | null>(null);
  const [, setCurrentFormValues] = useState<UrlFormValues | null>(null);
  const context = useCampaignCreationContext({ strictCampaign: false });
  // Directly fetch company details for new campaign creation
  const { data: companyDetail } = useQuery(companyDetailApi.single);

  const { mutateAsync: generateCampaign } = useGenerateCampaign();
  const { mutateAsync: regenerateCampaign } = useRegenerateCampaign();
  const router = useRouter();

  // Initialize isFreeform state based on existing campaign data
  useEffect(() => {
    if (context && context.data) {
      const campaign = context.data.campaign;
      setIsFreeform(campaign.is_freeform_campaign || false);
    }
  }, [context]);

  const onSubmit = async (
    values: UrlFormValues,
    formik: FormikHelpers<UrlFormValues>,
  ) => {
    formik.setFieldValue("company_overview_error", "");
    formik.setFieldValue("error", "");

    try {
      let generatedCampaign: GenerateCampaignResponse | null = null;

      if (context) {
        setIsRegenerating(true);

        // Reset visited steps to only first step before regenerating
        await context.wizard.resetVisitedSteps();

        // Prepare freeform data for regeneration if freeform option is selected
        const freeformData = values.isFreeformEntrySelected
          ? {
              campaignContext: values.freeform_campaign_context || "",
              targetAudience: values.freeform_target_audience || "",
              sampleSubject: values.freeform_sample_subject || "",
              sampleBody: values.freeform_sample_body || "",
              // Add a flag to explicitly indicate this is a freeform campaign
              // even if some fields are empty
              isFreeformSelected: true,
            }
          : undefined;

        setIsFreeform(values.isFreeformEntrySelected);

        generatedCampaign = await regenerateCampaign({
          campaignId: context.data.campaign.id,
          url:
            values.isManualEntrySelected || values.isFreeformEntrySelected
              ? null
              : values.url,
          companyOverview: values.isManualEntrySelected
            ? values.company_overview
            : null,
          type: context.data.campaign.type,
          options: freeformData ? { freeformData } : undefined,
        });

        toast.success("Updated campaign");

        if (context.wizard.goToNextStep) {
          await context.wizard.goToNextStep();
        }

        return true;
      }

      setIsGenerating(true);

      // Prepare freeform data if freeform option is selected
      const freeformData = values.isFreeformEntrySelected
        ? {
            campaignContext: values.freeform_campaign_context || "",
            targetAudience: values.freeform_target_audience || "",
            sampleSubject: values.freeform_sample_subject || "",
            sampleBody: values.freeform_sample_body || "",
            // Add a flag to explicitly indicate this is a freeform campaign
            // even if some fields are empty
            isFreeformSelected: true,
          }
        : undefined;

      // Set freeform state for new campaign creation
      setIsFreeform(values.isFreeformEntrySelected);

      // Prepare ABM options if this is an ABM campaign
      const abmOptions = campaignType === "ABM" && values.listId
        ? {
            leadInfo: {
              include: {
                domains: {
                  type: campaignLeadListType.Values.CSV,
                  listId: values.listId,
                },
              },
            },
          }
        : undefined;

      // Combine options
      const combinedOptions = {
        ...(freeformData && { freeformData }),
        ...(abmOptions && abmOptions),
      };

      generatedCampaign = await generateCampaign({
        url:
          values.isManualEntrySelected || values.isFreeformEntrySelected
            ? null
            : (values.url ?? ""),
        companyOverview: values.isManualEntrySelected
          ? values.company_overview
          : null,
        type: campaignType,
        options: Object.keys(combinedOptions).length > 0 ? combinedOptions : undefined,
      });

      // Redirect to campaign offer page for all campaigns
      router.replace(`/campaigns/${generatedCampaign.id}/campaign-offer`);

      toast.success("Created draft campaign");
      return true;
    } catch (error) {
      setIsGenerating(false);
      setIsRegenerating(false);

      if (error instanceof Error && /crawl/.test(error.message)) {
        const errorMessage = `We couldn't crawl ${values.url}, Please check the URL and try again. Alternatively, use the manual option.`;
        setGenerationError(errorMessage);

        // Only change to manual entry if we're not already in manual entry mode
        if (!values.isManualEntrySelected) {
          formik.setFieldValue(
            "company_overview_error",
            <>
              We couldn't crawl{" "}
              <Link href={values.url!} target="_blank" rel="noreferrer">
                <ArrowTopRightOnSquareIcon className="inline size-3" />
                {values.url}
              </Link>
              , please fill the Company Overview field
            </>,
          );

          // Set manual entry mode without triggering validation/submission
          formik.setValues(
            {
              ...values,
              isManualEntrySelected: true,
              error: "",
            },
            false,
          );
        }

        return false;
      }

      // Extract specific error message from the server response if available
      let errorMessage = DEFAULT_GENERATION_ERROR_MESSAGE;

      // Check if it's an API error with a message
      if (error instanceof AxiosError) {
        try {
          // First check if it's an axios error with a response
          if (error.response && error.response.data) {
            const responseData = error.response.data;

            // Detect if response is HTML (starts with <!DOCTYPE or <html)
            if (
              typeof responseData === "string" &&
              (responseData.trim().startsWith("<!DOCTYPE") ||
                responseData.trim().startsWith("<html"))
            ) {
              errorMessage = DB_CONNECTION_ERROR_MESSAGE;
            }
            // Handle regular error objects
            else if (responseData.message) {
              // Check for specific database connection errors
              if (
                responseData.message.includes("connection slots") ||
                responseData.message.includes("too many clients")
              ) {
                errorMessage = DB_CONNECTION_ERROR_MESSAGE;
              } else {
                errorMessage = responseData.message;
              }
            } else if (typeof responseData === "string") {
              // Check for specific database connection errors in string responses
              if (
                responseData.includes("connection slots") ||
                responseData.includes("too many clients")
              ) {
                errorMessage = DB_CONNECTION_ERROR_MESSAGE;
              } else {
                errorMessage = responseData;
              }
            }
          }
          // If no axios response, try parsing the error message as JSON
          else if (error.message) {
            // Check for specific database connection errors directly in the error message
            if (
              error.message.includes("connection slots") ||
              error.message.includes("too many clients")
            ) {
              errorMessage = DB_CONNECTION_ERROR_MESSAGE;
            } else {
              try {
                const responseData = JSON.parse(error.message);
                if (responseData && responseData.message) {
                  // Check for database connection errors in parsed response
                  if (
                    responseData.message.includes("connection slots") ||
                    responseData.message.includes("too many clients")
                  ) {
                    errorMessage = DB_CONNECTION_ERROR_MESSAGE;
                  } else {
                    errorMessage = responseData.message;
                  }
                }
              } catch (_parseError) {
                // If it's not JSON, check if the error message contains HTML
                if (
                  error.message &&
                  (error.message.includes("<!DOCTYPE") ||
                    error.message.includes("<html"))
                ) {
                  errorMessage = DB_CONNECTION_ERROR_MESSAGE;
                }
                // Otherwise, if the error message is directly useful
                else if (error.message && error.message.length < 100) {
                  errorMessage = error.message;
                }
              }
            }
          }
        } catch (_parseError) {
          // Fallback to default message if all extraction attempts fail
          // Silently use the default error message
        }
      }

      // Set field error on the appropriate field without triggering resubmission
      formik.setErrors({
        [values.isManualEntrySelected ? "company_overview" : "error"]:
          errorMessage,
      });

      setGenerationError(errorMessage);
      return false;
    }
  };

  // Get initial values for the URLForm
  const getInitialFormValues = useMemo((): UrlFormValues => {
    // For existing campaigns
    if (context && context.data) {
      const campaign = context.data.campaign;
      const url = campaign.url_submitted || "";
      const companyDetails = context.data.companyDetail;
      
      // Extract listId from existing ABM campaign lead_info
      const existingListId = campaign.lead_info?.include?.domains?.listId || "";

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
          url: companyDetails.company_website || "",
          company_overview:
            savedCompanyOverview || formatCompanyDetails(companyDetails),
          error: "",
          company_overview_error: "",
          freeform_campaign_context:
            campaign.freeform_context_description || "",
          freeform_target_audience: campaign.freeform_target_audience || "",
          freeform_sample_subject: campaign.freeform_sample_subject || "",
          freeform_sample_body: campaign.freeform_sample_body || "",
          linkedin_search_url: "",
          linkedin_sales_navigator_url: "",
          listId: existingListId,
          leadSource: "",
        };
      }

      if (wasManualEntryUsed) {
        return {
          isManualEntrySelected: true,
          isFreeformEntrySelected: false,
          url: companyDetails.company_website || "",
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
          linkedin_search_url: "",
          linkedin_sales_navigator_url: "",
          listId: existingListId,
          leadSource: "",
        };
      }

      // If URL exists, use URL mode
      return {
        isManualEntrySelected: false,
        isFreeformEntrySelected: false,
        url,
        // Still preserve any saved company overview in case they switch to manual mode
        company_overview:
          savedCompanyOverview || formatCompanyDetails(companyDetails),
        error: "",
        company_overview_error: "",
        freeform_campaign_context: "",
        freeform_target_audience: "",
        freeform_sample_subject: "",
        freeform_sample_body: "",
        linkedin_search_url: "",
        linkedin_sales_navigator_url: "",
        listId: "",
        leadSource: "",
      };
    }

    // For new campaign creation - use company details fetched directly from settings
    if (companyDetail?.use_in_campaigns) {
      return {
        isManualEntrySelected: false,
        isFreeformEntrySelected: false,
        url: companyDetail.company_website || "",
        company_overview: formatCompanyDetails(companyDetail),
        error: "",
        company_overview_error: "",
        freeform_campaign_context: "",
        freeform_target_audience: "",
        freeform_sample_subject: "",
        freeform_sample_body: "",
        linkedin_search_url: "",
        linkedin_sales_navigator_url: "",
        listId: "",
        leadSource: "",
      };
    }

    // If use_in_campaigns is false, start with empty values
    return {
      isManualEntrySelected: false,
      isFreeformEntrySelected: false,
      url: "",
      company_overview: "",
      error: "",
      company_overview_error: "",
      freeform_campaign_context: "",
      freeform_target_audience: "",
      freeform_sample_subject: "",
      freeform_sample_body: "",
      linkedin_search_url: "",
      linkedin_sales_navigator_url: "",
      listId: "",
      leadSource: "",
    };
  }, [context, companyDetail]);

  if (isGenerating || isRegenerating) {
    return (
      <ProgressLoaderWithSteps
        loadingText={
          isRegenerating ? "Regenerating campaign..." : "Generating campaign..."
        }
        isFreeform={isFreeform}
      />
    );
  }

  return (
    <div className="flex min-h-screen flex-col bg-[#050507] md:flex-row">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <CampaignCreationHeader title={title} subtext={subtext} />

        {/* Generation error alert */}
        {generationError && (
          <Alert variant="destructive" className="mx-auto mb-8 max-w-3xl">
            <AlertTitle>Error creating campaign</AlertTitle>
            <AlertDescription className="mb-4">
              {generationError}
            </AlertDescription>
            <div className="flex justify-end gap-3">
              {generationError === DB_CONNECTION_ERROR_MESSAGE && (
                <Button
                  variant="outline"
                  className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                  onClick={() => window.location.reload()}>
                  Refresh Page
                </Button>
              )}
              <Button
                variant="outline"
                className="border-white/30 bg-white/10 text-white hover:bg-white/20 hover:text-white"
                onClick={() => setGenerationError(null)}>
                Dismiss
              </Button>
            </div>
          </Alert>
        )}

        <div className="px-8 pb-6">
          <Card
            variant="animated"
            className="mx-auto mb-0 w-full max-w-3xl p-6 backdrop-blur-sm">
            <URLForm
              initialValues={getInitialFormValues}
              onSubmit={onSubmit}
              isViewOnly={context?.state.isViewOnly}
              content={formContent}
              onFormValuesChange={setCurrentFormValues}
              campaignType={campaignType}
            />

            <p className="text-muted-foreground/70 mt-6 text-center text-xs">
              By using this feature, you agree to our Terms of Service and
              Privacy Policy.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}

"use client";

import {
  useGenerateCampaign,
  useRegenerateCampaign,
  useUpdateCampaignMetadataField,
} from "@/client/api/mutations/campaign";
import { useGenerateLinkedInCampaign } from "@/client/api/mutations/linkedin";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { useAccountInfoMissingModal } from "@/client/components/modals/account-info-missing/hooks/useAccountInfoMissingModal";
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from "@/client/components/ui/alert";
import { Button } from "@/client/components/ui/button";
import { Card } from "@/client/components/ui/card";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/client/components/ui/collapsible";
// import { useHasCredits } from "@/client/hooks/useHasCredits";
import { useUser } from "@/client/hooks/useUser";
import { isMissingAccountInfo } from "@/client/services/isMissingAccountInfo";
import { GenerateCampaignResponse } from "@/common/models/api/campaigns/generate";
import { cn } from "@/client/utils/cn";
import { campaignType } from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import { AxiosError } from "axios";
import { FormikHelpers } from "formik";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ProgressLoaderWithSteps } from "../../shared/ProgressLoaderWithSteps";
import { PrivacyPolicyText } from "../shared/PrivacyPolicyText";
import { URLForm, UrlFormValues } from "../shared/url/URLForm";
import { useCampaignCreationContext } from "../../CampaignCreationContext";
import { useRouter } from "next/navigation";
import { Weekday } from "@/types/linkedin";
import { CampaignType } from "@reachpilot-ai/db/src/types/knex";
import { formatCompanyDetails } from "../shared/url/URLStep";

type CampaignCreationWizardProps = {
  // If defined, form is for editing a campaign
  isView?: boolean;
  isEdit?: boolean;
  title?: string;
  description?: string;
  campaignType?: string;
};

const DEFAULT_GENERATION_ERROR_MESSAGE =
  "Unable to create campaign. Our systems encountered an issue while processing your request. Please try again or contact support if the problem persists.";

const formContent = {
  url: {
    helperText:
      "We'll analyze your website to extract company information and create personalized campaign content. Our AI system will generate your target audience, craft compelling messaging, and build complete LinkedIn sequences - all automatically.",
  },
  overview: {
    helperText:
      "Include information about your products/services, target audience, and unique selling points. Our AI will use this to find real prospects from our database of 750M+ professionals and create personalized LinkedIn sequences.",
  },
};

const linkedinCampaignSteps = [
  {
    title: "Starting LinkedIn job",
    description: "Initiating the LinkedIn search for potential leads",
    loadingText: "Running LinkedIn Navigator lead search...",
  },
  {
    title: "Fetching company information",
    description: "Extracting company details for selected leads",
    loadingText: "Collecting company data from LinkedIn profiles...",
  },
  {
    title: "Generating placeholder buyer personas",
    description: "Creating draft personas based on preliminary data",
    loadingText: "Building basic buyer personas from available insights...",
  },
  {
    title: "Finalizing campaign",
    description: "Assembling the campaign strategy and outreach content",
    loadingText: "Generating LinkedIn messages and engagement plan...",
  },
];

export const LinkedInCampaignCreationStep = ({
  title = "Create a 1-click LinkedIn campaign",
  description,
  isView,
  isEdit,
  campaignType: type,
}: CampaignCreationWizardProps) => {
  const getDefaultTitle = (type?: string) => {
    return type === CampaignType.LinkedInSalesNavigator
      ? "Create LinkedIn Sales Navigator Campaign"
      : type === CampaignType.LinkedInBasicSearch
        ? "Create LinkedIn Basic Search Campaign"
        : type === CampaignType.LinkedInPostEngagement
          ? "Create LinkedIn Post Engagement Campaign"
          : title;
  };

  const defaultTitle = getDefaultTitle(type);

  const router = useRouter();
  const {
    mutateAsync: generateCampaign,
    isPending: isGeneratingCampaign,
    error: generateCampaignError,
  } = useGenerateCampaign();
  const {
    mutateAsync: regenerateCampaign,
    isPending: isRegeneratingCampaign,
    error: campaignRegenerationError,
  } = useRegenerateCampaign();
  const {
    mutateAsync: generateLinkedInCampaign,
    error: LinkedInCampaignError,
  } = useGenerateLinkedInCampaign();
  const { mutateAsync: updateCampaignMetadataField } =
    useUpdateCampaignMetadataField();

  const context = useCampaignCreationContext({ strictCampaign: false });

  const [isGenerating, setIsGenerating] = useState(false);
  const [showSuccessAlert, setShowSuccessAlert] = useState(false);
  const [showGenerationErrorAlert, setShowGenerationErrorAlert] =
    useState(false);

  const user = useUser();

  const getInitialFormValues = (): UrlFormValues => {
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
      const wasManualEntryUsed =
        !hasUrl && !isFreeformCampaign && !hasFreeformData;

      const campaignCompany = campaign.campaign_company;
      const savedCompanyOverview = campaignCompany?.company_overview;
      const metadata =
        (campaign.metadata as {
          linkedin_search_url?: string;
          linkedin_sales_navigator_url?: string;
          linkedin_post_url?: string;
        }) || {};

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
          linkedin_search_url: metadata.linkedin_search_url || "",
          linkedin_sales_navigator_url:
            metadata.linkedin_sales_navigator_url || "",
          linkedin_post_url: metadata.linkedin_post_url || "",
          leadSource: campaign?.lead_info?.include?.emailList?.type || "CSV",
          listId: campaign?.lead_info?.include?.emailList?.listId || "",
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
          linkedin_search_url: metadata.linkedin_search_url || "",
          linkedin_sales_navigator_url:
            metadata.linkedin_sales_navigator_url || "",
          linkedin_post_url: metadata.linkedin_post_url || "",
          leadSource: campaign?.lead_info?.include?.emailList?.type || "CSV",
          listId: campaign?.lead_info?.include?.emailList?.listId || "",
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
        linkedin_search_url: metadata.linkedin_search_url || "",
        linkedin_sales_navigator_url:
          metadata.linkedin_sales_navigator_url || "",
        linkedin_post_url: metadata.linkedin_post_url || "",
        leadSource: campaign?.lead_info?.include?.emailList?.type || "CSV",
        listId: campaign?.lead_info?.include?.emailList?.listId || "",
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
        linkedin_post_url: "",
        leadSource: `${type === CampaignType.LinkedInCsvUpload ? "CSV" : ""}`,
        listId: "",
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
      linkedin_post_url: "",
      leadSource: `${type === CampaignType.LinkedInCsvUpload ? "CSV" : ""}`,
      listId: "",
    };
  };

  useEffect(() => {
    if (LinkedInCampaignError instanceof AxiosError) {
      toast.error(LinkedInCampaignError.response?.data.message);
      return;
    }
  }, [LinkedInCampaignError]);

  const { data: sellerPersonas, isLoading: areSellerPersonasLoading } =
    useQuery({
      ...sellerPersonaApi.all,
      staleTime: 60000, // 1 minute stale time
      refetchInterval: false, // Disable automatic refetching
    });
  const { data: mailboxes } = useQuery({
    ...mailboxApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: companyDetail } = useQuery({
    ...companyDetailApi.single,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: LinkedInAccounts } = useQuery({
    ...linkedinApi.getUser(
      user?.user?.id,
      user?.user?.app_metadata?.current_workspace_id,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });

  // const {
  //   openCreditsModal: openCampaignCreditsModal,
  //   hasEnoughCredits: hasEnoughCampaignCredits,
  // } = useHasCredits({
  //   creditRequirements: [
  //     { type: "linkedin_campaigns", amount: 1 },
  //     // { type: "email_credits", amount: 24 },
  //     { type: "lead_search_credits", amount: 6 },
  //   ],
  // });

  const { open: openAccountInfoMissingModal } = useAccountInfoMissingModal({
    hasCompanyInfo: !!companyDetail,
    hasSellerPersonaInfo: !!sellerPersonas && sellerPersonas.length > 0,
    hasMailboxInfo: !!mailboxes && mailboxes.length > 0,
    hasLinkedinInfo: (LinkedInAccounts?.user?.linkedIns?.length ?? 0) > 0,
    hasConnectedMailboxes:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => p.mailboxes.length > 0),
    hasConnectedLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.length > 0 &&
      sellerPersonas.some((p) => (p.linkedin_accounts ?? []).length > 0),
    hasSalesNavigatorLinkedIn:
      !!sellerPersonas &&
      sellerPersonas.some(
        (p) =>
          (p.linkedin_accounts ?? [])[0]?.linkedin_account_type ===
          "sales_navigator",
      ),
  });

  async function onSubmitUrl(
    values: UrlFormValues,
    urlFormFormik: FormikHelpers<UrlFormValues>,
  ) {
    // if (!hasEnoughCampaignCredits) {
    //   openCampaignCreditsModal();
    //   return;
    // }

    if (isMissingAccountInfo(companyDetail, sellerPersonas)) {
      openAccountInfoMissingModal();
      return;
    }

    // Validate LinkedIn URLs for LinkedIn campaigns
    if (
      type === "LinkedIn Sales Navigator" ||
      type === "LinkedIn Basic Search" ||
      type === "LinkedIn Post Engagement"
    ) {
      const linkedinUrl =
        type === "LinkedIn Sales Navigator"
          ? values.linkedin_sales_navigator_url
          : type === "LinkedIn Basic Search"
            ? values.linkedin_search_url
            : values.linkedin_post_url;

      if (!linkedinUrl?.trim()) {
        const fieldName =
          type === "LinkedIn Sales Navigator"
            ? "linkedin_sales_navigator_url"
            : type === "LinkedIn Basic Search"
              ? "linkedin_search_url"
              : "linkedin_post_url";
        const fieldLabel =
          type === "LinkedIn Sales Navigator"
            ? "Sales Navigator"
            : type === "LinkedIn Basic Search"
              ? "Search"
              : "Post";
        urlFormFormik.setFieldError(
          fieldName,
          `LinkedIn ${fieldLabel} URL is required for this campaign type.`,
        );
        return;
      }
    }

    urlFormFormik.setFieldValue("company_overview_error", "");
    urlFormFormik.setFieldValue("error", "");

    try {
      setIsGenerating(true);
      let generatedCampaign: GenerateCampaignResponse | null = null;

      if (context) {
        // Reset visited steps to only first step before regenerating
        await context.wizard.resetVisitedSteps();

        const freeformData = values.isFreeformEntrySelected
          ? {
              campaignContext: values.freeform_campaign_context || "",
              targetAudience: values.freeform_target_audience || "",
              sampleSubject: values.freeform_sample_subject || "",
              sampleBody: values.freeform_sample_body || "",
            }
          : undefined;

        generatedCampaign = await regenerateCampaign({
          campaignId: context.data.campaign.id,
          url: values.url,
          companyOverview: values.isManualEntrySelected
            ? values.company_overview
            : null,
          type: context.data.campaign.type,
          options: freeformData ? { freeformData } : undefined,
        });

        // Update metadata with LinkedIn search URL and type after campaign regeneration
        const urlFieldName =
          context.data.campaign.type ===
          campaignType.Values["LinkedIn Sales Navigator"]
            ? "linkedin_sales_navigator_url"
            : context.data.campaign.type ===
                campaignType.Values["LinkedIn Post Engagement"]
              ? "linkedin_post_url"
              : "linkedin_search_url";

        const linkedinUrl =
          context.data.campaign.type ===
          campaignType.Values["LinkedIn Sales Navigator"]
            ? values?.linkedin_sales_navigator_url
            : context.data.campaign.type ===
                campaignType.Values["LinkedIn Post Engagement"]
              ? values?.linkedin_post_url
              : values?.linkedin_search_url;

        const linkedInType =
          context.data.campaign.type ===
          campaignType.Values["LinkedIn Sales Navigator"]
            ? "sales_navigator"
            : "custom";

        // Update campaign metadata with LinkedIn URL
        if (linkedinUrl) {
          await updateCampaignMetadataField({
            campaignId: context.data.campaign.id,
            field: urlFieldName,
            value: linkedinUrl,
          });
        }

        // Update campaign metadata with LinkedIn type
        await updateCampaignMetadataField({
          campaignId: context.data.campaign.id,
          field: "linkedin_type",
          value: linkedInType,
        });

        toast.success("Updated campaign");

        if (context.wizard.goToNextStep) {
          await context.wizard.goToNextStep();
        }

        return;
      }

      // Prepare freeform data if freeform option is selected
      const freeformData = values.isFreeformEntrySelected
        ? {
            campaignContext: values.freeform_campaign_context || "",
            targetAudience: values.freeform_target_audience || "",
            sampleSubject: values.freeform_sample_subject || "",
            sampleBody: values.freeform_sample_body || "",
          }
        : undefined;

      // Prepare existing lead info for LinkedIn CSV Upload campaigns
      const existingLeadInfo =
        type === campaignType.Enum["LinkedIn CSV Upload"] &&
        values.listId &&
        values.leadSource
          ? {
              sourceType: values.leadSource as "CSV" | "Salesforce" | "Hubspot",
              listId: values.listId,
            }
          : undefined;

      // Prepare options with both freeform data and existing lead info
      const options: {
        freeformData?: typeof freeformData;
        existingLeadInfo?: typeof existingLeadInfo;
      } = {};
      if (freeformData) {
        options.freeformData = freeformData;
      }
      if (existingLeadInfo) {
        options.existingLeadInfo = existingLeadInfo;
      }

      const getCampaignType = type || campaignType.Enum["LinkedIn"];
      generatedCampaign = await generateCampaign({
        url: values.url,
        companyOverview: values.isManualEntrySelected
          ? values.company_overview
          : null,
        // type: campaignType.Enum["LinkedIn"],
        type: getCampaignType as CampaignType,
        options: Object.keys(options).length > 0 ? options : undefined,
      });

      // Update metadata with LinkedIn search URL and type after campaign creation
      const urlFieldName =
        generatedCampaign.type ===
        campaignType.Values["LinkedIn Sales Navigator"]
          ? "linkedin_sales_navigator_url"
          : generatedCampaign.type ===
              campaignType.Values["LinkedIn Post Engagement"]
            ? "linkedin_post_url"
            : "linkedin_search_url";

      const linkedinUrl =
        generatedCampaign.type ===
        campaignType.Values["LinkedIn Sales Navigator"]
          ? values?.linkedin_sales_navigator_url
          : generatedCampaign.type ===
              campaignType.Values["LinkedIn Post Engagement"]
            ? values?.linkedin_post_url
            : values?.linkedin_search_url;

      const linkedInType =
        generatedCampaign.type ===
        campaignType.Values["LinkedIn Sales Navigator"]
          ? "sales_navigator"
          : "custom";

      // Update campaign metadata with LinkedIn URL
      if (linkedinUrl) {
        await updateCampaignMetadataField({
          campaignId: generatedCampaign.id,
          field: urlFieldName,
          value: linkedinUrl,
        });
      }

      // Update campaign metadata with LinkedIn type
      await updateCampaignMetadataField({
        campaignId: generatedCampaign.id,
        field: "linkedin_type",
        value: linkedInType,
      });

      const isAllLinkedInType =
        generatedCampaign.type === campaignType.Values.LinkedIn ||
        generatedCampaign.type ===
          campaignType.Values["LinkedIn Basic Search"] ||
        generatedCampaign.type ===
          campaignType.Values["LinkedIn Sales Navigator"] ||
        generatedCampaign.type ===
          campaignType.Values["LinkedIn Post Engagement"] ||
        generatedCampaign.type === campaignType.Values["LinkedIn CSV Upload"];

      const isLinkedInTypeWithSalesNavigatorAccout =
        generatedCampaign.type ===
        campaignType.Values["LinkedIn Sales Navigator"];

      if (isAllLinkedInType) {
        const persona = generatedCampaign.seller_personas[0];
        const linkedinAccount = persona?.linkedin_accounts?.[0];

        const body = {
          campaignName: generatedCampaign.name,
          liEmail: linkedinAccount?.email || "",
          type: isLinkedInTypeWithSalesNavigatorAccout
            ? "sales_navigator"
            : "custom",
          prospects: [],
          sending_schedule: generatedCampaign.sending_schedule.map(
            (day) => day as Weekday,
          ),
          current_workspace_id: user?.user?.app_metadata?.current_workspace_id,
          isDraftCampaign: true,
          reachPilotCampaignId: generatedCampaign.id,
          total_recipients: generatedCampaign.lead_count,
          excludeLeadsFromCampaignIds:
            generatedCampaign.exclude_leads_from_campaign_ids,
          workflowId:
            generatedCampaign?.metadata?.wizard?.steps?.linkedinsequence
              ?.workflowId || "",
        };

        await generateLinkedInCampaign(body);
      }

      toast.success("Created draft campaign");
      setShowSuccessAlert(true);
      router.push(`/campaigns/${generatedCampaign.id}/campaign-offer`);
    } catch (error) {
      setShowGenerationErrorAlert(true);
      if (error instanceof Error && /crawl/.test(error.message)) {
        urlFormFormik.setFieldValue("company_overview_error", error.message);
        urlFormFormik.setFieldValue("isManualEntrySelected", true);

        return;
      }
      setIsGenerating(false);
      urlFormFormik.setFieldError(
        values.isManualEntrySelected ? "company_overview" : "error",
        "We've encountered an error while creating the campaign. Please try again.",
      );
    }
  }

  return (
    <div className={cn("p-8 pt-0", { "pt-16": isEdit || isView })}>
      <div>
        <TitleHeader title={defaultTitle} />
        {/* <PageHeading>{title}</PageHeading> */}

        {description && (
          <p className="text-muted-foreground text-sm">{description}</p>
        )}
      </div>

      <div className="mx-auto mb-7 max-w-3xl">
        {/* Successful campaign creation alert */}
        {showSuccessAlert && (
          <Alert variant="success" className="mb-6">
            <AlertTitle>Campaign created successfully!</AlertTitle>
            <AlertDescription>
              Your draft campaign has been created successfully.
            </AlertDescription>

            <Button
              variant="soft-success"
              className="mt-6"
              onClick={() => setShowSuccessAlert(false)}>
              Dismiss
            </Button>
          </Alert>
        )}

        {/* Generation error alert */}
        {(showGenerationErrorAlert ||
          !!generateCampaignError ||
          !!campaignRegenerationError) && (
          <Collapsible defaultOpen>
            <CollapsibleContent>
              <Alert variant="warning" className="mb-6">
                <AlertTitle>Campaign Generation Failed</AlertTitle>
                <AlertDescription>
                  {generateCampaignError?.message ||
                    campaignRegenerationError?.message ||
                    DEFAULT_GENERATION_ERROR_MESSAGE}
                </AlertDescription>

                <CollapsibleTrigger
                  onClick={() => setShowGenerationErrorAlert(false)}
                  asChild>
                  <Button variant="soft-warning" className="mt-6">
                    Dismiss and Try Again
                  </Button>
                </CollapsibleTrigger>
              </Alert>
            </CollapsibleContent>
          </Collapsible>
        )}
        {isGeneratingCampaign || isRegeneratingCampaign || isGenerating ? (
          <ProgressLoaderWithSteps
            loadingText="Generating campaign..."
            steps={linkedinCampaignSteps}
          />
        ) : (
          <>
            <Card
              variant="animated"
              className="mx-auto mb-0 w-full max-w-3xl p-6 backdrop-blur-sm">
              <URLForm
                content={formContent}
                initialValues={getInitialFormValues()}
                enableReinitialize
                onSubmit={onSubmitUrl}
                isLoading={areSellerPersonasLoading}
                isViewOnly={!!isView}
                campaignType={type}
              />
            </Card>
            <PrivacyPolicyText />
          </>
        )}
      </div>
    </div>
  );
};

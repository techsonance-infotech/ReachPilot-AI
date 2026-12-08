// @ts-nocheck - TODO: Fix type issues related to campaign.metadata.wizard.steps nested properties
"use client";

import {
  useGenerateAccountFitAnalysis,
  useGenerateEmailSequences,
  useGenerateVideoPreview,
  useGenerateLeadFitAnalysis,
  useUpdateCampaign,
  useLaunchCampaign,
  useUpdateCampaignSellerPersonas,
  useSearchLeads,
  useUpdateCampaignMetadataField,
} from "@/client/api/mutations/campaign";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { companyDetailApi } from "@/client/api/query-keys/companyDetail";
import {
  GenerateAccountFitAnalysisBody,
  GenerateBuyerPersonasBody,
  GenerateTestEmailBody,
  GenerateVideoPreviewBody,
} from "@/common/models/api/campaigns/generate";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
  CampaignRow,
  campaignStatus,
  CampaignUpdate,
  CompanyDetailRow,
  genericStatus,
  videoJobStatus,
  WithId,
} from "@reachpilot-ai/db";
import { useQuery } from "@tanstack/react-query";
import React, {
  createContext,
  useContext,
  ReactNode,
  useRef,
  useEffect,
  useState,
} from "react";
import { useParams, useRouter } from "next/navigation";
import { useGenerateTestEmail } from "@/client/api/mutations/email-test-prompts";
import { useUser } from "@/client/hooks/useUser";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { SellerPersonaRowWithMailboxes } from "@/common/models/api/sellerPersonas/relationships";
import {
  CampaignStep,
  campaignTypeConfigs as _campaignTypeConfigs,
  getCampaignSteps,
} from "@/client/components/campaigns/campaign-creation/campaignSteps";
import { subscriptionApi } from "@/client/api/query-keys/subscription";
import { Spinner } from "@/client/components/ui/spinner";
import { LinkedInCampaignStatus, LinkedInUser } from "@/types/linkedin";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import { useGenerateLinkedInCampaign } from "@/client/api/mutations/linkedin";
import { Weekday } from "@/types/linkedin";

/**
 * Helper function to safely access campaign wizard steps
 */
function getWizardSteps(campaign: CampaignRowWithRelationships | undefined) {
  return campaign?.metadata?.wizard?.steps || {};
}

/**
 * Safely checks if a step is in loading state
 */
function isStepLoading(
  campaign: CampaignRowWithRelationships | undefined,
  stepPath: string,
): boolean {
  if (!campaign) {
    return false;
  }
  const steps = getWizardSteps(campaign);
  const status = getNestedProperty(steps, `${stepPath}.status`);
  return status === genericStatus.Values.Loading;
}

/**
 * Gets a nested property from an object using a dot-notation path
 */
function getNestedProperty(
  obj: Record<string, unknown>,
  path: string,
): unknown {
  if (!obj || typeof obj !== "object") {
    return undefined;
  }
  return path
    .split(".")
    .reduce(
      (acc: Record<string, unknown> | undefined, part: string) =>
        acc && typeof acc === "object"
          ? (acc[part] as Record<string, unknown>)
          : undefined,
      obj,
    );
}

export type CampaignCreationContextType = {
  wizard: {
    currentStep: string;
    visitedSteps: string[];
    goToNextStep: () => Promise<void>;
    goToPreviousStep: () => Promise<void>;
    goToStep: (stepHref: CampaignStep) => Promise<void>;
    resetVisitedSteps: () => Promise<void>;
  };
  _formHandler: {
    registerSubmitForm: (submitFn: () => Promise<boolean>) => void;
    markFormAsDirty: () => void;
    markFormAsClean: () => void;
    isFormDirty: () => boolean;
  };
  data: {
    campaign: CampaignRowWithRelationships;
    companyDetail: CompanyDetailRow;
    sellerPersonas: SellerPersonaRowWithMailboxes[];
    linkedInUsers: LinkedInUser[];
  };
  state: {
    isViewOnly: boolean;
  };
  mutations: {
    generateEmailSequences: () => void;
    generateTestEmail: (body: GenerateTestEmailBody) => void;
    generateAccountFitAnalysis: (
      body: GenerateAccountFitAnalysisBody,
    ) => Promise<void>;
    generateVideoPreview: (body: GenerateVideoPreviewBody) => Promise<void>;
    updateCampaign: (campaign: WithId<CampaignUpdate>) => Promise<CampaignRow>;
    generateLeadFitAnalysis: (values: { signals: string[] }) => Promise<void>;
    launchCampaign: (params: {
      campaignId: string;
      searchParams?: URLSearchParams;
    }) => Promise<void>;
    updateCampaignSellerPersonas: (sellerPersonas: string[]) => Promise<void>;
    searchLeads: (body: GenerateBuyerPersonasBody) => Promise<void>;
    onClickSaveAsDraft: () => Promise<void>;
    validateFormBeforeNavigation: () => Promise<boolean>;
    updateCampaignMetadataField: (params: {
      campaignId: string;
      field: string;
      value: unknown;
    }) => Promise<void>;
  };
  loaders: {
    isGeneratingTestEmail: (testEmailPromptId: string) => boolean;
    isUpdatingCampaign: boolean;
    isGoingToNextStep: boolean;
    isGoingToPreviousStep: boolean;
    isGeneratingEmailSequences: boolean;
    isGeneratingAccountFitAnalysis: boolean;
    isGeneratingVideoPreview: boolean;
    isGeneratingLeadFitAnalysis: boolean;
    isUpdatingCampaignSellerPersonas: boolean;
    isLaunchingCampaign: boolean;
    isSearchingLeads: boolean;
  };
  errors: {
    campaignUpdate: string | undefined;
  };
};

const CampaignCreationContext = createContext<
  CampaignCreationContextType | undefined
>(undefined);

type CampaignCreationProviderProps = {
  children: ReactNode;
  campaignId: string;
};

const getCampaignRefetchInterval = (
  campaign: CampaignRowWithRelationships,
  currentStep: CampaignStep,
) => {
  switch (currentStep) {
    case "buyer-personas":
    case "lead-search": {
      const areBuyerPersonasPending = isStepLoading(campaign, "buyerPersonas");

      // Since traits no longer exist, we only need to check if the buyer personas are loading
      const hasBuyerPersonaTraitsLoading = areBuyerPersonasPending;

      const isProcessing =
        areBuyerPersonasPending || hasBuyerPersonaTraitsLoading;

      return isProcessing ? 2000 : false;
    }
    case "account-search-analysis": {
      const steps = getWizardSteps(campaign);
      const accountFitStatus = steps.accountFitAnalysis?.status;
      const accountFitCompanies = steps.accountFitAnalysis?.companies || [];

      // Use ts-ignore to suppress type checking for this line
      const hasAccountFitLoadingCompanies = (accountFitCompanies || []).some(
        (company) =>
          // @ts-ignore - We know account_fit_analysis can exist in company objects
          company?.account_fit_analysis?.status ===
          genericStatus.Values.Loading,
      );

      const isProcessing =
        accountFitStatus === genericStatus.Values.Loading ||
        hasAccountFitLoadingCompanies;

      return isProcessing ? 3000 : false;
    }
    case "email-sequence": {
      const steps = getWizardSteps(campaign);
      const isEmailVideoGenerationPending =
        steps.emails?.emailSequences?.some((item) =>
          item.emails.some(
            (email) => email.video?.status === videoJobStatus.Values.PROCESSING,
          ),
        ) || false;
      const isVideoPreviewPending = isStepLoading(campaign, "video.preview");
      const isEmailGenerationPending = isStepLoading(campaign, "emails");

      const isProcessing =
        isEmailVideoGenerationPending ||
        isVideoPreviewPending ||
        isEmailGenerationPending;

      return isProcessing ? 5000 : false;
    }
    case "email-testing": {
      const steps = getWizardSteps(campaign);
      const previewItems = steps.abTesting?.preview || {};

      const isAbTestingPending = Object.values(previewItems).some((item) => {
        if (typeof item === "object") {
          return Object.values(item).some(
            (subItem) =>
              subItem &&
              typeof subItem === "object" &&
              "status" in subItem &&
              subItem.status === genericStatus.Values.Loading,
          );
        }
        return (
          item &&
          typeof item === "object" &&
          "status" in item &&
          item.status === genericStatus.Values.Loading
        );
      });

      return isAbTestingPending ? 5000 : false;
    }
    case "video-emails": {
      const isVideoLandingPagePreviewPending = isStepLoading(
        campaign,
        "video.preview",
      );
      return isVideoLandingPagePreviewPending ? 5000 : false;
    }
    default:
      return false;
  }
};

export function CampaignCreationProvider({
  children,
  campaignId,
}: CampaignCreationProviderProps) {
  const { stepName } = useParams();
  const router = useRouter();
  const isSubmittingRef = useRef(false);
  const submitFormFnRef = useRef<(() => Promise<boolean>) | null>(null);
  const isFormDirtyRef = useRef(false);
  const user = useUser();

  const [campaignRefetchInterval, setCampaignRefetchInterval] = useState<
    number | false
  >(false);

  const {
    data: campaign,
    isLoading: isCampaignLoading,
    error: campaignError,
    refetch: refetchCampaign,
  } = useQuery({
    ...campaignApi.single(campaignId!),
    enabled: !!campaignId,
    refetchInterval: campaignRefetchInterval,
    staleTime: 0,
    gcTime: 0,
  });
  const {
    data: companyDetail,
    isLoading: isCompanyDetailLoading,
    error: companyDetailError,
  } = useQuery({
    ...companyDetailApi.single,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const {
    data: sellerPersonas,
    isLoading: isSellerPersonasLoading,
    error: sellerPersonasError,
  } = useQuery({
    ...sellerPersonaApi.all,
    staleTime: 60000, // 1 minute stale time
    refetchInterval: false, // Disable automatic refetching
  });
  const { data: linkedInUserAccounts } = useQuery({
    ...linkedinApi.getUser(
      user?.user?.id,
      user?.user?.app_metadata?.current_workspace_id,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
    staleTime: 5 * 60 * 1000,
  });
  const { data: linkedInCampaigns } = useQuery({
    ...linkedinApi.getCampaigns(
      user?.user?.id,
      user?.user?.app_metadata?.current_workspace_id,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
    refetchInterval: 300000,
    refetchIntervalInBackground: true,
    refetchOnWindowFocus: true,
  });

  const { refetch: refetchSubscription } = useQuery(subscriptionApi.current);

  const prevAccountFitStatusRef = useRef<string | null>(null);
  const prevHasLoadingCompaniesRef = useRef<boolean | null>(null);

  useEffect(() => {
    if (campaignId) {
      refetchCampaign();
    }
  }, [campaignId, refetchCampaign]);

  useEffect(() => {
    if (!campaign) {
      return;
    }

    setCampaignRefetchInterval(
      getCampaignRefetchInterval(campaign, stepName as CampaignStep),
    );
  }, [campaign, stepName]);

  useEffect(() => {
    if (!campaign) {
      return;
    }

    const steps = getWizardSteps(campaign);
    const currentAccountFitStatus = steps.accountFitAnalysis?.status ?? null;
    const accountFitCompanies = steps.accountFitAnalysis?.companies || [];
    const currentHasLoadingCompanies = accountFitCompanies.some(
      (company) =>
        // @ts-ignore - We know account_fit_analysis can exist in company objects
        company?.account_fit_analysis?.status === genericStatus.Values.Loading,
    );

    if (
      (prevAccountFitStatusRef.current === genericStatus.Values.Loading &&
        currentAccountFitStatus !== genericStatus.Values.Loading) ||
      (prevHasLoadingCompaniesRef.current === true &&
        !currentHasLoadingCompanies)
    ) {
      refetchSubscription();
    }

    prevAccountFitStatusRef.current = currentAccountFitStatus;
    prevHasLoadingCompaniesRef.current = currentHasLoadingCompanies;
  }, [campaign, refetchSubscription]);

  const editableCampaignSteps = {
    email: [
      "campaign",
      "campaign-offer",
      "account-search-analysis",
      "lead-search",
      "sender-personas",
      "video-emails",
      "email-qa",
      "email-testing",
      "email-sequence",
      "response-handling",
      "launch-campaign",
    ],
    linkedin: [
      "campaign",
      "campaign-offer",
      "lead-search",
      "sender-personas",
      "ab-testing",
      "response-handling",
      "linkedin-sequence",
      "launch-campaign",
    ],
  };

  let isViewOnly;
  if (campaign && campaign.type == "LinkedIn") {
    const linkedinCampaignStatus = (linkedInCampaigns?.campaigns || []).find(
      (camp) => camp.reachPilotCampaignId == campaign.id,
    );
    // Check if current step is editable even for launched campaigns
    const isEditableStep = editableCampaignSteps.linkedin.includes(stepName);
    isViewOnly =
      !user.canEdit ||
      !linkedInCampaigns ||
      (!isEditableStep &&
        linkedinCampaignStatus?.status &&
        linkedinCampaignStatus.status !== LinkedInCampaignStatus.DRAFT);
  } else {
    // Check if current step is editable even for launched campaigns
    const isEditableStep = editableCampaignSteps.email.includes(stepName);
    isViewOnly =
      !user.canEdit ||
      !campaign ||
      (!isEditableStep && campaign.status !== campaignStatus.Values.Draft);
  }

  // TEMPORARY FIX: Force enable editing for debugging
  // Remove this after fixing the root cause
  // const isViewOnlyOverride = false;

  const {
    mutateAsync: updateCampaign,
    isPending: isUpdatingCampaign,
    error: updateCampaignError,
  } = useUpdateCampaign();
  const {
    mutate: generateEmailSequences,
    isPending: isGeneratingEmailSequences,
  } = useGenerateEmailSequences();
  const {
    mutateAsync: generateVideoPreview,
    isPending: isGeneratingVideoPreview,
  } = useGenerateVideoPreview();
  const {
    mutateAsync: generateAccountFitAnalysis,
    isPending: isGeneratingAccountFitAnalysis,
  } = useGenerateAccountFitAnalysis();
  const {
    mutateAsync: generateLeadFitAnalysis,
    isPending: isGeneratingLeadFitAnalysis,
  } = useGenerateLeadFitAnalysis();
  const { mutateAsync: generateTestEmail, isPending: isGeneratingTestEmail } =
    useGenerateTestEmail();
  const { mutateAsync: launchCampaign, isPending: isLaunchingCampaign } =
    useLaunchCampaign();
  const {
    mutateAsync: updateCampaignSellerPersonas,
    isPending: isUpdatingCampaignSellerPersonas,
  } = useUpdateCampaignSellerPersonas();
  const { mutateAsync: searchLeads, isPending: isSearchingLeads } =
    useSearchLeads();
  const { mutateAsync: updateCampaignMetadataField } =
    useUpdateCampaignMetadataField();
  const { mutateAsync: generateLinkedInCampaign } =
    useGenerateLinkedInCampaign();

  const registerSubmitForm = (submitFn: () => Promise<boolean>) => {
    submitFormFnRef.current = submitFn;
  };

  const markFormAsDirty = () => {
    isFormDirtyRef.current = true;
  };

  const markFormAsClean = () => {
    isFormDirtyRef.current = false;
  };

  const isFormDirty = () => {
    return isFormDirtyRef.current;
  };

  const getStepInfo = () => {
    const currentStep = (stepName as CampaignStep | undefined) || "campaign";
    const stepHrefs = getCampaignSteps(
      campaign!.type,
      campaign!.is_freeform_campaign,
    ).map((step) => step.href);

    return { currentStep, stepHrefs };
  };

  const updateCampaignWithVisitedStep = async (stepHref: string) => {
    if (!campaign) {
      return;
    }

    const updateMetadataInBackground = async () => {
      try {
        // Check if visitedSteps needs updating
        if (!campaign?.metadata?.wizard?.visitedSteps.includes(stepHref)) {
          const updatedVisitedSteps = [
            ...campaign?.metadata.wizard.visitedSteps,
            stepHref,
          ];

          await updateCampaignMetadataField({
            campaignId: campaign.id,
            field: "wizard.visitedSteps",
            value: updatedVisitedSteps,
          });
        }

        // Check if lastVisitedStep needs updating
        if (campaign?.metadata?.wizard?.lastVisitedStep !== stepHref) {
          await updateCampaignMetadataField({
            campaignId: campaign.id,
            field: "wizard.lastVisitedStep",
            value: stepHref,
          });
        }
      } catch (_error) {
        // Silently handle errors - metadata update is not critical for navigation
      }
    };

    updateMetadataInBackground();
  };

  const validateFormBeforeNavigation = async () => {
    // Only validate and save if the form is dirty
    if (submitFormFnRef.current && isFormDirty()) {
      try {
        const isValid = await submitFormFnRef.current();
        if (!isValid) {
          return false;
        }
        // Mark form as clean after successful save
        markFormAsClean();
      } catch (_error) {
        return false;
      }
    }
    return true;
  };

  const goToNextStep = async () => {
    if (!campaign || isSubmittingRef.current) {
      return;
    }

    const { currentStep, stepHrefs } = getStepInfo();
    const currentIndex = stepHrefs.indexOf(currentStep);
    const nextIndex = currentIndex + 1;

    if (nextIndex >= stepHrefs.length) {
      return;
    }

    if (isViewOnly) {
      router.push(`/campaigns/${campaign.id}/${stepHrefs[nextIndex]}`);
      return;
    }

    isSubmittingRef.current = true;

    try {
      const isValid = await validateFormBeforeNavigation();
      if (!isValid) {
        return;
      }

      await updateCampaignWithVisitedStep(stepHrefs[nextIndex]);
      router.push(`/campaigns/${campaign.id}/${stepHrefs[nextIndex]}`);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const onClickSaveAsDraft = async () => {
    isSubmittingRef.current = true;
    let formSubmitSuccess = false;
    let updatedCampaign: CampaignRow | null = null;

    try {
      if (submitFormFnRef.current) {
        try {
          const isValid = await submitFormFnRef.current();
          formSubmitSuccess = isValid;
          await new Promise((resolve) => setTimeout(resolve, 100));
        } catch (_error) {
          // Error handled by the form submission process
        }
      }

      if (campaign && !formSubmitSuccess) {
        const currentOffer = JSON.parse(JSON.stringify(campaign.offer));

        updatedCampaign = await updateCampaign({
          id: campaign.id,
          offer: currentOffer,
          status: campaign.status, // Preserve current status instead of forcing Draft
        });
      } else if (campaign && campaign.status !== campaignStatus.Values.Draft) {
        updatedCampaign = await updateCampaign({
          id: campaign.id,
          status: campaign.status, // Preserve current status
        });
      }
      let campaignData = updatedCampaign || campaign;
      if (formSubmitSuccess && campaign) {
        const refetchedCampaign = await refetchCampaign();
        if (refetchedCampaign.data) {
          campaignData = refetchedCampaign.data;
        }
      }
      if (
        campaignData &&
        campaignData.type.toLowerCase().includes("linkedin")
      ) {
        const body = {
          campaignName: campaignData.name,
          liEmail:
            campaignData.seller_personas?.[0]?.linkedin_accounts?.[0]?.email ||
            "",
          type:
            campaignData.seller_personas?.[0]?.linkedin_accounts?.[0]
              ?.linkedin_account_type || "custom",
          prospects: [],
          sending_schedule:
            campaignData.sending_schedule?.map((day) => day as Weekday) || [],
          current_workspace_id:
            user?.user?.app_metadata?.current_workspace_id || "",
          isDraftCampaign: true,
          reachPilotCampaignId: campaignData.id,
          total_recipients: campaignData.lead_count || 0,
          workflowId:
            campaignData?.metadata?.wizard?.steps?.linkedinsequence
              ?.workflowId || "",
        };

        await generateLinkedInCampaign(body);
      }
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const onClickLaunchCampaign = async (params: {
    campaignId: string;
    searchParams?: URLSearchParams;
  }) => {
    if (!campaign) {
      return;
    }

    await launchCampaign(params);
  };

  const goToPreviousStep = async () => {
    if (!campaign || isSubmittingRef.current) {
      return;
    }

    const { currentStep, stepHrefs } = getStepInfo();
    const currentIndex = stepHrefs.indexOf(currentStep);
    const prevIndex = Math.max(0, currentIndex - 1);

    if (currentIndex <= 0) {
      return;
    }

    if (isViewOnly) {
      router.push(`/campaigns/${campaign.id}/${stepHrefs[prevIndex]}`);
      return;
    }

    isSubmittingRef.current = true;

    try {
      const isValid = await validateFormBeforeNavigation();
      if (!isValid) {
        return;
      }

      await updateCampaignWithVisitedStep(stepHrefs[prevIndex]);
      router.push(`/campaigns/${campaign.id}/${stepHrefs[prevIndex]}`);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const goToStep = async (stepHref: CampaignStep) => {
    if (!campaign || isSubmittingRef.current) {
      return;
    }

    const { currentStep, stepHrefs } = getStepInfo();

    if (!stepHrefs.includes(stepHref) || currentStep === stepHref) {
      return;
    }

    if (isViewOnly) {
      router.push(`/campaigns/${campaign.id}/${stepHref}`);
      return;
    }

    isSubmittingRef.current = true;

    try {
      const isValid = await validateFormBeforeNavigation();
      if (!isValid) {
        return;
      }

      await updateCampaignWithVisitedStep(stepHref);

      router.push(`/campaigns/${campaign.id}/${stepHref}`);
    } finally {
      isSubmittingRef.current = false;
    }
  };

  const resetVisitedSteps = async () => {
    if (!campaign) {
      return;
    }

    const updateMetadataInBackground = async () => {
      try {
        await updateCampaignMetadataField({
          campaignId: campaign.id,
          field: "wizard.visitedSteps",
          value: ["campaign"],
        });
      } catch (_error) {
        // Silently handle errors - metadata update is not critical
      }
    };

    updateMetadataInBackground();
  };

  const onClickGenerateEmailSequences = async () => {
    if (!campaign) {
      return;
    }

    generateEmailSequences(campaign.id);
  };

  const onClickGenerateVideoPreview = async (
    body: GenerateVideoPreviewBody,
  ) => {
    if (!campaign) {
      return;
    }

    await generateVideoPreview({
      campaignId: campaign.id,
      add_video_to_emails: body.add_video_to_emails,
      intro_video_url: body.intro_video_url,
      pitch_video_url: body.pitch_video_url,
      video_landing_page_id: body.video_landing_page_id,
    });
  };

  const onClickGenerateAccountFitAnalysis = async (
    body: GenerateAccountFitAnalysisBody,
  ) => {
    if (!campaign) {
      return;
    }

    const result = await generateAccountFitAnalysis({
      campaignId: campaign.id,
      ...body,
    });

    return result;
  };

  const onClickGenerateLeadFitAnalysis = async (values: {
    signals: string[];
    leadsCount?: string;
  }) => {
    if (!campaign) {
      return;
    }

    await generateLeadFitAnalysis({
      campaignId: campaign.id,
      signals: values.signals,
      leadsCount: values.leadsCount || "50",
    });
  };

  const onClickGenerateTestEmail = async (body: GenerateTestEmailBody) => {
    if (!campaign) {
      return;
    }

    await generateTestEmail({
      campaignId: campaign.id,
      ...body,
    });
  };

  const onUpdateCampaignSellerPersonas = async (sellerPersonas: string[]) => {
    if (!campaign) {
      return;
    }

    await updateCampaignSellerPersonas({
      campaignId: campaign.id,
      sellerPersonas: sellerPersonas.map((id) => ({
        seller_persona_id: id,
      })),
    });
  };

  const onClickSearchLeads = async (body: GenerateBuyerPersonasBody) => {
    if (!campaign) {
      return;
    }

    await searchLeads({
      campaignId: campaign.id,
      ...body,
    });
  };

  const isLoading =
    isCampaignLoading || isCompanyDetailLoading || isSellerPersonasLoading;

  let contextValue: CampaignCreationContextType | undefined;
  if (!isLoading && campaign && companyDetail && sellerPersonas) {
    contextValue = {
      wizard: {
        currentStep: (stepName as string | undefined) || "campaign",
        visitedSteps: campaign.metadata.wizard.visitedSteps,
        goToNextStep,
        goToPreviousStep,
        goToStep,
        resetVisitedSteps,
      },
      _formHandler: {
        registerSubmitForm,
        markFormAsDirty,
        markFormAsClean,
        isFormDirty,
      },
      data: {
        campaign: campaign,
        companyDetail,
        sellerPersonas,
        linkedInUsers: linkedInUserAccounts?.user?.linkedIns ?? [],
      },
      state: {
        isViewOnly,
      },
      mutations: {
        generateEmailSequences: onClickGenerateEmailSequences,
        generateVideoPreview: onClickGenerateVideoPreview,
        generateAccountFitAnalysis: onClickGenerateAccountFitAnalysis,
        updateCampaign,
        generateLeadFitAnalysis: onClickGenerateLeadFitAnalysis,
        generateTestEmail: onClickGenerateTestEmail,
        launchCampaign: onClickLaunchCampaign,
        updateCampaignSellerPersonas: onUpdateCampaignSellerPersonas,
        searchLeads: onClickSearchLeads,
        onClickSaveAsDraft,
        validateFormBeforeNavigation,
        updateCampaignMetadataField,
      },
      loaders: {
        isUpdatingCampaign: isUpdatingCampaign || isLaunchingCampaign,
        isGeneratingEmailSequences:
          isGeneratingEmailSequences || isStepLoading(campaign, "emails"),
        isGeneratingVideoPreview:
          isGeneratingVideoPreview || isStepLoading(campaign, "video.preview"),
        isGeneratingAccountFitAnalysis,
        isGeneratingLeadFitAnalysis,
        isUpdatingCampaignSellerPersonas,
        isGoingToNextStep: isUpdatingCampaign,
        isGoingToPreviousStep: isUpdatingCampaign,
        isGeneratingTestEmail: (testEmailPromptId: string) => {
          const steps = getWizardSteps(campaign);
          return (
            isGeneratingTestEmail ||
            steps.abTesting?.preview?.[testEmailPromptId]?.status ===
              genericStatus.Values.Loading
          );
        },
        isLaunchingCampaign,
        isSearchingLeads:
          isSearchingLeads || isStepLoading(campaign, "buyerPersonas"),
      },
      errors: {
        campaignUpdate: updateCampaignError?.message,
      },
    } satisfies CampaignCreationContextType;
  }

  return (
    <CampaignCreationContext.Provider value={contextValue}>
      {isLoading ? (
        <div className="flex min-h-[calc(100vh-70px)] w-full items-center justify-center">
          <div className="flex flex-col items-center gap-2">
            <Spinner />
            Loading campaign data...
          </div>
        </div>
      ) : campaignError || companyDetailError || sellerPersonasError ? (
        <div className="p-8 text-red-500">
          Error loading campaign data. Please try again.
        </div>
      ) : (
        <div className="max-h-[calc(100vh-70px)] w-full overflow-y-auto">
          {children}
        </div>
      )}
    </CampaignCreationContext.Provider>
  );
}

type UseCampaignCreationContextOptions = {
  strictCampaign?: boolean;
};

export function useCampaignCreationContext<
  T extends boolean | undefined = undefined,
>(
  options?: UseCampaignCreationContextOptions & { strictCampaign?: T },
): T extends false
  ? CampaignCreationContextType | undefined
  : CampaignCreationContextType {
  const context = useContext(CampaignCreationContext);
  if (!context && (options === undefined || options.strictCampaign !== false)) {
    throw new Error(
      "useCampaignCreationContext must be used within a CampaignCreationProvider",
    );
  }
  return context as T extends false
    ? CampaignCreationContextType | undefined
    : CampaignCreationContextType;
}

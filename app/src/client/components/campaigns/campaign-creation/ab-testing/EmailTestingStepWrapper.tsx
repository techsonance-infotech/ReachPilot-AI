"use client";

import { useState, useEffect, useMemo, useCallback, useRef } from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from "@/client/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/client/components/ui/dropdown-menu";
import {
  Plus,
  Settings,
  Check,
  X,
  HelpCircle,
  Info,
  Sparkles,
  Mail,
  MessageSquare,
  Target,
  FileText,
  Wand2,
} from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import Loader from "@/client/components/Loader";
import { EmailPromptCard } from "./EmailPromptCard";
import { CampaignCreationHeader } from "../CampaignCreationHeader";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { useQuery } from "@tanstack/react-query";
import { useQueryClient } from "@tanstack/react-query";
import {
  useGenerateTestEmail,
  useAddTestEmailPrompts,
  useDeleteTestEmail,
  useUpdateTestEmail,
  useGenerateBulkTestEmails,
} from "@/client/api/mutations/email-test-prompts";
import { useUpdateCampaignPrompts } from "@/client/api/mutations/campaign";
import toast from "react-hot-toast";
import {
  emailPromptsType,
  genericStatus,
  EnabledEmailPromptIds,
  campaignType,
} from "@instasdr/db";
import { CampaignRowWithRelationships } from "@/common/models/api/campaigns/relationships";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Formik, Form, Field } from "formik";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import {
  sortAbTestingEmails,
  TestEmails,
} from "@/client/utils/abTestingEmails";
import { featureCheckApi } from "@/client/api/query-keys/featureCheck";
import { useCreditCheckModal } from "@/client/components/modals/credit-check/hooks/useCreditCheckModal";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";
import { ABTestingDummyDataAlert } from "./ABTestingDummyDataAlert";
import { TriggerCampaignDummyDataAlert } from "../trigger/TriggerCampaignDummyDataAlert";
import { SmartVariableDropdown } from "../steps/shared/url/SmartVariableDropdown";
import { isLinkedInCampaignType, EmailPromptCardRow } from "@instasdr/db";

const DEFAULT_PROMPTS = {
  send_email_1: {
    subject: `{recipient_first_name}, {solution1} for your {challenge1} challenges`,
    body: `Write a concise initial cold email to {recipient_first_name} who works as {recipient_title} at {recipient_company}. Keep it under 120 words.

Key points:
- Start with a brief, relevant observation about their role or {challenge1}
- Quickly explain how {solution1} addresses {challenge1}
- Include one compelling proof point: {campaign_social_proof1}
- Mention the value of {tantalizing_offer1}

Style:
- 2-3 very short paragraphs
- Direct and conversational
- No jargon or buzzwords
- Focus on their needs

Note: Signature and CTA are automatically added - do not include them in your prompt.`,
  },
  send_email_2: {
    subject: `Follow-up: {solution2} for {recipient_first_name}`,
    body: `Write a short first follow-up email to {recipient_first_name}. Keep it under 100 words.

Key points:
- Quick reference to previous email about {challenge2}
- One new valuable insight for their role as {recipient_title}
- Show how {solution2} delivers results: {campaign_social_proof2}
- Highlight {tantalizing_offer2}

Style:
- 2 short paragraphs maximum
- Friendly and helpful
- No pressure

Note: Signature and CTA are automatically added - do not include them in your prompt.`,
  },
  send_email_3: {
    subject: `{recipient_first_name}, final thoughts on {challenge3}`,
    body: `Write a brief second follow-up email to {recipient_first_name}. Keep it under 80 words.

Key points:
- Share one quick tip or insight related to {challenge3}
- Mention how {solution3} connects to their role at {recipient_company}
- Include proof point: {campaign_social_proof3}
- Reference {tantalizing_offer3}

Style:
- 1-2 very short paragraphs
- Value-focused
- No pressure

Note: Signature and CTA are automatically added - do not include them in your prompt.`,
  },
  send_email_4: {
    subject: `{recipient_first_name}, closing the loop`,
    body: `Write a short, courteous final email to {recipient_first_name}. Keep it under 60 words.

Key points:
- Brief mention this is our last message
- Leave door open for future contact
- Optional reference to {solution4} or {tantalizing_offer4}

Style:
- Single short paragraph
- Friendly and professional
- Zero pressure

Note: Signature and CTA are automatically added - do not include them in your prompt.`,
  },
};

// Define types
type EmailType =
  | "send_email_1"
  | "send_email_2"
  | "send_email_3"
  | "send_email_4";

// Type for UI display purposes only
type DisplayEmailType =
  | EmailType
  | "all_emails"
  | "all_enabled"
  | "all_disabled";

type DisplayType = "regular" | "video";

const emailDisplayTypeOptions = [
  {
    label: "Regular Emails",
    value: "regular",
  },
  {
    label: "Video Emails",
    value: "video",
  },
];
const linkedInDisplayTypeOptions = [
  {
    label: "Regular Messages",
    value: "regular",
  },
];

// Define BuyerPersona interface for better type checking
interface BuyerPersona {
  persona_name?: string;
  job_titles?: string[];
  company_name?: string;
  leads?: {
    people: {
      first_name?: string;
      last_name?: string;
      name?: string;
      title?: string;
      organization?: {
        name?: string;
      };
      employment_history?: Array<{
        organization_name?: string;
      }>;
    }[];
  };
}

// Function to create dynamic schema with name validation
const createCustomPromptSchema = (
  _testEmailsList: PromptData[],
  _editingId?: string,
) =>
  z.object({
    name: z.string().default(""),
    description: z.string().optional(),
    subject_prompt: z.string().min(1, "Subject prompt is required"),
    body_prompt: z.string().min(1, "Body prompt is required"),
    email_prompt_type: z.enum(
      ["send_email_1", "send_email_2", "send_email_3", "send_email_4"],
      {
        required_error: "Email type is required",
      },
    ),
    use_literal_template: z.boolean().default(false),
  });

type CustomPromptFormValues = z.infer<
  ReturnType<typeof createCustomPromptSchema>
>;

type PromptData = {
  id: string;
  name: string;
  description?: string | null;
  email_prompt_type: string | null;
  subject_prompt?: string | null;
  body_prompt?: string | null;
  video_subject_prompt?: string | null;
  video_body_prompt?: string | null;
  use_literal_template?: boolean;
};

interface RefillData extends PromptData {
  id: string;
}

// Helper function to create email type mapping from selection
function createEmailTypeMapping(
  testEmailsList: PromptData[],
  selectedPromptIds: string[],
): EnabledEmailPromptIds {
  return {
    initial_email: testEmailsList
      .filter(
        (p) =>
          p.email_prompt_type === "send_email_1" &&
          selectedPromptIds.includes(p.id),
      )
      .map((p) => p.id),
    first_follow_up: testEmailsList
      .filter(
        (p) =>
          p.email_prompt_type === "send_email_2" &&
          selectedPromptIds.includes(p.id),
      )
      .map((p) => p.id),
    second_follow_up: testEmailsList
      .filter(
        (p) =>
          p.email_prompt_type === "send_email_3" &&
          selectedPromptIds.includes(p.id),
      )
      .map((p) => p.id),
    good_bye_email: testEmailsList
      .filter(
        (p) =>
          p.email_prompt_type === "send_email_4" &&
          selectedPromptIds.includes(p.id),
      )
      .map((p) => p.id),
  };
}

// Helper function to check if email type action should be disabled
function isEmailTypeActionDisabled(
  emailType: string,
  testEmailsList: PromptData[],
  selectedPromptIds: string[],
  isViewOnly: boolean,
  actionType: "enable" | "disable",
): boolean {
  if (isViewOnly) {
    return true;
  }

  const emailTypePrompts = testEmailsList.filter(
    (p) => p.email_prompt_type === emailType,
  );

  if (emailTypePrompts.length === 0) {
    return true;
  }

  if (actionType === "enable") {
    return emailTypePrompts.every((prompt) =>
      selectedPromptIds.includes(prompt.id),
    );
  } else {
    return emailTypePrompts.every(
      (prompt) => !selectedPromptIds.includes(prompt.id),
    );
  }
}

export function EmailTestingStepWrapper() {
  const {
    data: { campaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const queryClient = useQueryClient();
  const isLinkedInCampaign = isLinkedInCampaignType(campaign.type);

  const showDummyDataAlert =
    campaign.type === campaignType.Values["LinkedIn Basic Search"] ||
    campaign.type === campaignType.Values["LinkedIn Sales Navigator"] ||
    campaign.type === campaignType.Values["LinkedIn CSV Upload"] ||
    campaign.type === campaignType.Values["LinkedIn Post Engagement"];

  // Move buyerPersonas into useMemo with proper typing
  const buyerPersonas = useMemo<BuyerPersona[]>(() => {
    return (
      (campaign?.offer?.[0] as { buyer_personas?: BuyerPersona[] })
        ?.buyer_personas || []
    );
  }, [campaign?.offer]);

  const [selectedPromptIds, setSelectedPromptIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState("all");
  const [activeEmailType, setActiveEmailType] =
    useState<DisplayEmailType>("send_email_1");
  const [activeDisplayType, setActiveDisplayType] =
    useState<DisplayType>("regular");
  const [selectedPersona, setSelectedPersona] = useState<string>("");
  const [createPromptOpen, setCreatePromptOpen] = useState(false);
  const [editCustomPrompt, setEditCustomPrompt] = useState(false);
  const [refillData, setRefillData] = useState<RefillData | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [showPromptEditDialog, setShowPromptEditDialog] = useState(false);

  // Dropdown menu state
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [generationStatus, setGenerationStatus] = useState<
    Record<string, boolean>
  >({});

  // Perplexity enhancement state
  const [enhanceWithPerplexity, setEnhanceWithPerplexity] = useState(true);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const cardsPerPage = 9;
  const [updatingAllCards, setUpdatingAllCards] = useState(false);
  const [processingPromptIds, setProcessingPromptIds] = useState<string[]>([]);

  // State for tracking sequential processing
  const [waitingPromptIds, setWaitingPromptIds] = useState<string[]>([]);

  // State for tracking initial bulk generation
  const [isInitialBulkGenerating, setIsInitialBulkGenerating] = useState(false);

  // State for tracking prompts in update queue
  const [isUpdateButtonClicked, setIsUpdateButtonClicked] = useState(false);
  const [updateQueuePromptIds, setUpdateQueuePromptIds] = useState<string[]>(
    [],
  );

  // Extract personas from buyer personas
  const personaOptions = useMemo(() => {
    const personas: string[] = [];

    // Use campaignCompany.buyer_personas instead of buyerPersonas
    (buyerPersonas || []).forEach((persona) => {
      const personaName = persona.persona_name || "Unnamed Persona";
      if (!personas.includes(personaName)) {
        personas.push(personaName);
      }
    });

    return personas;
  }, [buyerPersonas]);

  const displayTypeOptions = isLinkedInCampaign
    ? linkedInDisplayTypeOptions
    : emailDisplayTypeOptions;

  // Feature check for campaign creation
  const {
    data: campaignCreationFeatureAccess,
    refetch: refetchCampaignCreationFeatureAccess,
  } = useQuery(featureCheckApi.check(["abTest"]));
  const { open: openModal } = useCreditCheckModal({
    ...campaignCreationFeatureAccess,
  });

  // Confirmation modals for actions
  const confirmationModal = useConfirmationModal();

  // Initialize selected persona if available
  useEffect(() => {
    if (personaOptions.length > 0 && !selectedPersona) {
      setSelectedPersona(personaOptions[0]);
    }
  }, [personaOptions, selectedPersona]);

  // Get saved selected prompts from campaign metadata if they exist - use useMemo to avoid dependency issues
  const savedSelectedPrompts = useMemo(() => {
    if (campaign?.enabled_prompt_ids) {
      // Convert the structured object back to a flat array of IDs for UI selection
      const allSelectedIds: string[] = [
        ...(campaign.enabled_prompt_ids.initial_email ?? []),
        ...(campaign.enabled_prompt_ids.first_follow_up ?? []),
        ...(campaign.enabled_prompt_ids.second_follow_up ?? []),
        ...(campaign.enabled_prompt_ids.good_bye_email ?? []),
      ];
      return allSelectedIds;
    }
    return [];
  }, [campaign?.enabled_prompt_ids]);

  // Initialize selected prompts from saved values
  useEffect(() => {
    if (savedSelectedPrompts.length > 0) {
      setSelectedPromptIds(savedSelectedPrompts);
    }
  }, [savedSelectedPrompts]);

  // Reset initial bulk generation state when preview data becomes available
  useEffect(() => {
    const hasAnyPreviewEmails =
      Object.keys(campaign?.metadata?.wizard?.steps?.abTesting?.preview ?? {})
        .length > 0;

    if (hasAnyPreviewEmails && isInitialBulkGenerating) {
      setIsInitialBulkGenerating(false);
    }
  }, [
    campaign?.metadata?.wizard?.steps?.abTesting?.preview,
    isInitialBulkGenerating,
  ]);

  // Fetch email test prompts data
  const {
    data: testEmailsList = [],
    isLoading: isTestEmailsListLoading,
    refetch: refetchEmailPrompts,
    dataUpdatedAt: testEmailsListUpdatedAt,
  } = useQuery({
    ...campaignApi.single(campaign!.id)._ctx.emailPrompts(),
  });

  // Combined refetch function
  const refetch = useCallback(async () => {
    await refetchEmailPrompts();
    // Also refresh the campaign data to get updated metadata with loading states
    await queryClient.refetchQueries({
      queryKey: campaignApi.single(campaign.id).queryKey,
      exact: true,
    });
  }, [refetchEmailPrompts, queryClient, campaign.id]);

  // Function to call the GET endpoint after mutation
  const callGetEndpoint = useCallback(async () => {
    try {
      // Call the same GET endpoint that's called in CampaignOfferStep
      await queryClient.refetchQueries({
        queryKey: campaignApi.single(campaign.id).queryKey,
        exact: true,
      });
    } catch (_error) {
      // Silently handle error - the mutation will still work
    }
  }, [queryClient, campaign.id]);

  // Use campaign company from campaign object or from the separate query
  const campaignCompany = useMemo(() => {
    return campaign?.campaign_company || campaign?.campaign_company;
  }, [campaign?.campaign_company]);

  // Add custom prompt mutation
  const { mutateAsync: addEmailTest } = useAddTestEmailPrompts();

  // Test email mutation
  const { mutateAsync: testEmailPromptData } = useGenerateTestEmail();

  // Update campaign mutation to save selected prompts
  const { mutateAsync: updateCampaign, isPending: isEnablingTest } =
    useUpdateCampaignPrompts();

  const { mutateAsync: deleteEmailTest, isPending: isDeleting } =
    useDeleteTestEmail();

  const { mutateAsync: updateEmailTest } = useUpdateTestEmail();

  const { mutateAsync: generateBulkTestEmails } = useGenerateBulkTestEmails();

  // Select all email prompts by default when data is loaded - but only if no saved selections
  useEffect(() => {
    // Only proceed if testEmailsList is loaded and no prompts are selected yet
    if (testEmailsList?.length > 0 && selectedPromptIds.length === 0) {
      // Check if campaign has any saved prompt selections (including empty arrays)
      const hasSavedSelections =
        campaign?.enabled_prompt_ids &&
        (Array.isArray(campaign.enabled_prompt_ids.initial_email) ||
          Array.isArray(campaign.enabled_prompt_ids.first_follow_up) ||
          Array.isArray(campaign.enabled_prompt_ids.second_follow_up) ||
          Array.isArray(campaign.enabled_prompt_ids.good_bye_email));

      // Don't auto-select if there are saved selections
      if (!hasSavedSelections) {
        const allPromptIds = testEmailsList.map((prompt) => prompt.id);
        setSelectedPromptIds(allPromptIds);

        // Map prompt IDs to the right structure based on email type
        const emailTypeMapping: EnabledEmailPromptIds = {
          initial_email: testEmailsList
            .filter((prompt) => prompt.email_prompt_type === "send_email_1")
            .map((prompt) => prompt.id),
          first_follow_up: testEmailsList
            .filter((prompt) => prompt.email_prompt_type === "send_email_2")
            .map((prompt) => prompt.id),
          second_follow_up: testEmailsList
            .filter((prompt) => prompt.email_prompt_type === "send_email_3")
            .map((prompt) => prompt.id),
          good_bye_email: testEmailsList
            .filter((prompt) => prompt.email_prompt_type === "send_email_4")
            .map((prompt) => prompt.id),
        };

        // Save all selections to campaign
        updateCampaign({
          id: campaign.id,
          enabled_prompt_ids: emailTypeMapping,
        }).catch(() => {
          toast.error("Failed to save selection");
        });
      }
    }
  }, [
    testEmailsList,
    selectedPromptIds,
    updateCampaign,
    campaign?.id,
    campaign?.enabled_prompt_ids,
  ]);

  // Note: Removed getPreviewEmail function - now using data from email-prompts endpoint only

  useEffect(() => {
    const hasAnyPreviewEmails =
      Object.keys(campaign?.metadata?.wizard?.steps?.abTesting?.preview ?? {})
        .length > 0;

    if (
      !hasAnyPreviewEmails &&
      testEmailsList?.length > 0 &&
      selectedPersona &&
      !isViewOnly
    ) {
      const generateInitialBulkEmails = async () => {
        try {
          // Set initial bulk generation state
          setIsInitialBulkGenerating(true);

          await generateBulkTestEmails({
            campaignId: campaign.id,
            job_title: selectedPersona,
            emailType: "send_email_1",
            enhanceWithPerplexity: true,
          });

          await callGetEndpoint();

          setUpdatingAllCards(true);
          // Set up polling to check status until all bulk generations are complete
          const pollInterval = 8000;
          const maxAttempts = 18;
          let attempts = 0;

          const pollForBulkCompletion = async () => {
            attempts++;
            // First invalidate the cache to ensure we get fresh data
            await queryClient.invalidateQueries({
              queryKey: campaignApi.single(campaign.id).queryKey,
              exact: true,
            });

            // Check if any bulk generated prompts are still loading
            const freshCampaign = queryClient.getQueryData<
              CampaignRowWithRelationships | undefined
            >(campaignApi.single(campaign.id).queryKey);

            const previewData =
              freshCampaign?.metadata?.wizard?.steps?.abTesting?.preview;
            const stillLoadingPrompts = Object.entries(previewData || {})
              .filter(
                ([, data]) => data?.status === genericStatus.Values.Loading,
              )
              .map(([promptId]) => promptId);

            if (stillLoadingPrompts.length > 0 && attempts < maxAttempts) {
              // Still loading, continue polling
              setTimeout(pollForBulkCompletion, pollInterval);
            } else {
              // All completed or reached max attempts
              // Bulk generation polling completed
              setIsInitialBulkGenerating(false);
              setUpdatingAllCards(false);
            }
          };

          // Start polling
          setTimeout(pollForBulkCompletion, pollInterval);
        } catch (_error) {
          // Don't show toast error here as this is background generation
          setIsInitialBulkGenerating(false);
          setUpdatingAllCards(false);
        }
      };

      generateInitialBulkEmails();
    }
  }, [
    campaign?.metadata?.wizard?.steps?.abTesting?.preview,
    testEmailsList?.length,
    selectedPersona,
    isViewOnly,
    campaign.id,
    generateBulkTestEmails,
    callGetEndpoint,
    queryClient,
    isInitialBulkGenerating,
  ]);

  useEffect(() => {
    if (errorMessage) {
      setTimeout(() => {
        const errorElement = document.querySelector("[data-error-message]");
        if (errorElement) {
          errorElement.scrollIntoView({
            behavior: "smooth",
            block: "start",
          });
        }
      }, 100);
    }
  }, [errorMessage]);

  // Handle test button click
  const handleTestPrompt = async (promptId: string) => {
    try {
      setProcessingPromptIds((prev) => [...prev, promptId]);

      // For API calls, ensure we're using a valid EmailType
      const apiEmailType =
        activeEmailType === "all_emails" ||
        activeEmailType === "all_enabled" ||
        activeEmailType === "all_disabled"
          ? "send_email_1" // Default to initial email type for these special filters
          : activeEmailType;

      await testEmailPromptData({
        campaignId: campaign.id,
        testPromptId: promptId,
        emailType: apiEmailType,
        job_title: selectedPersona,
        enhanceWithPerplexity,
      });

      // Set up polling to check status until it's no longer Loading
      const pollInterval = 8000; // 8 seconds
      const maxAttempts = 12; // 1.5 minute max polling time
      let attempts = 0;

      const pollForCompletion = async () => {
        attempts++;
        // First invalidate the cache to ensure we get fresh data
        await queryClient.invalidateQueries({
          queryKey: campaignApi.single(campaign.id).queryKey,
          exact: true,
        });

        // Check if the status is still Loading
        const freshCampaign = queryClient.getQueryData<
          CampaignRowWithRelationships | undefined
        >(campaignApi.single(campaign.id).queryKey);
        const previewData =
          freshCampaign?.metadata?.wizard?.steps?.abTesting?.preview?.[
            promptId
          ];

        if (
          previewData?.status === genericStatus.Values.Loading &&
          attempts < maxAttempts
        ) {
          // Still loading, continue polling
          setTimeout(pollForCompletion, pollInterval);
        } else {
          // Completed or reached max attempts, remove from processing list
          setProcessingPromptIds((prev) =>
            prev.filter((id) => id !== promptId),
          );
        }
      };

      // Start polling
      setTimeout(pollForCompletion, pollInterval);
    } catch (_error) {
      toast.error("Failed to generate test email. Please try again.");
      setProcessingPromptIds((prev) => prev.filter((id) => id !== promptId));
    }
  };

  // Handle updating all visible prompts
  const handleUpdateAllVisiblePrompts = async () => {
    try {
      setUpdatingAllCards(true);
      const visiblePrompts = getPaginatedPrompts();

      if (visiblePrompts.length === 0) {
        setUpdatingAllCards(false);
        return;
      }

      const BATCH_SIZE = 3;

      // Set initial UI state: all prompts are waiting
      setWaitingPromptIds(visiblePrompts.map((p) => p.id));
      setProcessingPromptIds([]);

      // Process all prompts with a rolling queue system
      const processPrompt = async (
        prompt: EmailPromptCardRow,
        _index: number,
      ) => {
        if (isViewOnly) {
          return;
        }

        try {
          const apiEmailType =
            activeEmailType === "all_emails" ||
            activeEmailType === "all_enabled" ||
            activeEmailType === "all_disabled"
              ? (prompt.email_prompt_type as EmailType) // Use the prompt's own type
              : (activeEmailType as EmailType);

          await testEmailPromptData({
            campaignId: campaign.id,
            testPromptId: prompt.id,
            emailType: apiEmailType,
            job_title: selectedPersona,
            enhanceWithPerplexity,
          });

          setUpdateQueuePromptIds((prev) => [...prev, prompt.id]);

          await waitForPromptCompletion(prompt.id);

          // Remove from processing and waiting lists
          setProcessingPromptIds((prev) =>
            prev.filter((id) => id !== prompt.id),
          );
          setWaitingPromptIds((prev) => prev.filter((id) => id !== prompt.id));
        } catch (_error) {
          // Remove from processing and waiting lists even on error
          setProcessingPromptIds((prev) =>
            prev.filter((id) => id !== prompt.id),
          );
          setWaitingPromptIds((prev) => prev.filter((id) => id !== prompt.id));
        }
      };

      // Start processing prompts with a rolling queue
      let currentIndex = 0;
      const activePromises = new Set<Promise<void>>();

      const startNextPrompt = () => {
        if (
          currentIndex < visiblePrompts.length &&
          activePromises.size < BATCH_SIZE
        ) {
          const prompt = visiblePrompts[currentIndex];
          currentIndex++;

          // Add to processing list
          setProcessingPromptIds((prev) => [...prev, prompt.id]);

          // Remove from waiting list only
          setWaitingPromptIds((prev) => prev.filter((id) => id !== prompt.id));

          const promise = processPrompt(prompt, currentIndex - 1).finally(
            () => {
              activePromises.delete(promise);
              // Start next prompt immediately when one completes
              startNextPrompt();
            },
          );

          activePromises.add(promise);
        }
      };

      // Start the first batch
      for (let i = 0; i < Math.min(BATCH_SIZE, visiblePrompts.length); i++) {
        startNextPrompt();
      }

      // Wait for all prompts to complete
      await Promise.allSettled(Array.from(activePromises));

      // All done
      setWaitingPromptIds([]);
      setProcessingPromptIds([]);
      setUpdatingAllCards(false);
    } catch (_error) {
      toast.error("Failed to update all prompts. Please try again.");
      setUpdatingAllCards(false);
      setProcessingPromptIds([]);
      setWaitingPromptIds([]);
      setIsUpdateButtonClicked(false);
    }
  };

  // Handle opening the reset confirmation dialog
  const handleOpenResetDialog = () => {
    const visiblePrompts = getPaginatedPrompts();

    // Check if there are any cards that are waiting or processing
    const hasWaitingOrProcessingCards = visiblePrompts?.some((prompt) => {
      const previewData =
        campaign?.metadata?.wizard?.steps?.abTesting?.preview?.[prompt?.id];
      const isCardProcessing = processingPromptIds.includes(prompt.id);
      const isCardWaiting =
        waitingPromptIds.includes(prompt.id) ||
        (isUpdateButtonClicked && !updateQueuePromptIds.includes(prompt.id)) ||
        !previewData ||
        previewData?.status === genericStatus?.Values?.Loading;

      return isCardWaiting || isCardProcessing;
    });

    // Only show dialog if there are waiting or processing cards
    if (hasWaitingOrProcessingCards) {
      setShowPromptEditDialog(true);
    } else {
      // No waiting/processing cards, directly proceed with update
      handleResetConfirm();
    }
  };

  // Handle reset confirmation and update
  const handleResetConfirm = async () => {
    try {
      setIsUpdateButtonClicked(true);
      setUpdateQueuePromptIds([]);

      // Close the dialog
      setShowPromptEditDialog(false);

      // Call the original update function
      await handleUpdateAllVisiblePrompts();
    } catch (_error) {
      // Do nothing
    }
  };

  // Handle canceling reset dialog
  const handleCancelReset = () => {
    setShowPromptEditDialog(false);
  };

  // Centralized polling state to avoid multiple concurrent refetches
  const pollingStateRef = useRef<{
    isPolling: boolean;
    waitingPromptIds: Set<string>;
    resolvers: Map<string, () => void>;
    intervalId?: NodeJS.Timeout;
  }>({
    isPolling: false,
    waitingPromptIds: new Set(),
    resolvers: new Map(),
  });

  // Centralized polling function that refetches once and notifies all waiting prompts
  const startCentralizedPolling = useCallback(() => {
    if (pollingStateRef.current.isPolling) {
      return;
    }

    pollingStateRef.current.isPolling = true;
    const pollInterval = 8000; // 8 seconds
    const maxAttempts = 12; // 1.5 minute max polling time
    let attempts = 0;

    const poll = async () => {
      attempts++;

      // Refetch campaign data once for all waiting prompts
      await queryClient.refetchQueries({
        queryKey: campaignApi.single(campaign.id).queryKey,
        exact: true,
      });

      // Get fresh campaign data
      const freshCampaign = queryClient.getQueryData<
        CampaignRowWithRelationships | undefined
      >(campaignApi.single(campaign.id).queryKey);

      // Check which prompts are complete and resolve them
      const completedPromptIds: string[] = [];

      pollingStateRef.current.waitingPromptIds.forEach((promptId) => {
        const previewData =
          freshCampaign?.metadata?.wizard?.steps?.abTesting?.preview?.[
            promptId
          ];

        const isStillLoading =
          previewData?.status === genericStatus.Values.Loading;

        if (!isStillLoading || attempts >= maxAttempts) {
          completedPromptIds.push(promptId);
          const resolver = pollingStateRef.current.resolvers.get(promptId);
          if (resolver) {
            resolver();
            pollingStateRef.current.resolvers.delete(promptId);
          }
        }
      });

      // Remove completed prompts from waiting list
      completedPromptIds.forEach((promptId) => {
        pollingStateRef.current.waitingPromptIds.delete(promptId);
      });

      // Stop polling if no more prompts are waiting or max attempts reached
      if (
        pollingStateRef.current.waitingPromptIds.size === 0 ||
        attempts >= maxAttempts
      ) {
        pollingStateRef.current.isPolling = false;
        if (pollingStateRef.current.intervalId) {
          clearTimeout(pollingStateRef.current.intervalId);
          pollingStateRef.current.intervalId = undefined;
        }
        // Resolve any remaining prompts in case of timeout
        pollingStateRef.current.resolvers.forEach((resolver) => resolver());
        pollingStateRef.current.resolvers.clear();
        pollingStateRef.current.waitingPromptIds.clear();
      } else {
        // Continue polling
        pollingStateRef.current.intervalId = setTimeout(poll, pollInterval);
      }
    };

    // Start polling after initial delay
    pollingStateRef.current.intervalId = setTimeout(poll, pollInterval);
  }, [queryClient, campaign.id]);

  // Helper function to wait for a specific prompt to complete
  const waitForPromptCompletion = useCallback(
    async (promptId: string): Promise<void> => {
      return new Promise((resolve) => {
        // Add to waiting list and resolver map
        pollingStateRef.current.waitingPromptIds.add(promptId);
        pollingStateRef.current.resolvers.set(promptId, resolve);

        // Start centralized polling if not already running
        startCentralizedPolling();
      });
    },
    [startCentralizedPolling],
  );

  // Get filtered prompts based on active filters - memoized to avoid recalculation
  const getFilteredPrompts = useCallback(() => {
    return testEmailsList.filter((prompt) => {
      // First filter by prompt type (default/custom)
      const matchesPromptType =
        activeTab === "all"
          ? true
          : activeTab === "default"
            ? prompt.prompt_type === "default"
            : prompt.prompt_type === "custom";

      // Then filter by email type
      const matchesEmailType =
        activeEmailType === "all_emails"
          ? true
          : activeEmailType === "all_enabled"
            ? selectedPromptIds.includes(prompt.id)
            : activeEmailType === "all_disabled"
              ? !selectedPromptIds.includes(prompt.id)
              : prompt.email_prompt_type === activeEmailType;

      return matchesPromptType && matchesEmailType;
    });
  }, [testEmailsList, activeTab, activeEmailType, selectedPromptIds]);

  // Get paginated prompts
  const getPaginatedPrompts = () => {
    const filtered = getFilteredPrompts() as TestEmails;

    // Sort: custom prompts first, then default prompts, then by existing sort
    const sorted = sortAbTestingEmails(filtered).sort((a, b) => {
      if (a.prompt_type === "custom" && b.prompt_type !== "custom") {
        return -1;
      }
      if (a.prompt_type !== "custom" && b.prompt_type === "custom") {
        return 1;
      }
      return 0;
    });

    const startIndex = (currentPage - 1) * cardsPerPage;
    return sorted.slice(startIndex, startIndex + cardsPerPage);
  };

  // Calculate total pages
  const totalPages = useMemo(() => {
    const filtered = getFilteredPrompts();
    return Math.ceil(filtered.length / cardsPerPage);
  }, [cardsPerPage, getFilteredPrompts]);

  const handleUpdateAllPrompts = useCallback(
    ({
      activeTab,
      activeEmailType,
      activeDisplayType,
      selectedPersona,
      page,
    }: {
      activeTab: string;
      activeEmailType: string;
      activeDisplayType: string;
      selectedPersona: string;
      page: number;
    }) => {
      const filterKey = `${activeTab}-${activeEmailType}-${activeDisplayType}-${selectedPersona}-${page}`;

      // If the generation is already processed, don't do anything
      if (generationStatus[filterKey]) {
        return;
      }

      // Avoid processing the initial filter
      if (
        activeEmailType === "send_email_1" &&
        selectedPersona === personaOptions[0] &&
        activeDisplayType === "regular" &&
        page === 1
      ) {
        return;
      }

      // Don't auto-test in view-only mode or if already updating
      if (isViewOnly || updatingAllCards) {
        return;
      }

      // Immediately set all cards on the new page to loading state
      const newPagePrompts = getFilteredPrompts().slice(
        (page - 1) * cardsPerPage,
        page * cardsPerPage,
      );

      // Only proceed if there are cards to test on this page
      if (newPagePrompts.length === 0) {
        return;
      }

      const previewData = campaign?.metadata?.wizard?.steps?.abTesting?.preview;
      const allPromptsSuccessful = newPagePrompts.every((prompt) => {
        const promptPreviewData = previewData?.[prompt.id];
        return promptPreviewData?.status === genericStatus.Values.Success;
      });

      if (allPromptsSuccessful) {
        return;
      }

      // Set the generation status to true
      setGenerationStatus((prev) => ({
        ...prev,
        [filterKey]: true,
      }));

      setUpdatingAllCards(true);

      // Start testing all cards on the new page using rolling queue system
      (async () => {
        try {
          const BATCH_SIZE = 3;

          // Set all prompts as waiting initially
          setWaitingPromptIds(newPagePrompts.map((p) => p.id));
          setProcessingPromptIds([]);

          // Process all prompts with a rolling queue system
          const processPrompt = async (
            prompt: EmailPromptCardRow,
            _index: number,
          ) => {
            if (isViewOnly) {
              return;
            }

            // Check if this specific prompt already has successful status
            const promptPreviewData =
              campaign?.metadata?.wizard?.steps?.abTesting?.preview?.[
                prompt.id
              ];
            if (promptPreviewData?.status === genericStatus.Values.Success) {
              return;
            }

            try {
              // For API calls, use the prompt's own type or the filter type
              const apiEmailType =
                activeEmailType === "all_emails" ||
                activeEmailType === "all_enabled" ||
                activeEmailType === "all_disabled"
                  ? (prompt.email_prompt_type as EmailType)
                  : (activeEmailType as EmailType);

              await testEmailPromptData({
                campaignId: campaign.id,
                testPromptId: prompt.id,
                emailType: apiEmailType,
                job_title: selectedPersona,
                enhanceWithPerplexity,
              });

              await waitForPromptCompletion(prompt.id);

              // Remove from processing and waiting lists
              setProcessingPromptIds((prev) =>
                prev.filter((id) => id !== prompt.id),
              );
              setWaitingPromptIds((prev) =>
                prev.filter((id) => id !== prompt.id),
              );
            } catch (_error) {
              // Remove from processing and waiting lists even on error
              setProcessingPromptIds((prev) =>
                prev.filter((id) => id !== prompt.id),
              );
              setWaitingPromptIds((prev) =>
                prev.filter((id) => id !== prompt.id),
              );
            }
          };

          // Start processing prompts with a rolling queue
          let currentIndex = 0;
          const activePromises = new Set<Promise<void>>();

          const startNextPrompt = () => {
            if (
              currentIndex < newPagePrompts.length &&
              activePromises.size < BATCH_SIZE
            ) {
              const prompt = newPagePrompts[currentIndex];
              currentIndex++;

              // Add to processing list
              setProcessingPromptIds((prev) => [...prev, prompt.id]);

              // Remove from waiting list
              setWaitingPromptIds((prev) =>
                prev.filter((id) => id !== prompt.id),
              );

              const promise = processPrompt(prompt, currentIndex - 1).finally(
                () => {
                  activePromises.delete(promise);
                  // Start next prompt immediately when one completes
                  startNextPrompt();
                },
              );

              activePromises.add(promise);
            }
          };

          // Start the first batch
          for (
            let i = 0;
            i < Math.min(BATCH_SIZE, newPagePrompts.length);
            i++
          ) {
            startNextPrompt();
          }

          // Wait for all prompts to complete
          await Promise.allSettled(Array.from(activePromises));

          // All done
          setWaitingPromptIds([]);
          setProcessingPromptIds([]);
          setUpdatingAllCards(false);
        } catch (error) {
          // Handle errors
          toast.error(
            `Error updating cards on this page. Please try again.${error instanceof Error ? " " + error.message : ""}`,
          );
          setUpdatingAllCards(false);
          setProcessingPromptIds([]);
          setWaitingPromptIds([]);
        }
      })();
    },
    [
      generationStatus,
      personaOptions,
      isViewOnly,
      updatingAllCards,
      getFilteredPrompts,
      campaign?.metadata?.wizard?.steps?.abTesting?.preview,
      campaign.id,
      testEmailPromptData,
      enhanceWithPerplexity,
      waitForPromptCompletion,
    ],
  );

  useEffect(() => {
    const paginatedPrompts = getPaginatedPrompts();
    const testIds = paginatedPrompts?.map((prompt) => prompt.id);

    // Check if any of the current test IDs have Loading status
    const previewData = campaign?.metadata?.wizard?.steps?.abTesting?.preview;
    const hasLoadingPrompts = testIds.some((testId) => {
      const promptPreviewData = previewData?.[testId];
      return promptPreviewData?.status === genericStatus.Values.Loading;
    });

    if (hasLoadingPrompts) {
      setUpdatingAllCards(true);
    } else {
      setUpdatingAllCards(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    activeTab,
    activeEmailType,
    activeDisplayType,
    selectedPersona,
    currentPage,
  ]);

  // Reset update states when filters change (but not page)
  useEffect(() => {
    setIsUpdateButtonClicked(false);
    setUpdateQueuePromptIds([]);
  }, [activeTab, activeEmailType, activeDisplayType, selectedPersona]);

  // Regenerate email preview when filters or page changes
  useEffect(() => {
    if (activeTab && activeEmailType && activeDisplayType && selectedPersona) {
      handleUpdateAllPrompts({
        activeTab,
        activeEmailType,
        activeDisplayType,
        selectedPersona,
        page: currentPage,
      });
    }
  }, [
    activeTab,
    activeEmailType,
    activeDisplayType,
    selectedPersona,
    currentPage,
    handleUpdateAllPrompts,
  ]);

  useEffect(() => {
    // Get current visible test IDs on the page
    const paginatedPrompts = getPaginatedPrompts();
    const visibleTestIds = paginatedPrompts?.map((prompt) => prompt.id) || [];

    // Check if any of the VISIBLE test IDs have "Loading" status
    const checkForLoadingPrompts = () => {
      const previewData = campaign?.metadata?.wizard?.steps?.abTesting?.preview;
      if (!previewData || visibleTestIds.length === 0) {
        return [];
      }

      // Only check the visible test IDs, not all prompts
      return visibleTestIds.filter((testId) => {
        const promptData = previewData[testId];
        return promptData?.status === genericStatus.Values.Loading;
      });
    };

    const loadingPromptIds = checkForLoadingPrompts();

    // If there are loading prompts in the visible set, start polling
    if (loadingPromptIds.length > 0) {
      setProcessingPromptIds(loadingPromptIds);

      const pollInterval = 5000; // 5 seconds

      const pollForCompletion = async () => {
        // Invalidate cache to get fresh data
        await queryClient.invalidateQueries({
          queryKey: campaignApi.single(campaign.id).queryKey,
          exact: true,
        });

        // Check if any VISIBLE prompts are still loading
        const freshCampaign = queryClient.getQueryData<
          CampaignRowWithRelationships | undefined
        >(campaignApi.single(campaign.id).queryKey);

        const freshPreviewData =
          freshCampaign?.metadata?.wizard?.steps?.abTesting?.preview;

        // Only check the visible test IDs, not all prompts
        const stillLoadingPromptIds = visibleTestIds.filter((testId) => {
          const promptData = freshPreviewData?.[testId];
          return promptData?.status === genericStatus.Values.Loading;
        });

        // Update processing list
        setProcessingPromptIds(stillLoadingPromptIds);

        // Continue polling if there are still loading prompts in the visible set
        if (stillLoadingPromptIds.length > 0) {
          setTimeout(pollForCompletion, pollInterval);
        } else {
          // All visible prompts completed
          setProcessingPromptIds([]);
        }
      };

      // Start polling
      setTimeout(pollForCompletion, pollInterval);
    } else {
      // No loading prompts in visible set
      setProcessingPromptIds([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    currentPage,
    activeTab,
    activeEmailType,
    activeDisplayType,
    selectedPersona,
    testEmailsListUpdatedAt,
  ]);

  // Page navigation
  const goToPage = (page: number) => {
    // Change the current page
    setCurrentPage(page);

    // Reset update states when pagination changes
    setIsUpdateButtonClicked(false);
    setUpdateQueuePromptIds([]);
  };

  const filteredPrompts = getFilteredPrompts();
  const paginatedPrompts = getPaginatedPrompts();
  const _firstPromptInGeneration = paginatedPrompts.find(({ id }) => {
    const generationStatus =
      campaign?.metadata?.wizard?.steps?.abTesting?.preview?.[id]?.status;
    return generationStatus === genericStatus.Values.Loading;
  })?.id;

  // Function to generate the next available "Test X" name
  const generateTestName = (): string => {
    // For custom prompts being edited, extract just the prefix part
    if (refillData?.name && editCustomPrompt) {
      const match = refillData.name.match(/^(Test\s+\d+)/);
      return match ? match[1] : refillData.name;
    }

    // For default prompts or new prompts, use smart increment logic

    const existingNames = testEmailsList.map((prompt) => prompt.name);

    // Extract all test numbers from existing names
    const extractTestNumbers = (names: string[]): number[] => {
      const numbers: number[] = [];

      names.forEach((name) => {
        const patterns = [
          /^Test\s+(\d+)/i, // "Test 1:", "Test 2"
          /^Follow-up\s+Test\s+(\d+)/i, // "Follow-up Test 41:", "Follow-up Test 42"
          /^Test\s+(\d+):/i, // "Test 1:", "Test 2:"
          /^Follow-up\s+Test\s+(\d+):/i, // "Follow-up Test 41:", "Follow-up Test 42:"
        ];

        for (const pattern of patterns) {
          const match = name.match(pattern);
          if (match) {
            const number = parseInt(match[1], 10);
            if (!isNaN(number)) {
              numbers.push(number);
              break;
            }
          }
        }
      });

      return numbers;
    };

    const existingNumbers = extractTestNumbers(existingNames);

    // Simple increment: just use the next number after the highest
    let nextNumber = 1;
    if (existingNumbers.length > 0) {
      const maxNumber = Math.max(...existingNumbers);
      nextNumber = maxNumber + 1;
    }

    return `Test ${nextNumber}`;
  };

  // Function to clean name for API (remove colon if no user input)
  const cleanNameForAPI = (name: string): string => {
    // If name ends with just "Test X:" (no user input), remove the colon
    const match = name.match(/^(Test\s+\d+):\s*$/);
    return match ? match[1] : name;
  };

  // Name field logic (moved outside to avoid hook issues)
  const basePrefix = generateTestName();
  const prefix = basePrefix + ":";

  const getUserInput = (value: string): string => {
    if (!value) {
      return "";
    }
    const match = value.match(/^Test\s+\d+:?\s*(.*)$/);
    return match ? match[1] : ""; // Removed .trim() to preserve spaces
  };

  const handleNameChange = (
    userInput: string,
    setFieldValue: (name: string, value: string) => void,
  ) => {
    const newValue = userInput ? prefix + " " + userInput : basePrefix;
    setFieldValue("name", newValue);
  };

  const getDisplayValue = (currentValue: string): string => {
    return currentValue.startsWith(prefix) ? currentValue : basePrefix;
  };

  // Form initial values
  const initialValues: CustomPromptFormValues = {
    name:
      editCustomPrompt && refillData?.name
        ? refillData.name
        : generateTestName() + ":",
    description: refillData?.description || "",
    subject_prompt:
      refillData?.subject_prompt || DEFAULT_PROMPTS.send_email_1.subject,
    body_prompt: refillData?.body_prompt || DEFAULT_PROMPTS.send_email_1.body,
    email_prompt_type:
      (refillData?.email_prompt_type as EmailType) || undefined,
    use_literal_template: refillData?.use_literal_template || false,
  };

  const handleDeletePrompt = async (promptId: string) => {
    try {
      await deleteEmailTest({
        campaignId: campaign.id,
        testEmailId: promptId,
      });

      // Refetch the email prompts to show updated data
      await refetchEmailPrompts();

      // Close any open dialogs
      setCreatePromptOpen(false);
      setEditCustomPrompt(false);
      setRefillData(null);

      toast.success("Prompt deleted successfully");
    } catch (_error) {
      toast.error(
        "An error has occurred while deleting prompt. Please try again",
      );
    }
  };

  const handleEditPrompt = (promptId: string) => {
    // Clear any previous error message when editing
    setErrorMessage(null);

    const data = testEmailsList?.find((curObj) => curObj.id === promptId);
    if (data) {
      setRefillData({
        id: data.id,
        name: data.name,
        description: data.description || "",
        email_prompt_type: data.email_prompt_type || "send_email_1",
        subject_prompt: data.subject_prompt || "",
        body_prompt: data.body_prompt || "",
        use_literal_template: data.use_literal_template || false,
      });
      setCreatePromptOpen(true);
      setEditCustomPrompt(true);
    }
  };

  // Restore handleEditAsCustomPrompt for cloning default prompts
  const handleEditAsCustomPrompt = (promptId: string) => {
    setErrorMessage(null);

    const data = testEmailsList?.find((curObj) => curObj.id === promptId);
    if (data) {
      setRefillData({
        id: "", // New custom, so no id
        name: data.name.endsWith(" (custom)")
          ? data.name
          : `${data.name} (custom)`,
        description: data.description || "",
        email_prompt_type: data.email_prompt_type || "send_email_1",
        subject_prompt: data.subject_prompt || "",
        body_prompt: data.body_prompt || "",
        use_literal_template: data.use_literal_template || false,
      });
      setCreatePromptOpen(true);
      setEditCustomPrompt(false); // This is a new custom, not editing existing
    }
  };

  // Handle prompt selection
  const togglePromptSelection = (promptId: string) => {
    const newSelection = selectedPromptIds.includes(promptId)
      ? selectedPromptIds.filter((id) => id !== promptId)
      : [...selectedPromptIds, promptId];

    setSelectedPromptIds(newSelection);

    const emailTypeMapping = createEmailTypeMapping(
      testEmailsList,
      newSelection,
    );

    // Save selection to campaign
    updateCampaign({
      id: campaign.id,
      enabled_prompt_ids: emailTypeMapping,
    }).catch(() => {
      toast.error("Failed to save selection");
    });
  };

  // Fix the formik type error in the parameter insertion

  // Confirmation wrapper functions for all actions
  const handleEnableAllWithConfirmation = () => {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(false);

    confirmationModal.open({
      title: "Enable All Emails",
      description: `This will enable all ${testEmailsList.length} email prompts across all email types. Are you sure?`,
      confirmButtonText: "Enable All",
      variant: "primary",
      onConfirm: async () => {
        const allPromptIds = testEmailsList.map((prompt) => prompt.id);
        setSelectedPromptIds(allPromptIds);

        const emailTypeMapping = createEmailTypeMapping(
          testEmailsList,
          allPromptIds,
        );

        try {
          await updateCampaign({
            id: campaign.id,
            enabled_prompt_ids: emailTypeMapping,
          });
        } catch (error) {
          toast.error("Failed to save selection");
          throw error;
        }
      },
    });
  };

  const handleDisableAllWithConfirmation = () => {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(false);

    confirmationModal.open({
      title: "Disable All Emails",
      description: `This will disable all ${testEmailsList.length} email prompts across all email types. Are you sure?`,
      confirmButtonText: "Disable All",
      variant: "danger",
      onConfirm: async () => {
        const newSelection: string[] = [];
        setSelectedPromptIds(newSelection);

        const emailTypeMapping = createEmailTypeMapping(
          testEmailsList,
          newSelection,
        );

        try {
          await updateCampaign({
            id: campaign.id,
            enabled_prompt_ids: emailTypeMapping,
          });
        } catch (error) {
          toast.error("Failed to save selection");
          throw error;
        }
      },
    });
  };

  const handleEnableEmailTypeWithConfirmation = (
    emailType: string,
    emailTypeName: string,
  ) => {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(false);

    const emailTypePrompts = testEmailsList.filter(
      (prompt) => prompt.email_prompt_type === emailType,
    );

    confirmationModal.open({
      title: `Enable ${emailTypeName}`,
      description: `This will enable all ${emailTypePrompts.length} ${emailTypeName.toLowerCase()} prompts. Are you sure?`,
      confirmButtonText: `Enable ${emailTypeName}`,
      variant: "primary",
      onConfirm: async () => {
        try {
          const emailTypePrompts = testEmailsList.filter(
            (prompt) => prompt.email_prompt_type === emailType,
          );
          const emailTypePromptIds = emailTypePrompts.map((p) => p.id);

          const newSelection = Array.from(
            new Set([...selectedPromptIds, ...emailTypePromptIds]),
          );
          setSelectedPromptIds(newSelection);

          const currentMapping = createEmailTypeMapping(
            testEmailsList,
            newSelection,
          );

          await updateCampaign({
            id: campaign.id,
            enabled_prompt_ids: currentMapping,
          });
        } catch (error) {
          toast.error("Failed to save selection");
          throw error;
        }
      },
    });
  };

  const handleDisableEmailTypeWithConfirmation = (
    emailType: string,
    emailTypeName: string,
  ) => {
    // Close dropdown before opening confirmation modal
    setDropdownOpen(false);

    const emailTypePrompts = testEmailsList.filter(
      (prompt) => prompt.email_prompt_type === emailType,
    );

    confirmationModal.open({
      title: `Disable ${emailTypeName}`,
      description: `This will disable all ${emailTypePrompts.length} ${emailTypeName.toLowerCase()} prompts. Are you sure?`,
      confirmButtonText: `Disable ${emailTypeName}`,
      variant: "danger",
      onConfirm: async () => {
        try {
          const emailTypePrompts = testEmailsList.filter(
            (prompt) => prompt.email_prompt_type === emailType,
          );
          const emailTypePromptIds = emailTypePrompts.map((p) => p.id);

          const newSelection = selectedPromptIds.filter(
            (id) => !emailTypePromptIds.includes(id),
          );
          setSelectedPromptIds(newSelection);

          const currentMapping = createEmailTypeMapping(
            testEmailsList,
            newSelection,
          );

          await updateCampaign({
            id: campaign.id,
            enabled_prompt_ids: currentMapping,
          });
        } catch (error) {
          toast.error("Failed to save selection");
          throw error;
        }
      },
    });
  };

  return (
    <>
      <CampaignCreationHeader
        title={isLinkedInCampaign ? "A/B Testing" : "Email A/B Testing"}
      />
      <div className="container mx-auto max-w-7xl px-10 pb-8 pt-2">
        {showDummyDataAlert && <ABTestingDummyDataAlert />}
        {/* First Row: Filter Controls */}
        <div className="mb-4 flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              Prompt Type
            </label>
            <Select value={activeTab} onValueChange={setActiveTab}>
              <SelectTrigger className="w-[110px]">
                <SelectValue placeholder="Prompt type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Prompts</SelectItem>
                <SelectItem value="default">Default</SelectItem>
                <SelectItem value="custom">Custom</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              {isLinkedInCampaign ? "Message Type" : "Email Type"}
            </label>
            <Select
              value={activeEmailType}
              onValueChange={(value: DisplayEmailType) =>
                setActiveEmailType(value)
              }>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Email type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all_emails">
                  {isLinkedInCampaign ? "All Messages" : "All Emails"}
                </SelectItem>
                <SelectItem value="all_enabled">All Enabled</SelectItem>
                <SelectItem value="all_disabled">All Disabled</SelectItem>
                <SelectItem value="send_email_1">Initial</SelectItem>
                <SelectItem value="send_email_2">First Follow Up</SelectItem>
                <SelectItem value="send_email_3">Second Follow Up</SelectItem>
                <SelectItem value="send_email_4">Goodbye</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">Format</label>
            <Select
              value={activeDisplayType}
              onValueChange={(value: DisplayType) =>
                setActiveDisplayType(value)
              }>
              <SelectTrigger className="w-[120px]">
                <SelectValue placeholder="Format" />
              </SelectTrigger>
              <SelectContent>
                {displayTypeOptions.map((option) => (
                  <SelectItem key={option.value} value={option.value}>
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {personaOptions.length > 0 && (
            <div className="flex flex-col gap-1">
              <label className="text-xs font-medium text-zinc-400">
                Buyer Persona
              </label>
              <Select
                value={selectedPersona}
                onValueChange={(value: string) => setSelectedPersona(value)}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Buyer Persona">
                    {selectedPersona && (
                      <div className="flex items-center gap-2">
                        <span className="truncate font-medium">
                          {selectedPersona}
                        </span>
                      </div>
                    )}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent className="max-h-[500px]">
                  {personaOptions.map((persona) => (
                    <SelectItem key={persona} value={persona} className="pl-4">
                      {persona}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Bulk Actions Menu */}
          <div className="flex flex-col gap-1">
            <label className="text-xs font-medium text-zinc-400">
              Bulk Actions
            </label>
            <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-9 w-[120px] justify-between px-3"
                  disabled={isViewOnly || filteredPrompts.length === 0}>
                  <span>Actions</span>
                  <Settings className="h-4 w-4" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="start"
                className="w-48 border-zinc-700 bg-zinc-900">
                {/* Enable All */}
                <DropdownMenuItem
                  onClick={handleEnableAllWithConfirmation}
                  disabled={
                    isViewOnly ||
                    testEmailsList.length === 0 ||
                    testEmailsList.every((prompt) =>
                      selectedPromptIds.includes(prompt.id),
                    )
                  }
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <Check className="mr-2 h-4 w-4" />
                  <span>Enable All</span>
                </DropdownMenuItem>

                {/* Enable specific email types */}
                <DropdownMenuItem
                  onClick={() =>
                    handleEnableEmailTypeWithConfirmation(
                      "send_email_1",
                      "Initial Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_1",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "enable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <Check className="mr-2 h-4 w-4" />
                  <span>Enable Initial Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleEnableEmailTypeWithConfirmation(
                      "send_email_2",
                      "1st Follow Up Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_2",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "enable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <Check className="mr-2 h-4 w-4" />
                  <span>Enable 1st Follow Up Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleEnableEmailTypeWithConfirmation(
                      "send_email_3",
                      "2nd Follow Up Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_3",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "enable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <Check className="mr-2 h-4 w-4" />
                  <span>Enable 2nd Follow Up Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleEnableEmailTypeWithConfirmation(
                      "send_email_4",
                      "Good Bye Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_4",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "enable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <Check className="mr-2 h-4 w-4" />
                  <span>Enable Good Bye Emails</span>
                </DropdownMenuItem>

                {/* Separator */}
                <DropdownMenuSeparator className="bg-zinc-700" />

                {/* Disable All */}
                <DropdownMenuItem
                  onClick={handleDisableAllWithConfirmation}
                  disabled={
                    isViewOnly ||
                    testEmailsList.length === 0 ||
                    testEmailsList.every(
                      (prompt) => !selectedPromptIds.includes(prompt.id),
                    )
                  }
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <X className="mr-2 h-4 w-4" />
                  <span>Disable All</span>
                </DropdownMenuItem>

                {/* Disable specific email types */}
                <DropdownMenuItem
                  onClick={() =>
                    handleDisableEmailTypeWithConfirmation(
                      "send_email_1",
                      "Initial Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_1",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "disable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <X className="mr-2 h-4 w-4" />
                  <span>Disable Initial Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleDisableEmailTypeWithConfirmation(
                      "send_email_2",
                      "1st Follow Up Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_2",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "disable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <X className="mr-2 h-4 w-4" />
                  <span>Disable 1st Follow Up Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleDisableEmailTypeWithConfirmation(
                      "send_email_3",
                      "2nd Follow Up Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_3",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "disable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <X className="mr-2 h-4 w-4" />
                  <span>Disable 2nd Follow Up Emails</span>
                </DropdownMenuItem>

                <DropdownMenuItem
                  onClick={() =>
                    handleDisableEmailTypeWithConfirmation(
                      "send_email_4",
                      "Good Bye Emails",
                    )
                  }
                  disabled={isEmailTypeActionDisabled(
                    "send_email_4",
                    testEmailsList,
                    selectedPromptIds,
                    isViewOnly,
                    "disable",
                  )}
                  className="text-white hover:bg-zinc-800 focus:bg-zinc-800 focus:text-white">
                  <X className="mr-2 h-4 w-4" />
                  <span>Disable Good Bye Emails</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        {/* Second Row: Actions and Controls */}
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            {/* Deep Research Toggle */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <input
                  type="checkbox"
                  checked={enhanceWithPerplexity}
                  onChange={(e) => setEnhanceWithPerplexity(e.target.checked)}
                  className="sr-only"
                />
                <div
                  className={`relative h-6 w-11 rounded-full transition-colors duration-200 ${
                    enhanceWithPerplexity ? "bg-blue-600" : "bg-zinc-600"
                  } cursor-pointer`}
                  onClick={() =>
                    setEnhanceWithPerplexity(!enhanceWithPerplexity)
                  }>
                  <div
                    className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-lg transition-transform duration-200 ${
                      enhanceWithPerplexity
                        ? "translate-x-5"
                        : "translate-x-0.5"
                    }`}></div>
                </div>
              </div>
              <span className="select-none text-sm font-medium text-white">
                Deep Research
              </span>
            </div>

            {/* Update Preview Emails button */}
            <Button
              onClick={handleOpenResetDialog}
              disabled={isViewOnly}
              className="h-9 bg-green-600 px-4 text-white hover:bg-green-700">
              <span className="hidden sm:inline">
                {isLinkedInCampaign
                  ? "Update Preview Messages"
                  : "Update Preview Emails"}
              </span>
              <span className="sm:hidden">Update</span>
            </Button>
          </div>

          {/* Action buttons with improved layout */}
          <div className="flex flex-wrap items-center gap-2">
            <Button
              onClick={() => {
                setErrorMessage(null);
                setCreatePromptOpen(true);
                setEditCustomPrompt(false);
                setRefillData(null);
              }}
              disabled={isViewOnly}
              className="flex h-9 items-center gap-1 bg-blue-600 px-4 text-white hover:bg-blue-700">
              <Plus className="h-4 w-4" />
              <span className="hidden sm:inline">Create Custom Prompt</span>
              <span className="sm:hidden">Add New</span>
            </Button>
          </div>
        </div>

        {/* Warning alert for trigger-based campaigns */}
        {campaign?.type === campaignType.Values["Trigger-Based"] && (
          <TriggerCampaignDummyDataAlert className="mb-6" />
        )}

        <div className="mb-6">
          {selectedPersona && campaignCompany ? (
            <div className="mb-4 rounded-md border-2 border-blue-500 bg-blue-900/20 p-3">
              {(() => {
                const offerBuyerPersona =
                  buyerPersonas.find(
                    (bp) => bp.persona_name === selectedPersona,
                  ) || buyerPersonas[0];
                // Find the buyer persona matching the selected persona name
                const selectedPersonaData =
                  campaignCompany?.buyer_personas?.find((bp) =>
                    offerBuyerPersona.job_titles?.includes(bp.title),
                  ) ?? campaignCompany?.buyer_personas?.[0];

                if (selectedPersonaData) {
                  // Try to find a lead
                  const lead = selectedPersonaData.leads?.people?.length
                    ? selectedPersonaData.leads.people[0]
                    : null;

                  const companyName =
                    selectedPersonaData.company_name ||
                    lead?.organization?.name ||
                    lead?.employment_history?.[0]?.organization_name ||
                    "their company";

                  const jobTitle = selectedPersonaData.title;

                  const leadName = lead
                    ? lead.first_name && lead.last_name
                      ? `${lead.first_name} ${lead.last_name}`
                      : lead.name || "the recipient"
                    : "the recipient";

                  return (
                    <div className="flex items-center">
                      <span className="mr-2 text-lg text-blue-300">👉</span>
                      <p className="text-sm text-white">
                        Preview with persona{" "}
                        <span className="font-bold text-blue-300">
                          {selectedPersona}
                        </span>{" "}
                        <span className="text-white/80">({jobTitle})</span>{" "}
                        represented by{" "}
                        <span className="font-bold text-blue-300">
                          {leadName}
                        </span>{" "}
                        from{" "}
                        <span className="text-blue-300">{companyName}</span>.
                        Click{" "}
                        <span className="text-white/90 underline">
                          Update preview
                        </span>{" "}
                        on any card. Click{" "}
                        <span className="text-white/90 underline">
                          {isLinkedInCampaign
                            ? "Update Preview Messages"
                            : "Update Preview Emails"}
                        </span>{" "}
                        to update all visible cards at once.
                      </p>
                    </div>
                  );
                }

                return (
                  <div className="flex items-center">
                    <span className="mr-2 text-lg text-blue-300">👉</span>
                    <p className="text-sm text-white">
                      Preview with persona:{" "}
                      <span className="font-bold text-blue-300">
                        {selectedPersona}
                      </span>
                      . Click{" "}
                      <span className="text-white/90 underline">
                        Update preview
                      </span>{" "}
                      on any card. Click{" "}
                      <span className="text-white/90 underline">
                        {isLinkedInCampaign
                          ? "Update Preview Messages"
                          : "Update Preview Emails"}
                      </span>{" "}
                      to update all visible cards at once.
                    </p>
                  </div>
                );
              })()}
            </div>
          ) : (
            <p className="text-sm text-zinc-400">
              Select prompts for A/B testing. Each selected prompt will be used
              to generate variations of your campaign.
            </p>
          )}

          <div className="mt-3 flex items-center justify-between">
            <div className="text-sm text-zinc-400">
              Showing{" "}
              {paginatedPrompts.length > 0
                ? (currentPage - 1) * cardsPerPage + 1
                : 0}
              - {Math.min(currentPage * cardsPerPage, filteredPrompts.length)}{" "}
              of {filteredPrompts.length} prompts
            </div>
            <div className="flex items-center">
              <span className="mr-2 text-sm text-zinc-400">
                Cards per page: {cardsPerPage}
              </span>
            </div>
          </div>
        </div>

        {isTestEmailsListLoading || isInitialBulkGenerating ? (
          <div className="flex h-64 items-center justify-center">
            <Loader position="relative" />
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              {paginatedPrompts.map((prompt) => {
                const previewData =
                  campaign.metadata.wizard.steps.abTesting.preview[prompt.id];
                const isCardProcessing = processingPromptIds.includes(
                  prompt.id,
                );

                // Get all prompts with Loading status
                const loadingPrompts = paginatedPrompts.filter(
                  (p) =>
                    campaign.metadata.wizard.steps.abTesting.preview[p.id]
                      ?.status === genericStatus.Values.Loading,
                );

                // Calculate how many prompts should be showing as processing
                // Show loader for first 3 loading prompts
                const shouldShowAsProcessing = Math.min(
                  3,
                  loadingPrompts.length,
                );

                // Find the current prompt's position among loading prompts
                const currentPromptIndex = loadingPrompts.findIndex(
                  (p) => p.id === prompt.id,
                );

                // Determine if this prompt should show as processing
                const isActuallyProcessing =
                  isCardProcessing ||
                  (previewData?.status === genericStatus.Values.Loading &&
                    currentPromptIndex >= 0 &&
                    currentPromptIndex < shouldShowAsProcessing);

                // Determine if this prompt should show as waiting
                const isCardWaiting =
                  waitingPromptIds.includes(prompt.id) ||
                  (isUpdateButtonClicked &&
                    !updateQueuePromptIds.includes(prompt.id)) ||
                  !previewData ||
                  (previewData?.status === genericStatus.Values.Loading &&
                    currentPromptIndex >= 0 &&
                    currentPromptIndex >= shouldShowAsProcessing);
                // const isQueued =
                //   previewData?.status === genericStatus.Values.Loading &&
                //   firstPromptInGeneration !== prompt.id;

                // Use handleEditPrompt for custom prompts, handleEditAsCustomPrompt for default
                const onEditHandler =
                  prompt.prompt_type === "custom"
                    ? () => handleEditPrompt(prompt.id)
                    : () => handleEditAsCustomPrompt(prompt.id);

                // Create preview email object from preview data - only for custom prompts
                const previewEmail =
                  previewData?.status === genericStatus.Values.Success
                    ? {
                        subject: previewData.email.subject,
                        body_html: previewData.email.body_html,
                        body_text: previewData.email.body_text,
                        spam_word_count: previewData.email.spam_word_count,
                        positivity: previewData.email.positivity,
                        recipient: previewData.email.recipient,
                        research_insights: previewData.email.research_insights,
                      }
                    : null;

                return (
                  <EmailPromptCard
                    key={prompt.id}
                    prompt={prompt}
                    isSelected={selectedPromptIds.includes(prompt.id)}
                    onSelect={() => togglePromptSelection(prompt.id)}
                    onTest={() => handleTestPrompt(prompt.id)}
                    onDelete={() => handleDeletePrompt(prompt.id)}
                    isDeleting={isDeleting}
                    setCreatePromptOpen={setCreatePromptOpen}
                    setEditCustomPrompt={setEditCustomPrompt}
                    isEnablingTest={isEnablingTest}
                    onEdit={onEditHandler}
                    isLoading={isActuallyProcessing}
                    isWaiting={isCardWaiting}
                    previewEmail={previewEmail}
                    isViewOnly={isViewOnly}
                    displayType={activeDisplayType}
                    enhanceWithPerplexity={enhanceWithPerplexity}
                    campaignType={campaign.type}
                    status={
                      typeof previewData?.status === "string"
                        ? previewData?.status
                        : previewData?.status.status
                    }
                  />
                );
              })}

              {(!paginatedPrompts || paginatedPrompts.length === 0) && (
                <div className="col-span-3 py-10 text-center">
                  <p className="text-gray-500">
                    {isTestEmailsListLoading
                      ? "Loading prompts..."
                      : "No prompts found"}
                  </p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-8 flex items-center justify-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => goToPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="px-3">
                  Previous
                </Button>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => goToPage(page)}
                      className="px-3">
                      {page}
                    </Button>
                  ),
                )}

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    goToPage(Math.min(totalPages, currentPage + 1))
                  }
                  disabled={currentPage === totalPages}
                  className="px-3">
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>

      {/* Create Custom Prompt Dialog */}
      <Dialog open={createPromptOpen} onOpenChange={setCreatePromptOpen}>
        <DialogContent className="max-h-[85vh] overflow-y-auto rounded-lg border border-zinc-800 bg-black p-6 text-white shadow-xl sm:max-w-[1000px]">
          <DialogHeader className="mb-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600">
                {isLinkedInCampaign ? (
                  <MessageSquare className="h-5 w-5 text-white" />
                ) : (
                  <Mail className="h-5 w-5 text-white" />
                )}
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold text-white">
                  {editCustomPrompt
                    ? `Edit Custom ${isLinkedInCampaign ? "Message" : "Email"} Prompt`
                    : refillData
                      ? `Customize ${isLinkedInCampaign ? "Message" : "Email"} Prompt`
                      : `Create Custom ${isLinkedInCampaign ? "Message" : "Email"} Prompt`}
                </DialogTitle>
                <DialogDescription className="text-sm text-zinc-400">
                  Create intelligent prompts for personalized, high-converting{" "}
                  {isLinkedInCampaign ? "messages" : "emails"}
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          {/* Error Message Display - Moved to be more prominent */}
          {errorMessage && (
            <div
              data-error-message
              className="mb-4 rounded-md border border-red-500/30 bg-red-900/20 p-4">
              <div className="flex items-center gap-3">
                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500/20">
                  <span className="text-sm font-bold text-red-400">!</span>
                </div>
                <div>
                  <p className="text-sm font-medium text-red-200">Error</p>
                  <p className="text-sm text-red-300">{errorMessage}</p>
                </div>
              </div>
            </div>
          )}

          <Formik
            initialValues={initialValues}
            validationSchema={toFormikValidationSchema(
              createCustomPromptSchema(testEmailsList, refillData?.id),
            )}
            validateOnChange={true}
            validateOnBlur={true}
            onSubmit={async (values, { setSubmitting, resetForm }) => {
              try {
                setErrorMessage(null);
                if (editCustomPrompt && refillData?.id) {
                  await updateEmailTest({
                    campaign_id: campaign.id,
                    id: refillData.id,
                    name: cleanNameForAPI(values.name),
                    description: values.description || null,
                    subject_prompt: values.subject_prompt,
                    body_prompt: values.body_prompt,
                    email_prompt_type: values.email_prompt_type,
                    prompt_type: emailPromptsType.Enum.custom,
                    example_subject: null,
                    example_body: null,
                    example_subject_video: null,
                    example_body_video: null,
                    example_sender: null,
                    example_recipient: null,
                    is_video_email: null,
                    cta_preference: null,
                    video_subject_prompt: null,
                    video_body_prompt: null,
                    workspace_id: null,
                    use_literal_template: values.use_literal_template,
                  });

                  toast.success("Custom prompt updated successfully");
                  resetForm();
                  setCreatePromptOpen(false);

                  await refetch();
                  handleTestPrompt(refillData.id);
                } else {
                  await refetchCampaignCreationFeatureAccess();
                  if (!campaignCreationFeatureAccess?.allowed) {
                    openModal();
                    return;
                  }

                  // Extract the index from the generated test name
                  const testNameMatch = values.name.match(/^Test\s+(\d+)/);
                  const extractedIndex = testNameMatch
                    ? parseInt(testNameMatch[1], 10)
                    : Math.round(Math.random() * 100 + 1);

                  const newPrompt = await addEmailTest({
                    campaign_id: campaign.id,
                    name: cleanNameForAPI(values.name),
                    description: values.description || null,
                    subject_prompt: values.subject_prompt,
                    body_prompt: values.body_prompt,
                    email_prompt_type: values.email_prompt_type,
                    prompt_type: emailPromptsType.Enum.custom,
                    example_subject: null,
                    example_body: null,
                    example_subject_video: null,
                    example_body_video: null,
                    example_sender: null,
                    example_recipient: null,
                    is_video_email: null,
                    cta_preference: null,
                    video_subject_prompt: null,
                    video_body_prompt: null,
                    workspace_id: null,
                    index: extractedIndex,
                    use_literal_template: values.use_literal_template,
                  });

                  toast.success("Custom prompt created successfully");
                  resetForm();
                  setCreatePromptOpen(false);

                  await refetch();
                  handleTestPrompt(newPrompt.id);
                }
              } catch (_error) {
                setErrorMessage(
                  editCustomPrompt
                    ? "Failed to update custom prompt"
                    : "Failed to create custom prompt",
                );
              } finally {
                setSubmitting(false);
              }
            }}>
            {({ errors, touched, isSubmitting, values, setFieldValue }) => (
              <TooltipProvider>
                <Form className="space-y-6">
                  <div className="space-y-6">
                    {/* Email Content Section */}
                    <div className="space-y-6">
                      {/* Basic Information Section */}
                      <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-900/50 p-4">
                        <div className="flex items-center gap-2">
                          <FileText className="h-4 w-4 text-green-400" />
                          <h3 className="text-sm font-medium text-white">
                            Prompt Details
                          </h3>
                        </div>

                        <div className="space-y-3">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor="name"
                                className="text-sm font-medium text-zinc-200">
                                Prompt Name{" "}
                              </Label>
                              <Tooltip
                                open={undefined}
                                defaultOpen={false}
                                delayDuration={500}>
                                <TooltipTrigger asChild>
                                  <button type="button" tabIndex={-1}>
                                    <HelpCircle className="h-4 w-4 cursor-help text-zinc-400 hover:text-green-400" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent
                                  className="max-w-xs"
                                  side="right">
                                  <p className="text-xs">
                                    The prompt name is auto-generated (e.g.,
                                    "Test X"). Add a description after the name
                                    (e.g., "Test 25: description").
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <Field name="name">
                              {({
                                field,
                                form,
                              }: {
                                field: {
                                  value: string;
                                  onChange: (
                                    e: React.ChangeEvent<HTMLInputElement>,
                                  ) => void;
                                  name: string;
                                };
                                form: {
                                  setFieldValue: (
                                    name: string,
                                    value: string,
                                  ) => void;
                                };
                              }) => {
                                const currentValue = field.value || "";
                                const displayValue =
                                  getDisplayValue(currentValue);

                                return (
                                  <div className="relative">
                                    <div className="pointer-events-none absolute left-3 top-1/2 z-20 -translate-y-1/2 select-none text-sm font-semibold text-green-400">
                                      {prefix}
                                    </div>
                                    <Input
                                      {...field}
                                      id="name"
                                      value={getUserInput(displayValue)}
                                      onChange={(e) =>
                                        handleNameChange(
                                          e.target.value,
                                          form.setFieldValue,
                                        )
                                      }
                                      placeholder="Prompt Name description"
                                      className="h-auto w-full border-zinc-600 bg-zinc-800 py-2 pl-20 pr-3 text-white placeholder-zinc-400 transition-all focus:border-green-500 focus:ring-1 focus:ring-green-500/20"
                                    />
                                  </div>
                                );
                              }}
                            </Field>
                            <p className="mt-1 text-xs text-zinc-500">
                              Format:{" "}
                              <span className="font-mono text-zinc-400">
                                Test 10: some description
                              </span>
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              <Label
                                htmlFor="description"
                                className="text-sm font-medium text-zinc-200">
                                Description{" "}
                                <span className="text-zinc-500">
                                  (Optional)
                                </span>
                              </Label>
                              <Tooltip
                                open={undefined}
                                defaultOpen={false}
                                delayDuration={500}>
                                <TooltipTrigger asChild>
                                  <button type="button" tabIndex={-1}>
                                    <Info className="h-4 w-4 cursor-help text-zinc-400 hover:text-green-400" />
                                  </button>
                                </TooltipTrigger>
                                <TooltipContent
                                  className="max-w-xs"
                                  side="right">
                                  <p className="text-xs">
                                    Add context about when and how to use this
                                    prompt. This helps team members understand
                                    the prompt's purpose and strategy.
                                  </p>
                                </TooltipContent>
                              </Tooltip>
                            </div>
                            <Field
                              as={Input}
                              id="description"
                              name="description"
                              placeholder="e.g., 'Focuses on ROI benefits for C-level executives in tech companies'"
                              className="h-auto w-full border-zinc-600 bg-zinc-800 px-3 py-2 text-white placeholder-zinc-400 transition-all focus:border-green-500 focus:ring-1 focus:ring-green-500/20"
                            />
                            {errors.description && touched.description && (
                              <p className="mt-1 flex items-center gap-1 text-sm text-red-500">
                                <X className="h-3 w-3" />
                                {errors.description}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Email Type Section */}
                      <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-900/50 p-4">
                        <div className="flex items-center gap-2">
                          <Target className="h-4 w-4 text-blue-400" />
                          <h3 className="text-sm font-medium text-white">
                            Campaign Settings
                          </h3>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="email_prompt_type"
                              className="text-sm font-medium text-zinc-200">
                              {isLinkedInCampaign
                                ? "Message Type"
                                : "Email Type"}{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Tooltip
                              open={undefined}
                              defaultOpen={false}
                              delayDuration={500}>
                              <TooltipTrigger asChild>
                                <button type="button" tabIndex={-1}>
                                  <HelpCircle className="h-4 w-4 cursor-help text-zinc-400 hover:text-blue-400" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs" side="right">
                                <p className="text-xs">
                                  Choose which stage of your outreach sequence
                                  this prompt will handle:
                                </p>
                                <ul className="mt-1 space-y-0.5 text-xs">
                                  <li>
                                    • <strong>Initial:</strong> First contact,
                                    build interest
                                  </li>
                                  <li>
                                    • <strong>First Follow-up:</strong>{" "}
                                    Re-engage, add value
                                  </li>
                                  <li>
                                    • <strong>Second Follow-up:</strong> Create
                                    urgency
                                  </li>
                                  <li>
                                    • <strong>Goodbye:</strong> Final attempt,
                                    leave door open
                                  </li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>

                          <Field name="email_prompt_type">
                            {({
                              field,
                            }: {
                              field: {
                                value: string;
                                onChange: (e: {
                                  target: { name: string; value: string };
                                }) => void;
                                name: string;
                              };
                            }) => (
                              <Select
                                value={field.value}
                                onValueChange={(value) => {
                                  // Update email type
                                  field.onChange({
                                    target: {
                                      name: "email_prompt_type",
                                      value,
                                    },
                                  });

                                  // Update prompts if they are empty or contain default values
                                  const currentSubjectPrompt =
                                    values.subject_prompt || "";
                                  const currentBodyPrompt =
                                    values.body_prompt || "";

                                  // Check if current values are empty or match any default prompt
                                  const isSubjectEmptyOrDefault =
                                    !currentSubjectPrompt ||
                                    Object.values(DEFAULT_PROMPTS).some(
                                      (prompt) =>
                                        prompt.subject === currentSubjectPrompt,
                                    );

                                  const isBodyEmptyOrDefault =
                                    !currentBodyPrompt ||
                                    Object.values(DEFAULT_PROMPTS).some(
                                      (prompt) =>
                                        prompt.body === currentBodyPrompt,
                                    );

                                  // Only update if both are empty or default
                                  if (
                                    isSubjectEmptyOrDefault &&
                                    isBodyEmptyOrDefault
                                  ) {
                                    setFieldValue(
                                      "subject_prompt",
                                      DEFAULT_PROMPTS[
                                        value as keyof typeof DEFAULT_PROMPTS
                                      ].subject,
                                    );
                                    setFieldValue(
                                      "body_prompt",
                                      DEFAULT_PROMPTS[
                                        value as keyof typeof DEFAULT_PROMPTS
                                      ].body,
                                    );
                                  }
                                }}>
                                <SelectTrigger className="w-full border-zinc-700 bg-zinc-900 text-white focus:border-blue-500 focus:ring-blue-500">
                                  <SelectValue
                                    placeholder={
                                      isLinkedInCampaign
                                        ? "Choose message type"
                                        : "Choose email type"
                                    }
                                  />
                                </SelectTrigger>
                                <SelectContent className="border-zinc-700 bg-zinc-900">
                                  <SelectItem
                                    value="send_email_1"
                                    className="text-white hover:bg-zinc-800 focus:bg-zinc-800">
                                    Initial{" "}
                                    {isLinkedInCampaign ? "Message" : "Email"}
                                  </SelectItem>
                                  <SelectItem
                                    value="send_email_2"
                                    className="text-white hover:bg-zinc-800 focus:bg-zinc-800">
                                    First Follow Up
                                  </SelectItem>
                                  <SelectItem
                                    value="send_email_3"
                                    className="text-white hover:bg-zinc-800 focus:bg-zinc-800">
                                    Second Follow Up
                                  </SelectItem>
                                  <SelectItem
                                    value="send_email_4"
                                    className="text-white hover:bg-zinc-800 focus:bg-zinc-800">
                                    Goodbye Email
                                  </SelectItem>
                                </SelectContent>
                              </Select>
                            )}
                          </Field>
                          {errors.email_prompt_type &&
                            touched.email_prompt_type && (
                              <p className="mt-1 text-sm text-red-500">
                                {errors.email_prompt_type}
                              </p>
                            )}
                        </div>
                      </div>

                      {/* Subject Line Prompt Section */}
                      <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-900/50 p-4">
                        <div className="flex items-center gap-2">
                          <Sparkles className="h-4 w-4 text-yellow-400" />
                          <h3 className="text-sm font-medium text-white">
                            Subject Line Prompt
                          </h3>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="subject_prompt"
                              className="text-sm font-medium text-zinc-200">
                              Instructions for AI{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Tooltip
                              open={undefined}
                              defaultOpen={false}
                              delayDuration={500}>
                              <TooltipTrigger asChild>
                                <button type="button" tabIndex={-1}>
                                  <HelpCircle className="h-4 w-4 cursor-help text-zinc-400 hover:text-yellow-400" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs" side="right">
                                <p className="text-xs">
                                  Write clear instructions for how the AI should
                                  create subject lines. Include:
                                </p>
                                <ul className="mt-1 space-y-0.5 text-xs">
                                  <li>• Tone and style preferences</li>
                                  <li>• Length guidelines (5-9 words ideal)</li>
                                  <li>• Key benefits to highlight</li>
                                  <li>• Personalization requirements</li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Field
                            as={Textarea}
                            id="subject_prompt"
                            name="subject_prompt"
                            placeholder="Write a compelling subject line that is 5-9 words, uses the recipient's name, and creates urgency around [benefit]. Keep it professional but attention-grabbing..."
                            className="min-h-[50px] w-full resize-y border-zinc-600 bg-zinc-800 px-3 py-2 text-white placeholder-zinc-400 transition-all focus:border-yellow-500 focus:ring-1 focus:ring-yellow-500/20"
                          />
                          {errors.subject_prompt && touched.subject_prompt && (
                            <p className="mt-1 flex items-center gap-1 text-sm text-red-500">
                              <X className="h-3 w-3" />
                              {errors.subject_prompt}
                            </p>
                          )}
                          <SmartVariableDropdown
                            fieldName="subject_prompt"
                            currentValue={values.subject_prompt || ""}
                            setFieldValue={setFieldValue}
                            variant="full"
                            onInsertVariable={(_fieldName, _parameter) => {
                              // Optional: Add any additional logic when variables are inserted
                            }}
                          />
                        </div>
                      </div>

                      {/* Body Prompt Section */}
                      <div className="space-y-3 rounded-lg border border-zinc-700 bg-zinc-900/50 p-4">
                        <div className="flex items-center gap-2">
                          <Wand2 className="h-4 w-4 text-purple-400" />
                          <h3 className="text-sm font-medium text-white">
                            {isLinkedInCampaign
                              ? "Message Body Prompt"
                              : "Email Body Prompt"}
                          </h3>
                        </div>

                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <Label
                              htmlFor="body_prompt"
                              className="text-sm font-medium text-zinc-200">
                              Content Instructions{" "}
                              <span className="text-red-500">*</span>
                            </Label>
                            <Tooltip
                              open={undefined}
                              defaultOpen={false}
                              delayDuration={500}>
                              <TooltipTrigger asChild>
                                <button type="button" tabIndex={-1}>
                                  <HelpCircle className="h-4 w-4 cursor-help text-zinc-400 hover:text-purple-400" />
                                </button>
                              </TooltipTrigger>
                              <TooltipContent className="max-w-xs" side="right">
                                <p className="text-xs">
                                  Provide detailed guidance for the{" "}
                                  {isLinkedInCampaign ? "message" : "email"}{" "}
                                  content. Include:
                                </p>
                                <ul className="mt-1 space-y-0.5 text-xs">
                                  <li>• Opening hook strategy</li>
                                  <li>• Value proposition positioning</li>
                                  <li>• Pain points to address</li>
                                  <li>• Call-to-action guidance</li>
                                  <li>• Tone and personality</li>
                                </ul>
                              </TooltipContent>
                            </Tooltip>
                          </div>
                          <Field
                            as={Textarea}
                            id="body_prompt"
                            name="body_prompt"
                            placeholder={`Write a personalized ${isLinkedInCampaign ? "message" : "email"} that starts with a relevant observation about the recipient's company, presents our solution as addressing their specific challenge, includes social proof, and ends with a clear, low-pressure call to action...`}
                            className="min-h-[200px] w-full resize-y border-zinc-600 bg-zinc-800 px-3 py-2 text-white placeholder-zinc-400 transition-all focus:border-purple-500 focus:ring-1 focus:ring-purple-500/20"
                          />
                          {errors.body_prompt && touched.body_prompt && (
                            <p className="mt-1 flex items-center gap-1 text-sm text-red-500">
                              <X className="h-3 w-3" />
                              {errors.body_prompt}
                            </p>
                          )}
                          <SmartVariableDropdown
                            fieldName="body_prompt"
                            currentValue={values.body_prompt || ""}
                            setFieldValue={setFieldValue}
                            variant="full"
                            onInsertVariable={(_fieldName, _parameter) => {
                              // Optional: Add any additional logic when variables are inserted
                            }}
                          />
                        </div>

                        <div className="mt-4 flex items-start gap-3 rounded-lg border border-zinc-700 bg-zinc-800/50 p-4">
                          <Field
                            type="checkbox"
                            id="use_literal_template"
                            name="use_literal_template"
                            className="mt-1 h-4 w-4 rounded border-zinc-600 bg-zinc-700 text-blue-600 focus:ring-blue-500 focus:ring-offset-zinc-900"
                          />
                          <div className="flex-1">
                            <Label
                              htmlFor="use_literal_template"
                              className="cursor-pointer text-sm font-medium text-zinc-200">
                              Use Literal Template
                            </Label>
                            <p className="mt-1 text-xs text-zinc-400">
                              When enabled, the AI will output your template
                              exactly as written, only replacing variables like{" "}
                              {"{{first_name}}"} with actual recipient data. Use
                              this when you want precise control over email
                              content without AI rewriting.
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <DialogFooter className="mt-6 border-t border-zinc-800 pt-4">
                    <div className="flex w-full justify-end">
                      <div className="flex space-x-3">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => {
                            setCreatePromptOpen(false);
                          }}
                          className="border-zinc-600 bg-zinc-800 px-6 py-2 text-zinc-300 transition-all hover:border-zinc-500 hover:bg-zinc-700 hover:text-white">
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="bg-blue-600 px-6 py-2 font-medium text-white transition-all hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                          {isSubmitting ? (
                            <div className="flex items-center">
                              <Loader
                                position="relative"
                                className="mr-2 h-4 w-4"
                              />
                              {editCustomPrompt ? "Updating..." : "Creating..."}
                            </div>
                          ) : (
                            <div className="flex items-center gap-2">
                              {editCustomPrompt ? (
                                <>
                                  <Check className="h-4 w-4" />
                                  Update Prompt
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-4 w-4" />
                                  Create Prompt
                                </>
                              )}
                            </div>
                          )}
                        </Button>
                      </div>
                    </div>
                  </DialogFooter>
                </Form>
              </TooltipProvider>
            )}
          </Formik>
        </DialogContent>
      </Dialog>

      {/* Reset Confirmation Dialog */}
      <Dialog
        open={showPromptEditDialog}
        onOpenChange={setShowPromptEditDialog}>
        <DialogContent className="max-w-md border border-zinc-800 bg-zinc-900">
          <DialogHeader>
            <DialogTitle className="text-white">
              Reset Preview Emails
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Are you sure you want to reset preview emails? This will
              regenerate visible email previews.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="gap-2">
            <Button
              variant="outline"
              onClick={handleCancelReset}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white">
              Cancel
            </Button>
            <Button
              onClick={handleResetConfirm}
              className="bg-green-600 text-white hover:bg-green-700">
              Reset
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}

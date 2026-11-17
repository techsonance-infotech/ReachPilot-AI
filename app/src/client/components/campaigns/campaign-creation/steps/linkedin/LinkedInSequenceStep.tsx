"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { Button } from "@/client/components/ui/button";
import { useQuery } from "@tanstack/react-query";
import { linkedinApi } from "@/client/api/query-keys/linkedin";
import {
  useSaveLinkedInWorkflow,
  useUpdateLinkedInWorkflow,
  useDeleteLinkedInWorkflow,
  useUpdateLinkedInCampaign,
  WorkflowSavePayload as WorkflowSavePayloadType,
  WorkflowStep,
} from "@/client/api/mutations/linkedin";
import { toast } from "react-hot-toast";
import {
  CustomLinkedInWorkflow,
  DEFAULT_LINKEDIN_WORKFLOW,
  LinkedInActionType,
  LinkedInConditionType,
  WorkflowNode,
  WorkflowCondition,
  WorkflowConnection,
  TimeUnit,
  DelayConfig,
  WorkflowAction,
} from "@/types/linkedin-workflow";
import { LinkedInCampaignStatus, LinkedInWorkflow } from "@/types/linkedin";
import { WorkflowBuilder, WorkflowFlow } from "./WorkflowBuilder";
import { ReactFlowProvider } from "@xyflow/react";
import { ClockIcon } from "@heroicons/react/24/outline";
import { useCampaignCreationContext } from "../../CampaignCreationContext";
import {
  RefreshCw,
  Plus,
  Check,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { campaignStatus, genericStatus } from "@instasdr/db";
import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { useUser } from "@/client/hooks/useUser";
import { useUpdateCampaignMetadataField } from "@/client/api/mutations/campaign";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";
import config from "@/config";
import { AxiosError } from "axios";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";

interface EmailSequenceItem {
  persona: {
    name: string;
    title?: string;
    company_name?: string;
  };
  emails: { body_text: string }[];
}

// Function to convert API response format to workflow builder format
const convertApiResponseToWorkflowBuilder = (workflow: {
  rootStep?: WorkflowStep;
  frontendWorkflow?: CustomLinkedInWorkflow;
  _id?: string;
  id?: string;
  name?: string;
  description?: string;
  createdAt?: string;
  updatedAt?: string;
}): CustomLinkedInWorkflow => {
  // If the API response contains the frontend workflow, use it directly
  if (workflow.frontendWorkflow) {
    // console.log("✅ Using stored frontend workflow directly");
    return workflow.frontendWorkflow;
  }

  // Fallback for old API responses that don't have frontendWorkflow
  // console.log("⚠️ No frontend workflow found, using fallback conversion");

  const nodes: WorkflowNode[] = [];
  const connections: WorkflowConnection[] = [];
  let nodeCounter = 0;

  const processStep = (step: WorkflowStep, parentId: string | null = null) => {
    if (!step) {
      return;
    }

    const nodeId = `node_${Date.now()}_${nodeCounter++}`;

    // Create node using position from API response
    let node: WorkflowNode;

    // Determine the node type based on step properties
    let nodeType: string;

    // Handle if_connected case - check for triggerType
    if (step.triggerType === "INVITE_ACCEPTED") {
      nodeType = "if_connected";
    } else {
      // Handle message types - convert message-1, message-2 back to message
      if (step.type?.startsWith("message-")) {
        nodeType = "message";
      } else if (step.type?.startsWith("inMail-message-")) {
        nodeType = "inmail";
      } else {
        nodeType = step.type?.toLowerCase() || "message";
      }
    }

    if (step.yes && step.no) {
      // Create a condition node
      node = {
        id: nodeId,
        type: (nodeType === "if_connected"
          ? "if_connected"
          : "if_responded") as LinkedInConditionType,
        label: step.type || "Step",
        position: {
          x: 0,
          y: 0,
        },
        branches: { true: [], false: [] },
      } as WorkflowCondition;
    } else {
      // Create an action node - map API types back to UI types
      let actionType: LinkedInActionType = "message"; // default
      if (nodeType === "message") {
        actionType = "message";
      } else if (nodeType === "inmail") {
        actionType = "inmail";
      } else if (nodeType === "view_profile") {
        actionType = "view_profile";
      } else if (nodeType === "endorse_skills") {
        actionType = "endorse_skills";
      } else if (nodeType === "follow") {
        actionType = "follow";
      } else if (nodeType === "withdraw_invite") {
        actionType = "withdraw_invite";
      } else if (nodeType === "ai_reply") {
        actionType = "ai_reply";
      }

      node = {
        id: nodeId,
        type: actionType,
        label: step.type || "Step",
        position: {
          x: 0,
          y: 0,
        },
      } as WorkflowAction;
    }

    nodes.push(node);

    // Process yes branch
    if (step.yes) {
      const yesConnection = {
        id: `conn_${Date.now()}_${nodeCounter++}`,
        sourceId: nodeId,
        targetId: `node_${Date.now()}_${nodeCounter++}`,
        sourceHandle: "true", // Always set for condition branches
        delay: step.yesDelay
          ? {
              value: step.yesDelay.value,
              unit: (step.yesDelay.timeUnit?.toLowerCase() ||
                "days") as TimeUnit,
            }
          : { value: 1, unit: "days" as TimeUnit },
      };
      connections.push(yesConnection);
      processStep(step.yes, nodeId); // Use stored position from API
    }

    // Process no branch
    if (step.no) {
      const noConnection = {
        id: `conn_${Date.now()}_${nodeCounter++}`,
        sourceId: nodeId,
        targetId: `node_${Date.now()}_${nodeCounter++}`,
        sourceHandle: "false", // Always set for condition branches
        delay: step.noDelay
          ? {
              value: step.noDelay.value,
              unit: (step.noDelay.timeUnit?.toLowerCase() ||
                "days") as TimeUnit,
            }
          : { value: 1, unit: "days" as TimeUnit },
      };
      connections.push(noConnection);
      processStep(step.no, nodeId); // Use stored position from API
    }

    // Process sequential connection (if no yes/no branches)
    if (!step.yes && !step.no && parentId) {
      const seqConnection = {
        id: `conn_${Date.now()}_${nodeCounter++}`,
        sourceId: parentId,
        targetId: nodeId,
        sourceHandle: undefined, // Always undefined for sequential connections
        delay: { value: 1, unit: "days" as TimeUnit },
      };
      connections.push(seqConnection);
    }
  };

  // Start processing from rootStep
  if (workflow.rootStep) {
    processStep(workflow.rootStep);
  }

  const result = {
    id: workflow._id || workflow.id || "preview",
    name: workflow.name || "Preview Workflow",
    description: workflow.description || "",
    nodes,
    connections,
    isDefault: false,
    createdAt: workflow.createdAt || new Date().toISOString(),
    updatedAt: workflow.updatedAt || new Date().toISOString(),
  };

  return result;
};

export function LinkedInSequenceStep() {
  const {
    data: { campaign },
    loaders: { isGeneratingEmailSequences },
    state: { isViewOnly },
    mutations: { generateEmailSequences },
    _formHandler: { registerSubmitForm },
  } = useCampaignCreationContext();

  const { mutateAsync: saveWorkflow, isPending: isSavePending } =
    useSaveLinkedInWorkflow();
  const { mutateAsync: updateWorkflow, isPending: isUpdatePending } =
    useUpdateLinkedInWorkflow();
  const { mutateAsync: deleteWorkflow, isPending: isDeletePending } =
    useDeleteLinkedInWorkflow();
  const { mutateAsync: updateCampaignMetadataField } =
    useUpdateCampaignMetadataField();
  const { mutateAsync: updateLinkedInCampaign } = useUpdateLinkedInCampaign();

  const queryClient = useQueryClient();
  const pollingIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Custom workflow state
  const [useCustomWorkflow, setUseCustomWorkflow] = useState(false);
  const [showWorkflowBuilder, setShowWorkflowBuilder] = useState(false);
  const [customWorkflow, setCustomWorkflow] = useState<CustomLinkedInWorkflow>(
    DEFAULT_LINKEDIN_WORKFLOW,
  );

  // Edit workflow state
  const [editingWorkflow, setEditingWorkflow] =
    useState<LinkedInWorkflow | null>(null);
  const [isEditMode, setIsEditMode] = useState(false);

  // Workflow state
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [showWorkflowPreview, setShowWorkflowPreview] = useState(false);
  const [previewWorkflow, setPreviewWorkflow] =
    useState<LinkedInWorkflow | null>(null);
  const [isUpdatingTemplate, setIsUpdatingTemplate] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);

  // Selection confirmation state
  const [showSelectionConfirmation, setShowSelectionConfirmation] = useState<
    string | null
  >(null);

  // Validation state
  const [showValidationError, setShowValidationError] = useState(false);

  // Validation function for LinkedIn sequence step
  const validateLinkedInSequence = useCallback(async (): Promise<boolean> => {
    if (!selectedTemplate) {
      setShowValidationError(true);
      toast.error("Please select a LinkedIn workflow to continue");
      return false;
    }
    setShowValidationError(false);
    return true;
  }, [selectedTemplate]);

  // Register validation function with context
  useEffect(() => {
    registerSubmitForm(validateLinkedInSequence);
  }, [validateLinkedInSequence, registerSubmitForm]);

  // Function to create a new empty custom workflow
  const createEmptyCustomWorkflow = (): CustomLinkedInWorkflow => ({
    id: `custom_${Date.now()}`,
    name: "",
    description: "Your custom LinkedIn outreach workflow",
    nodes: [],
    connections: [],
    isDefault: false,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });

  // Function to handle creating a custom workflow
  const handleCreateCustomWorkflow = () => {
    setCustomWorkflow(createEmptyCustomWorkflow());
    setUseCustomWorkflow(true);
    setIsEditMode(false);
    setEditingWorkflow(null);
    setShowWorkflowBuilder(true);
  };

  // Add defensive check for campaign id
  const campaignId = campaign?.id;

  const handleEditWorkflow = (workflow: LinkedInWorkflow) => {
    const workflowBuilderFormat = convertApiResponseToWorkflowBuilder(workflow);
    setCustomWorkflow(workflowBuilderFormat);
    setEditingWorkflow(workflow);
    setIsEditMode(true);
    setUseCustomWorkflow(true);
    setShowWorkflowBuilder(true);
  };

  // Confirmation modal for delete
  const { open: openDeleteConfirmation } =
    useConfirmationModal<LinkedInWorkflow>({
      title: "Delete Workflow",
      confirmButtonText: "Delete",
      variant: "danger",
      description: (
        <>
          Are you sure you want to delete this workflow? This action cannot be
          undone.
        </>
      ),
      onConfirm: async (workflow: LinkedInWorkflow) => {
        try {
          await deleteWorkflow({
            workflowId: workflow._id,
            workspaceId: workspaceId || "",
          });
          toast.success(`Workflow "${workflow.name}" deleted successfully!`);

          if (selectedTemplate === workflow._id) {
            setSelectedTemplate(null);
            if (campaignId) {
              await updateCampaignMetadataField({
                campaignId,
                field: "wizard.steps.linkedinsequence.workflowId",
                value: null,
              });
            }
          }
        } catch (error) {
          toast.error("Failed to delete workflow. Please try again.");
          throw error;
        }
      },
    });

  // Function to show delete confirmation
  const handleDeleteClick = (workflow: LinkedInWorkflow) => {
    openDeleteConfirmation({ data: workflow });
  };

  // Fetch user and workspace info
  const user = useUser();
  const workspaceId = user?.user?.app_metadata?.current_workspace_id;

  // Fetch LinkedIn campaigns to check status (moved here to avoid TDZ error)
  const { data: linkedInCampaignsData } = useQuery({
    ...linkedinApi.getCampaigns(
      user?.user?.id,
      user?.user?.app_metadata?.current_workspace_id,
    ),
    enabled:
      !!user?.user?.id && !!user?.user?.app_metadata?.current_workspace_id,
  });

  // Check if current campaign has an in-progress LinkedIn campaign (moved here to avoid TDZ error)
  const currentLinkedInCampaign = linkedInCampaignsData?.campaigns?.find(
    (liCampaign) => liCampaign.instaSDRCampaignId === campaignId,
  );
  const isLinkedInCampaignInProgress =
    currentLinkedInCampaign?.status === LinkedInCampaignStatus.IN_PROGRESS;

  // Check if campaign is running or LinkedIn campaign is in progress
  const isCampaignRunning =
    campaign?.status === campaignStatus.Values.Running ||
    isLinkedInCampaignInProgress;

  const debouncedTemplateSelection = useRef<NodeJS.Timeout | null>(null);
  const handleTemplateSelection = useCallback(
    async (workflowId: string) => {
      if (isUpdatingTemplate) {
        return;
      }
      if (selectedTemplate === workflowId) {
        return;
      }
      // Prevent selection when campaign is running
      if (isCampaignRunning) {
        toast.error("Cannot change workflow while campaign is running");
        return;
      }
      if (debouncedTemplateSelection.current) {
        clearTimeout(debouncedTemplateSelection.current);
      }

      setSelectedTemplate(workflowId);

      // Clear validation error when template is selected
      setShowValidationError(false);

      // Show selection confirmation
      setShowSelectionConfirmation(workflowId);
      setTimeout(() => setShowSelectionConfirmation(null), 2000);

      debouncedTemplateSelection.current = setTimeout(async () => {
        try {
          setIsUpdatingTemplate(true);
          // Update the campaign metadata with the selected workflow ID
          if (campaignId) {
            await updateCampaignMetadataField({
              campaignId,
              field: "wizard.steps.linkedinsequence.workflowId",
              value: workflowId,
            });

            // Update LinkedIn campaign if it exists
            const linkedInCampaign = linkedInCampaignsData?.campaigns?.find(
              (liCampaign) => liCampaign.instaSDRCampaignId === campaignId,
            );

            if (linkedInCampaign?._id) {
              try {
                await updateLinkedInCampaign({
                  linkedInCampaignId: linkedInCampaign._id,
                  payload: { workflowId },
                });
              } catch (_error) {
                // Don't throw error to prevent blocking the flow
              }
            }

            await refetchAllCampaigns();
          }
        } catch (_error) {
          // Ignore errors
        } finally {
          setIsUpdatingTemplate(false);
        }
      }, 300);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [
      isUpdatingTemplate,
      selectedTemplate,
      campaignId,
      updateCampaignMetadataField,
      linkedInCampaignsData,
      updateLinkedInCampaign,
      isCampaignRunning,
    ],
  );

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (debouncedTemplateSelection.current) {
        clearTimeout(debouncedTemplateSelection.current);
      }
    };
  }, []);

  // Query for all workflows (saved templates)
  const { data: workflowsData, isLoading: isWorkflowsLoading } = useQuery({
    ...linkedinApi.getWorkflows(workspaceId, currentPage),
    enabled: !!workspaceId,
  });

  // Query for pre-built templates
  const { data: defaultTemplatesData, isLoading: isDefaultTemplatesLoading } =
    useQuery({
      ...linkedinApi.getDefaultTemplates(),
      enabled: true,
    });

  // Query for campaign data with seller personas
  const { data: campaignData } = useQuery({
    ...campaignApi.single(campaignId!),
    enabled: !!campaignId,
  });
  const { data: allCampaigns, refetch: refetchAllCampaigns } = useQuery({
    ...campaignApi.all(),
    enabled: !!workspaceId,
  });

  const isWorkflowInUse = useCallback(
    (workflowId: string) => {
      if (!allCampaigns) {
        return false;
      }

      return allCampaigns.some((campaign) => {
        const campaignWorkflowId =
          campaign.metadata?.wizard?.steps?.linkedinsequence?.workflowId;
        return campaignWorkflowId === workflowId;
      });
    },
    [allCampaigns],
  );

  // Set selected template based on campaign metadata
  useEffect(() => {
    if (campaign?.metadata?.wizard?.steps?.linkedinsequence?.workflowId) {
      setSelectedTemplate(
        campaign.metadata.wizard.steps.linkedinsequence.workflowId,
      );
    }
  }, [campaign?.metadata?.wizard?.steps?.linkedinsequence?.workflowId]);

  // Set up polling while emails are generating
  useEffect(() => {
    if (isGeneratingEmailSequences && campaignId) {
      const pollForUpdates = async () => {
        try {
          await queryClient.invalidateQueries({
            queryKey: campaignApi.single(campaignId).queryKey,
          });
        } catch (_error) {
          // Ignore errors during polling
        }
      };

      pollingIntervalRef.current = setInterval(pollForUpdates, 10000);

      return () => {
        if (pollingIntervalRef.current) {
          clearInterval(pollingIntervalRef.current);
          pollingIntervalRef.current = null;
        }
      };
    } else {
      if (pollingIntervalRef.current) {
        clearInterval(pollingIntervalRef.current);
        pollingIntervalRef.current = null;
      }
    }
  }, [isGeneratingEmailSequences, campaignId, queryClient]);

  // Function to refresh emails
  const handleRefreshEmails = () => {
    generateEmailSequences();
    toast("Refreshing email sequences...", {
      icon: "🔄",
      duration: 3000,
    });
  };

  // Try to get LinkedIn sequences from campaign metadata
  const wizardSteps = campaign?.metadata?.wizard?.steps as
    | Record<string, unknown>
    | undefined;

  // Use emails.emailSequences for the first persona
  const emailSequences: EmailSequenceItem[] =
    wizardSteps &&
    "emails" in wizardSteps &&
    (wizardSteps["emails"] as { emailSequences?: EmailSequenceItem[] })
      ?.emailSequences
      ? (wizardSteps["emails"] as { emailSequences: EmailSequenceItem[] })
          .emailSequences
      : [];

  // Check if we're in generating state or error state
  const isGenerating = isGeneratingEmailSequences;
  const isError =
    campaign.metadata?.wizard?.steps?.emails?.status ===
    genericStatus.Values.Error;

  // Check if LinkedIn type is custom from campaign metadata
  const linkedinType = campaign?.seller_personas?.[0]?.linkedin_accounts?.[0]
    ?.linkedin_account_type as string | undefined;
  const isCustomLinkedInType = linkedinType === "basic";

  // Filter workflows based on LinkedIn type
  const filterWorkflowsByAccountType = (workflows: LinkedInWorkflow[]) => {
    if (isCustomLinkedInType) {
      // If LinkedIn type is custom, filter out the Sales Navigator workflow
      return workflows.filter(
        (workflow) =>
          workflow._id !== config.linkedIn.workflowIds.salesNavigatorAccount,
      );
    }
    return workflows;
  };

  // Combine all workflows (pre-built and saved)
  const preBuiltWorkflows = filterWorkflowsByAccountType(
    defaultTemplatesData?.data || [],
  );
  const savedWorkflows = (workflowsData?.data || []).filter(
    (workflow) => !workflow.isDefault,
  );
  const workflows = [...preBuiltWorkflows, ...savedWorkflows];

  // Function to convert workflow builder format back to API response format
  const convertWorkflowBuilderToApiResponse = (
    workflow: CustomLinkedInWorkflow,
  ): WorkflowSavePayloadType => {
    // Build the rootStep structure (existing logic)
    const connectionMap = new Map<string, WorkflowConnection[]>();
    workflow.connections.forEach((conn) => {
      if (!connectionMap.has(conn.sourceId)) {
        connectionMap.set(conn.sourceId, []);
      }
      connectionMap.get(conn.sourceId)!.push(conn);
    });

    const delayMap = new Map<string, DelayConfig>();
    workflow.connections.forEach((conn) => {
      if (conn.delay) {
        delayMap.set(conn.sourceId, conn.delay);
      }
    });

    const targetIds = new Set(workflow.connections.map((c) => c.targetId));
    const rootNode = workflow.nodes.find((node) => !targetIds.has(node.id));

    const buildStepFromNode = (
      nodeId: string,
      messageCounterObj = { count: 0 },
    ): WorkflowStep | null => {
      const node = workflow.nodes.find((n) => n.id === nodeId);
      if (!node) {
        return null;
      }

      let stepType: string = node?.type as string;
      let triggerType = null;

      // If it's a message node, increment the counter and set the type
      if (stepType === "message") {
        messageCounterObj.count += 1;
        stepType = `message-${messageCounterObj.count}`;
        triggerType = "REPLY_RECEIVED";
      }

      // If it's an inmail node, increment the counter and set the type
      if (stepType === "inmail") {
        messageCounterObj.count += 1;
        stepType = `inMail-message-${messageCounterObj.count}`;
        triggerType = "REPLY_RECEIVED";
      }

      // Handle if_connected type - don't set type and set triggerType
      if (stepType === "if_connected") {
        triggerType = "INVITE_ACCEPTED";
        stepType = "check-connection"; // Set type to check-connection for if_connected
      }

      // Map specific types to their API equivalents

      if (stepType === "like_post" || stepType === "like-post") {
        stepType = "interact";
      }

      if (stepType === "endorse_skills") {
        stepType = "endorse";
      }

      if (stepType === "send_invite") {
        stepType = "connect";
        triggerType = "INVITE_ACCEPTED";
      }

      if (stepType === "withdraw_invite") {
        stepType = "withdraw";
      }

      if (stepType === "ai_reply") {
        stepType = "ai-response";
      }

      if (stepType === "end-of-sequence" || stepType === "end_of_sequence") {
        stepType = "done";
        triggerType = null;
      }

      const step: WorkflowStep = {
        id: nodeId,
        type: stepType,
        ...(stepType !== "done" && { triggerType: triggerType }),
        ...(stepType !== "done" && {
          yesDelay: {
            timeUnit: "DAYS",
            value: 0,
          },
        }),
        ...(stepType !== "done" &&
          stepType !== "follow" &&
          stepType !== "interact" && {
            noDelay: {
              timeUnit: "DAYS",
              value: 0,
            },
          }),
      } as WorkflowStep;

      const delayConnections = connectionMap.get(nodeId) || [];
      const yesConn = delayConnections.find(
        (c) => c.sourceHandle === "true" || c.sourceHandle === "accepted",
      );
      const noConn = delayConnections.find(
        (c) => c.sourceHandle === "false" || c.sourceHandle === "not_accepted",
      );

      if (yesConn && yesConn.delay) {
        step.yesDelay = {
          timeUnit: yesConn.delay.unit.toUpperCase(),
          value: yesConn.delay.value,
        };
      }
      if (noConn && noConn.delay) {
        step.noDelay = {
          timeUnit: noConn.delay.unit.toUpperCase(),
          value: noConn.delay.value,
        };
      }

      const nodeDelay = delayMap.get(nodeId);
      if (nodeDelay) {
        step.yesDelay = {
          timeUnit: nodeDelay.unit.toUpperCase(),
          value: nodeDelay.value,
        };
      }

      const outgoingConnections = connectionMap.get(nodeId) || [];

      // Special handling for message nodes with if_responded conditions
      const isMessageNode =
        stepType.startsWith("message-") ||
        stepType === "message" ||
        stepType.startsWith("inMail-message-") ||
        stepType === "inmail";
      const hasIfRespondedCondition = outgoingConnections.some((conn) => {
        const targetNode = workflow.nodes.find((n) => n.id === conn.targetId);
        return targetNode?.type === "if_responded";
      });

      if (isMessageNode && hasIfRespondedCondition) {
        // Find the if_responded node
        const ifRespondedConnection = outgoingConnections.find((conn) => {
          const targetNode = workflow.nodes.find((n) => n.id === conn.targetId);
          return targetNode?.type === "if_responded";
        });

        if (ifRespondedConnection) {
          const ifRespondedNode = workflow.nodes.find(
            (n) => n.id === ifRespondedConnection.targetId,
          );
          if (ifRespondedNode) {
            // Get the if_responded node's connections
            const ifRespondedConnections =
              connectionMap.get(ifRespondedNode.id) || [];

            // Find yes and no connections from if_responded
            const ifRespondedYesConnection = ifRespondedConnections.find(
              (c) => c.sourceHandle === "true",
            );
            const ifRespondedNoConnection = ifRespondedConnections.find(
              (c) => c.sourceHandle === "false",
            );

            // Set the message's yes/no directly from if_responded's yes/no
            if (ifRespondedYesConnection) {
              const yesStep = buildStepFromNode(
                ifRespondedYesConnection.targetId,
                messageCounterObj,
              );
              step.yes = yesStep || undefined;
            }

            if (ifRespondedNoConnection) {
              const noStep = buildStepFromNode(
                ifRespondedNoConnection.targetId,
                messageCounterObj,
              );
              step.no = noStep || undefined;
            }

            // Set delay from the if_responded node's connections to yes/no branches
            if (ifRespondedYesConnection && ifRespondedYesConnection.delay) {
              step.yesDelay = {
                timeUnit: ifRespondedYesConnection.delay.unit.toUpperCase(),
                value: ifRespondedYesConnection.delay.value,
              };
            }

            if (ifRespondedNoConnection && ifRespondedNoConnection.delay) {
              step.noDelay = {
                timeUnit: ifRespondedNoConnection.delay.unit.toUpperCase(),
                value: ifRespondedNoConnection.delay.value,
              };
            }

            return step;
          }
        }
      }

      // Type guard to check if node is a condition
      const isCondition = (node: WorkflowNode): node is WorkflowCondition => {
        return "branches" in node;
      };

      // This indicates it's a condition node even if it doesn't have the branches property
      const hasMultipleOutgoingConnections = outgoingConnections.length > 1;

      const hasDifferentSourceHandles =
        outgoingConnections.some((c) => c.sourceHandle) &&
        new Set(outgoingConnections.map((c) => c.sourceHandle)).size > 1;

      if (
        isCondition(node) ||
        hasMultipleOutgoingConnections ||
        hasDifferentSourceHandles
      ) {
        // Handle different condition types based on sourceHandle
        const trueConnection = outgoingConnections.find(
          (c) => c.sourceHandle === "true",
        );
        const falseConnection = outgoingConnections.find(
          (c) => c.sourceHandle === "false",
        );
        const acceptConnection = outgoingConnections.find(
          (c) => c.sourceHandle === "accepted",
        );
        const notAcceptConnection = outgoingConnections.find(
          (c) => c.sourceHandle === "not_accepted",
        );

        // Handle true/false connections (existing logic)
        if (trueConnection) {
          const yesStep = buildStepFromNode(
            trueConnection.targetId,
            messageCounterObj,
          );
          step.yes = yesStep || undefined;
        }

        if (falseConnection) {
          const noStep = buildStepFromNode(
            falseConnection.targetId,
            messageCounterObj,
          );
          step.no = noStep || undefined;
        }

        // Handle accept/not-accept connections (new logic)
        if (acceptConnection) {
          const yesStep = buildStepFromNode(
            acceptConnection.targetId,
            messageCounterObj,
          );
          step.yes = yesStep || undefined;
        }

        if (notAcceptConnection) {
          const noStep = buildStepFromNode(
            notAcceptConnection.targetId,
            messageCounterObj,
          );
          step.no = noStep || undefined;
        }
      } else {
        const nextConnection = outgoingConnections.find((c) => !c.sourceHandle);
        if (nextConnection) {
          const nextStep = buildStepFromNode(
            nextConnection.targetId,
            messageCounterObj,
          );
          step.yes = nextStep || undefined;
        }
      }

      return step;
    };

    const rootStep = rootNode
      ? buildStepFromNode(rootNode.id, { count: 0 })
      : null;

    // Ensure we have a valid rootStep
    if (!rootStep) {
      throw new Error("No root node found in workflow");
    }

    // Return both structures with workspaceId
    const apiResponse: WorkflowSavePayloadType = {
      name: workflow.name,
      description: workflow.description || "",
      workspaceId: workspaceId || "", // Add workspaceId
      rootStep: rootStep, // Use rootStep instead of steps
      frontendWorkflow: workflow, // Add complete frontend workflow
    };

    return apiResponse;
  };

  return (
    <div className="relative min-h-screen bg-black pb-20">
      {/* Control buttons in the top right */}
      <div className="absolute right-10 top-12 z-20 flex gap-2">
        <Button
          variant="outline"
          size="sm"
          className="flex items-center gap-2 border-zinc-600/50 bg-zinc-800/80 text-xs font-medium shadow-lg backdrop-blur-sm transition-all hover:border-zinc-500 hover:bg-zinc-700/90"
          onClick={handleRefreshEmails}
          disabled={isViewOnly}
          icon={
            isGenerating ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <RefreshCw className="h-4 w-4" />
            )
          }>
          Refresh Preview
        </Button>
      </div>

      <CampaignCreationHeader
        title={
          isGenerating
            ? "LinkedIn Sequence (Generating...)"
            : isError
              ? "LinkedIn Sequence (Error)"
              : isUpdatingTemplate
                ? "LinkedIn Sequence (Updating...)"
                : "LinkedIn Sequence"
        }
        subtext={
          isGenerating
            ? "We're generating personalized LinkedIn messages. This may take a moment."
            : isError
              ? "There was an error generating the LinkedIn sequences. Please try again."
              : isUpdatingTemplate
                ? "We're updating your selected template. This may take a moment."
                : useCustomWorkflow
                  ? "Your custom LinkedIn outreach workflow with personalized messages."
                  : "This is how your LinkedIn outreach will flow."
        }
      />

      {/* Validation Error Message */}
      {showValidationError && (
        <div className="px-6 pt-4">
          <div className="flex animate-pulse items-center gap-3 rounded-lg border border-red-500/30 bg-red-500/10 p-4 text-red-400">
            <AlertCircle className="h-5 w-5 flex-shrink-0" />
            <div>
              <p className="font-medium">Workflow Selection Required</p>
              <p className="text-sm text-red-300">
                Please select a LinkedIn workflow to continue with your
                campaign.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Workflow Selection UI */}
      <div className="px-6 pt-8">
        {/* Header Section */}
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-white">All Workflows</h2>
            <p className="text-sm text-zinc-400">
              Select a workflow for your LinkedIn campaign
            </p>
          </div>

          {/* Custom Campaign Button */}
          <Button
            variant="outline"
            size="sm"
            className="flex items-center gap-2 border-zinc-600/50 bg-zinc-800/80 text-base font-semibold text-zinc-300 shadow-lg backdrop-blur-sm transition-all duration-200 hover:border-transparent hover:bg-emerald-600 hover:text-white"
            onClick={handleCreateCustomWorkflow}
            disabled={isViewOnly}>
            <Plus className="h-5 w-5" />
            Create Custom Template
          </Button>
        </div>

        {/* Workflow Cards */}
        <div className="grid grid-cols-1 gap-8 md:grid-cols-2 2xl:grid-cols-3">
          {isWorkflowsLoading || isDefaultTemplatesLoading ? (
            // Loading state
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-6 text-zinc-400">
                <div className="mx-auto h-12 w-12 animate-spin rounded-full border-2 border-b-zinc-700 border-l-zinc-700 border-r-zinc-700 border-t-blue-400"></div>
              </div>
              <h3 className="mb-3 text-2xl font-semibold text-white">
                Loading workflows...
              </h3>
              <p className="text-lg text-zinc-400">
                Please wait while we fetch the workflows.
              </p>
            </div>
          ) : workflows.length === 0 ? (
            // Empty state
            <div className="col-span-full flex flex-col items-center justify-center py-16 text-center">
              <div className="mb-6 text-zinc-400">
                <ClockIcon className="mx-auto h-20 w-20" />
              </div>
              <h3 className="mb-3 text-2xl font-semibold text-white">
                No workflows found
              </h3>
              <p className="text-lg text-zinc-400">
                No workflows are available at the moment.
              </p>
            </div>
          ) : (
            // Workflow cards
            workflows.map((workflow) => (
              <TemplateCard
                key={workflow._id}
                workflow={workflow}
                isSelected={selectedTemplate === workflow._id}
                onSelect={() => {
                  handleTemplateSelection(workflow._id);
                }}
                onPreview={() => {
                  setPreviewWorkflow(workflow);
                  setShowWorkflowPreview(true);
                }}
                onEdit={handleEditWorkflow}
                onDelete={handleDeleteClick}
                campaignData={campaignData}
                isDisabled={
                  isCampaignRunning || isUpdatingTemplate || isDeletePending
                }
                isUpdating={
                  isUpdatingTemplate && selectedTemplate === workflow._id
                }
                isWorkflowInUse={isWorkflowInUse(workflow._id)}
                showSelectionConfirmation={
                  showSelectionConfirmation === workflow._id
                }
                showValidationError={showValidationError}
              />
            ))
          )}
        </div>

        {/* Pagination Controls */}
        {workflowsData?.data && workflowsData.data.length > 0 && (
          <div className="mt-12 flex items-center justify-center">
            <div className="flex items-center gap-2 rounded-full border border-zinc-600/50 bg-zinc-800/80 p-1 shadow-lg backdrop-blur-sm">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="flex h-8 w-8 items-center justify-center rounded-full p-0 text-zinc-400 transition-all duration-200 hover:bg-zinc-700/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                <ChevronLeft className="h-4 w-4" />
              </Button>

              <div className="flex items-center gap-1 px-3">
                <span className="text-sm font-medium text-zinc-300">
                  {currentPage}
                </span>
                <span className="text-sm text-zinc-500">of</span>
                <span className="text-sm font-medium text-zinc-300">
                  {workflowsData?.pagination?.pages || 1}
                </span>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setCurrentPage(currentPage + 1)}
                disabled={workflowsData.data.length < 10}
                className="flex h-8 w-8 items-center justify-center rounded-full p-0 text-zinc-400 transition-all duration-200 hover:bg-zinc-700/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        )}
      </div>

      {/* Preview Modal */}
      {showWorkflowPreview && previewWorkflow && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <WorkflowBuilder
            workflow={convertApiResponseToWorkflowBuilder(previewWorkflow)}
            onWorkflowChange={() => {}} // No changes allowed in preview
            onSave={() => {
              // Only allow template selection if campaign is not running
              if (!isCampaignRunning) {
                setSelectedTemplate(previewWorkflow._id);
                setShowWorkflowPreview(false);
              }
            }}
            onClose={() => setShowWorkflowPreview(false)}
            previewMode={true} // Enable preview mode
            sellerPersonas={campaignData?.seller_personas || []}
            emailSequences={emailSequences}
            isSaveDisabled={isCampaignRunning}
          />
        </div>
      )}

      {/* Workflow Builder Modal */}
      {showWorkflowBuilder && (
        <WorkflowBuilder
          workflow={customWorkflow}
          onWorkflowChange={(updatedWorkflow) => {
            setCustomWorkflow(updatedWorkflow);
            // Ensure we mark that a custom workflow is in use
            if (!useCustomWorkflow) {
              setUseCustomWorkflow(true);
            }
          }}
          // Add the missing onSave prop
          onSave={async (
            workflowName?: string,
            workflowDescription?: string,
          ) => {
            // Convert workflow builder format to API response format
            const apiResponseFormat =
              convertWorkflowBuilderToApiResponse(customWorkflow);

            // Prepare the payload for API
            const payload: WorkflowSavePayloadType = {
              name: workflowName || customWorkflow.name, // Use custom name if provided
              description:
                workflowDescription || customWorkflow.description || "", // Use custom description if provided
              workspaceId: workspaceId || "", // Add workspaceId
              rootStep: apiResponseFormat.rootStep, // Use rootStep instead of steps
              frontendWorkflow: apiResponseFormat.frontendWorkflow, // Add complete frontend workflow
            };

            try {
              if (isEditMode && editingWorkflow) {
                // Update existing workflow
                await updateWorkflow({
                  workflowId: editingWorkflow._id,
                  payload: payload,
                });

                toast.success(
                  `Workflow "${workflowName || customWorkflow.name}" updated successfully!`,
                );
              } else {
                // Create new workflow
                const response = await saveWorkflow(payload);

                // Update the local workflow with the response data
                const savedWorkflow: CustomLinkedInWorkflow = {
                  id: response.data._id, // Use the ID from the response
                  name: workflowName || response.data.name, // Use custom name if provided
                  description:
                    workflowDescription || response.data.description || "", // Use custom description if provided
                  nodes: customWorkflow.nodes.map((node) => ({
                    ...node,
                    // Keep the original node ID as it's needed for the workflow builder
                    id: node.id,
                  })),
                  connections: customWorkflow.connections.map((conn) => ({
                    ...conn,
                    // Keep the original connection IDs as they're needed for the workflow builder
                    id: conn.id,
                    sourceId: conn.sourceId,
                    targetId: conn.targetId,
                  })),
                  isDefault: false,
                  createdAt: response.data.createdAt,
                  updatedAt: response.data.updatedAt,
                };

                // Update the local state with the saved workflow
                setCustomWorkflow(savedWorkflow);

                toast.success(
                  `Workflow "${workflowName || "Custom Workflow"}" saved successfully!`,
                );
              }

              setShowWorkflowBuilder(false);
              setIsEditMode(false);
              setEditingWorkflow(null);
            } catch (_error) {
              const baseMessage = `Failed to ${isEditMode ? "update" : "save"} workflow. Please try again.`;
              if (
                _error instanceof AxiosError &&
                _error?.response?.data?.message
              ) {
                toast.error(_error?.response?.data?.message || baseMessage);
              } else {
                toast.error(baseMessage);
              }
            }
          }}
          // Add the missing onClose prop
          onClose={() => {
            setShowWorkflowBuilder(false);
            setIsEditMode(false);
            setEditingWorkflow(null);
          }}
          isLoading={isSavePending || isUpdatePending}
          isEditMode={isEditMode}
          sellerPersonas={campaignData?.seller_personas || []}
          emailSequences={emailSequences}
          isSaveDisabled={isCampaignRunning}
        />
      )}
    </div>
  );
}

// Template Card Component
function TemplateCard({
  workflow,
  isSelected,
  onSelect,
  onPreview,
  campaignData,
  isDisabled = false,
  onEdit,
  onDelete,
  isUpdating = false,
  isWorkflowInUse = false,
  showSelectionConfirmation = false,
  showValidationError = false,
}: {
  workflow: LinkedInWorkflow;
  isSelected: boolean;
  onSelect: () => void;
  onPreview: () => void;
  campaignData?: {
    seller_personas?: Array<{
      linkedin_accounts?: Array<{
        linkedin_account_type?: string;
      }>;
    }>;
  };
  isDisabled?: boolean;
  onEdit?: (workflow: LinkedInWorkflow) => void;
  onDelete?: (workflow: LinkedInWorkflow) => void;
  isUpdating?: boolean;
  isWorkflowInUse?: boolean;
  showSelectionConfirmation?: boolean;
  showValidationError?: boolean;
}) {
  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onEdit) {
      onEdit(workflow);
    }
  };
  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (onDelete) {
      onDelete(workflow);
    }
  };

  const handleCardClick = (e: React.MouseEvent) => {
    // Don't trigger preview if clicking on checkbox or action buttons
    const target = e.target as HTMLElement;
    if (
      target.closest("[data-checkbox]") ||
      target.closest("[data-action-button]")
    ) {
      return;
    }
    onPreview();
  };

  const isEditDisabled = workflow.isDefault || isWorkflowInUse;
  const isDeleteDisabled = workflow.isDefault || isWorkflowInUse;

  const getEditTooltipText = () => {
    if (workflow.isDefault) {
      return "This is a default workflow and cannot be edited";
    }
    if (isWorkflowInUse) {
      return "This workflow is being used in another campaign and cannot be edited";
    }
    return "Edit template";
  };

  const getDeleteTooltipText = () => {
    if (workflow.isDefault) {
      return "This is a default workflow and cannot be deleted";
    }
    if (isWorkflowInUse) {
      return "This workflow is being used in another campaign and cannot be deleted";
    }
    return "Delete template";
  };

  return (
    <div
      className={`group relative rounded-2xl border px-6 pb-4 pt-6 transition-all duration-300 ${
        isDisabled
          ? "cursor-not-allowed opacity-50"
          : "cursor-pointer hover:scale-[1.02] hover:shadow-2xl"
      } ${
        showValidationError && !isSelected
          ? "border-red-400/60 bg-gradient-to-br from-red-900/10 via-red-800/5 to-red-700/5 shadow-red-500/10 ring-1 ring-red-400/20 backdrop-blur-sm"
          : isSelected
            ? "border-emerald-400/40 bg-gradient-to-br from-emerald-900/10 via-emerald-800/5 to-emerald-700/5 shadow-emerald-500/10 ring-1 ring-emerald-400/20 backdrop-blur-sm"
            : "border-zinc-600/30 bg-gradient-to-br from-zinc-800/80 to-zinc-700/80 backdrop-blur-sm hover:border-zinc-500/50 hover:bg-zinc-800/90 hover:shadow-xl"
      }`}
      onClick={isDisabled ? undefined : handleCardClick}>
      {/* Selection Confirmation Overlay */}
      {showSelectionConfirmation && isSelected && (
        <div className="absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-emerald-500/10 backdrop-blur-sm">
          <div className="flex items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-900/90 p-3 shadow-lg">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500">
              <Check className="h-3 w-3 text-white" />
            </div>
            <span className="text-sm font-medium text-emerald-100">
              Selected this workflow
            </span>
          </div>
        </div>
      )}

      {/* Loading Overlay */}
      {isUpdating && isSelected && (
        <div className="absolute inset-0 z-10 flex items-center justify-center rounded-2xl bg-black/10 backdrop-blur-sm">
          <div className="flex flex-col items-center gap-3 rounded-xl border border-zinc-600/30 bg-zinc-900/90 p-4 shadow-lg">
            <div className="h-6 w-6 animate-spin rounded-full border-2 border-b-zinc-600 border-l-zinc-600 border-r-zinc-600 border-t-emerald-400"></div>
            <span className="text-sm font-medium text-zinc-200">
              Selecting template...
            </span>
          </div>
        </div>
      )}

      <div className="mb-4 flex items-start justify-between gap-4">
        <div className="flex min-w-0 flex-1 items-start gap-3">
          {/* Checkbox for selection */}
          <div
            data-checkbox
            className={`flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-md transition-all duration-200 ${
              isDisabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"
            } ${
              isSelected
                ? "bg-emerald-500 shadow-lg shadow-emerald-500/25"
                : showValidationError && !isSelected
                  ? "border border-red-400 bg-red-500/10 hover:border-red-400 hover:bg-red-500/20"
                  : isDisabled
                    ? "border border-zinc-600 bg-zinc-800/30"
                    : "border border-zinc-500 bg-zinc-800/50 hover:border-emerald-400 hover:bg-emerald-500/10"
            }`}
            onClick={(e) => {
              e.stopPropagation();
              if (!isDisabled) {
                onSelect();
              }
            }}>
            {isSelected ? (
              <Check className="h-3 w-3 text-white" />
            ) : (
              <div className="h-3 w-3 rounded-sm bg-transparent" />
            )}
          </div>

          <div className="min-w-0 flex-1">
            <h3
              className="break-words text-lg font-bold leading-tight text-white"
              title={workflow.name}>
              {workflow.name}
            </h3>
          </div>
        </div>

        <div className="flex flex-shrink-0 items-center gap-2">
          {/* Edit Button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  data-action-button
                  className={`rounded-lg border p-1.5 shadow-sm transition-all duration-200 ${
                    isEditDisabled
                      ? "cursor-not-allowed border-zinc-600/30 bg-zinc-800/30 text-zinc-500"
                      : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:border-emerald-400/50 hover:bg-emerald-500/20 hover:text-emerald-300"
                  }`}
                  onClick={isEditDisabled ? undefined : handleEdit}>
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                    />
                  </svg>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{getEditTooltipText()}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>

          {/* Delete Button */}
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <button
                  data-action-button
                  className={`rounded-lg border p-1.5 shadow-sm transition-all duration-200 ${
                    isDeleteDisabled
                      ? "cursor-not-allowed border-zinc-600/30 bg-zinc-800/30 text-zinc-500"
                      : "border-red-500/30 bg-red-500/10 text-red-400 hover:border-red-400/50 hover:bg-red-500/20 hover:text-red-300"
                  }`}
                  onClick={isDeleteDisabled ? undefined : handleDelete}>
                  <svg
                    className="h-3.5 w-3.5"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                    />
                  </svg>
                </button>
              </TooltipTrigger>
              <TooltipContent>
                <p>{getDeleteTooltipText()}</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>

      {/* Description */}
      {workflow.description && (
        <div className="mb-3">
          <p className="text-sm leading-relaxed text-zinc-400">
            {workflow.description}
          </p>
        </div>
      )}

      {/* Mini Workflow Builder */}
      <div className="pointer-events-none mb-2 h-60 overflow-hidden rounded-xl border border-zinc-600/30 bg-zinc-900/30 backdrop-blur-sm">
        <div style={{ width: "100%", height: "100%" }}>
          <ReactFlowProvider>
            <WorkflowFlow
              workflow={convertApiResponseToWorkflowBuilder(workflow)}
              onWorkflowChange={() => {}}
              previewMode={true}
              miniPreviewMode={true}
              sellerPersonas={campaignData?.seller_personas || []}
            />
          </ReactFlowProvider>
        </div>
      </div>

      {/* Click hint */}
      <div className="text-center">
        <span className="text-xs font-medium text-zinc-400">
          Click to preview workflow
        </span>
      </div>
    </div>
  );
}

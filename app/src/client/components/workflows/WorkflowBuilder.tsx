"use client";

import React, { useState, useCallback, useRef, useEffect } from "react";
import {
  ReactFlow,
  Node,
  Edge,
  addEdge,
  Connection,
  useNodesState,
  useEdgesState,
  Controls,
  Background,
  ReactFlowProvider,
  ReactFlowInstance,
  getBezierPath,
  Position,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";

import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Badge } from "@/client/components/ui/badge";
import { ArrowLeft, Save, Play, Pause, ChevronDown, Loader2 } from "lucide-react";
import toast from "react-hot-toast";  
import { WorkflowValidationModal } from "./WorkflowValidationModal";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";
import { useQuery } from "@tanstack/react-query";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { listApi } from "@/client/api/query-keys/list";
import { workflowTemplates } from "./templates/3MonthNurturingTemplate";

// Import custom node types
import { TriggerNode } from "./nodes/TriggerNode";
import { ActionNode } from "./nodes/ActionNode";
import { ConditionNode } from "./nodes/ConditionNode";
// import { WorkflowSidebar } from "./WorkflowSidebar"; // Unused for now

// Custom edge component for better visibility
const CustomEdge = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}: {
  id: string;
  sourceX: number;
  sourceY: number;
  targetX: number;
  targetY: number;
  sourcePosition: Position;
  targetPosition: Position;
  style?: React.CSSProperties;
  markerEnd?: string;
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <path
        id={id}
        style={{
          ...style,
          stroke: "#6366f1",
          strokeWidth: 3,
          strokeDasharray: "0",
        }}
        className="react-flow__edge-path"
        d={edgePath}
        markerEnd={markerEnd}
      />
      {/* Add a subtle glow effect */}
      <path
        style={{
          ...style,
          stroke: "#6366f1",
          strokeWidth: 8,
          strokeOpacity: 0.2,
          fill: "none",
        }}
        className="react-flow__edge-path"
        d={edgePath}
      />
    </>
  );
};

const nodeTypes = {
  trigger: TriggerNode,
  action: ActionNode,
  condition: ConditionNode,
};

const edgeTypes = {
  custom: CustomEdge,
};

interface Workflow {
  id: string;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  nodes?: Node[];
  edges?: Edge[];
}

// Backend execution flow structure
interface ExecutionFlow {
  version: string;
  workflowId: string;
  workflowName: string;
  isActive: boolean;
  metadata: {
    createdAt: string;
    updatedAt: string;
    totalNodes: number;
    totalEdges: number;
  };
  execution: {
    entryPoint: string; // ID of the starting trigger node
    nodes: Record<string, ExecutionNode>;
    transitions: ExecutionTransition[];
    conditions: Record<string, ExecutionCondition>;
  };
}

interface ExecutionNode {
  id: string;
  nodeType: "trigger" | "action" | "condition";
  nodeSubtype: string;
  configuration: Record<string, unknown>;
  position: { x: number; y: number };
  metadata: {
    label: string;
    icon?: string;
    color?: string;
    isConfigured: boolean;
  };
}

interface ExecutionTransition {
  id: string;
  fromNodeId: string;
  toNodeId: string;
  conditionId?: string; // Only for conditional transitions
  transitionType: "direct" | "conditional" | "delay";
  delayMs?: number;
  metadata: {
    label?: string;
  };
}

interface ExecutionCondition {
  id: string;
  nodeId: string; // The condition node this belongs to
  conditionType: string;
  conditionConfig: {
    type: string;
    subtype?: string;
    subsubtype?: string;
    operator?: string;
    value?: string;
  };
  metadata: {
    label: string;
  };
}

interface WorkflowSaveData extends Partial<Workflow> {
  name: string;
  description?: string;
  is_active: boolean;
  nodes?: Array<{
    id: string;
    type: string;
    position: { x: number; y: number };
    data: Record<string, unknown>;
  }>;
  edges?: Array<{
    id: string;
    source: string;
    target: string;
    sourceHandle?: string;
    targetHandle?: string;
  }>;
  executionFlow?: ExecutionFlow; // New comprehensive flow object
}

interface WorkflowBuilderProps {
  workflow?: Workflow;
  onClose: () => void;
  onSave: (workflowData: WorkflowSaveData) => void;
  onDelete?: (workflow: Workflow) => void;
}

export function WorkflowBuilder({
  workflow,
  onClose,
  onSave,
  onDelete,
}: WorkflowBuilderProps) {
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);
  const [reactFlowInstance, setReactFlowInstance] =
    useState<ReactFlowInstance | null>(null);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [workflowName, setWorkflowName] = useState(workflow?.name || "");
  const [workflowDescription, setWorkflowDescription] = useState(
    workflow?.description || "",
  );
  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [workflowActive, setWorkflowActive] = useState(
    workflow?.is_active || false,
  );
  const [isLoading, setIsLoading] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [isInitializing, setIsInitializing] = useState(true);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationMode, setValidationMode] = useState<"save" | "activate">(
    "save",
  );

  // State for expanded sections in workflow elements sidebar
  const [expandedSections, setExpandedSections] = useState({
    triggers: false,
    actions: false,
    conditions: false,
  });

  const toggleSection = (section: keyof typeof expandedSections) => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  // Fetch campaigns and visitor lists for the node dropdowns
  const { data: campaigns, isLoading: isCampaignsLoading } = useQuery(
    campaignApi.all({ lightweight: true }),
  );

  const { data: visitorLists, isLoading: isVisitorListsLoading } = useQuery({
    queryKey: listApi.all("", "VISITOR").queryKey,
    queryFn: listApi.all("", "VISITOR").queryFn,
  });

  // Confirmation modals for template workflow actions
  const { open: openTemplateSaveModal } = useConfirmationModal({
    title: "Template Workflow",
    description: "Template workflows cannot be saved. You can create a copy of this template to save and modify.",
    confirmButtonText: "Create from Template",
    cancelButtonText: "Cancel",
    onConfirm: () => {
      // Create a copy from template
      const templateId = workflow?.id?.replace('template-', '');
      const template = workflowTemplates.find(t => t.id === templateId);
      
      if (template) {
        // Create a new workflow with template data
        const newWorkflowData: WorkflowSaveData = {
          id: `new-from-${template.id}`,
          name: `${template.name} - Copy`,
          description: template.description,
          is_active: false,
          executionFlow: {
            version: "1.0.0",
            workflowId: "new-workflow",
            workflowName: `${template.name} - Copy`,
            isActive: false,
            metadata: {
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              totalNodes: template.nodes.length,
              totalEdges: template.edges.length,
            },
            execution: {
              entryPoint: template.nodes.find((n: Record<string, unknown>) => n.type === "trigger")?.id || "",
              nodes: Object.fromEntries(
                template.nodes.map((node: Record<string, unknown>) => [
                  node.id,
                  {
                    id: node.id,
                    nodeType: node.type as "trigger" | "action" | "condition",
                    nodeSubtype: (node.data as Record<string, unknown>)?.subtype as string || "unknown",
                    configuration: (node.data as Record<string, unknown>)?.configuration as Record<string, unknown> || {},
                    position: node.position as { x: number; y: number },
                    metadata: {
                      label: (node.data as Record<string, unknown>)?.label as string || "Unknown",
                      icon: (node.data as Record<string, unknown>)?.icon as string,
                      color: (node.data as Record<string, unknown>)?.color as string,
                      isConfigured: (node.data as Record<string, unknown>)?.isConfigured as boolean || false,
                    },
                  }
                ])
              ),
              transitions: template.edges.map((edge: Record<string, unknown>) => ({
                id: edge.id as string,
                fromNodeId: edge.source as string,
                toNodeId: edge.target as string,
                conditionId: undefined,
                transitionType: "direct" as const,
                delayMs: undefined,
                metadata: {
                  label: `${edge.source} → ${edge.target}`,
                },
              })),
              conditions: {},
            },
          },
        };
        
        onSave(newWorkflowData);
      }
    },
  });

  const { open: openTemplateDeleteModal } = useConfirmationModal({
    title: "Template Workflow",
    description: "Template workflows cannot be deleted. Use 'Create from Template' to create a copy that can be managed.",
    confirmButtonText: "OK",
    hideCancelButton: true,
  });

  const { open: openTemplateActivateModal } = useConfirmationModal({
    title: "Template Workflow",
    description: "Template workflows cannot be activated. Use 'Create from Template' to create a copy that can be activated.",
    confirmButtonText: "OK",
    hideCancelButton: true,
  });

  const { open: openDeleteWorkflowModal } = useConfirmationModal({
    title: "Delete Workflow",
    description: `Are you sure you want to delete "${workflow?.name || 'this workflow'}"? This action cannot be undone.`,
    confirmButtonText: isDeleting ? "Deleting..." : "Delete",
    cancelButtonText: "Cancel",
    variant: "danger",
    onConfirm: () => {
      if (workflow && onDelete) {
        setIsDeleting(true);
        onDelete(workflow);
      }
    },
  });

  const { open: openDeleteUnsavedTemplateModal } = useConfirmationModal({
    title: "Discard Unsaved Workflow",
    description: `This workflow hasn't been saved yet. Are you sure you want to discard "${workflow?.name || 'this workflow'}"? This action cannot be undone.`,
    confirmButtonText: "Discard",
    cancelButtonText: "Cancel",
    variant: "danger",
    onConfirm: () => {
      // Just close the workflow builder without trying to delete from database
      onClose();
    },
  });

  const onConnect = useCallback(
    (params: Connection) => {
      setEdges((eds) => addEdge(params, eds));
    },
    [setEdges],
  );

  const handleNodeDelete = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) =>
        eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId),
      );
    },
    [setNodes, setEdges],
  );

  const handleNodeUpdate = useCallback((
    nodeId: string,
    updates: Record<string, unknown>,
  ) => {
    setNodes((nds) =>
      nds.map((node) =>
        node.id === nodeId
          ? {
              ...node,
              data: {
                ...node.data,
                ...updates,
                onNodeUpdate: handleNodeUpdate,
                onDeleteNode: handleNodeDelete,
                nodeId: node.id,
                campaigns: campaigns || [],
                visitorLists: visitorLists || [],
                isCampaignsLoading: isCampaignsLoading || false,
                isVisitorListsLoading: isVisitorListsLoading || false,
              },
            }
          : node,
      ),
    );
  }, [setNodes, handleNodeDelete, campaigns, visitorLists, isCampaignsLoading, isVisitorListsLoading]);

  // Handle keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't delete nodes if user is typing in an input field
      const target = event.target as HTMLElement;
      if (
        target &&
        (target.tagName === "INPUT" ||
          target.tagName === "TEXTAREA" ||
          target.contentEditable === "true")
      ) {
        return;
      }

      if (
        (event.key === "Delete" || event.key === "Backspace") &&
        selectedNode
      ) {
        handleNodeDelete(selectedNode.id);
        setSelectedNode(null);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [selectedNode, handleNodeDelete]);

  const onInit = (rfi: ReactFlowInstance) => {
    setReactFlowInstance(rfi);
  };

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = "move";
  }, []);

  const [isDragOver, setIsDragOver] = useState(false);

  const onDragEnter = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    setIsDragOver(true);
  }, []);

  const onDragLeave = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    // Only set isDragOver to false if we're leaving the canvas area
    const relatedTarget = event.relatedTarget as Element;
    if (!event.currentTarget.contains(relatedTarget)) {
      setIsDragOver(false);
    }
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();
      setIsDragOver(false);

      if (!reactFlowInstance) {
        return;
      }

      const nodeData = event.dataTransfer.getData("application/reactflow");

      if (!nodeData) {
        return;
      }

      try {
        const parsedNodeData = JSON.parse(nodeData) as PaletteNode;

        // Check if the node is disabled
        if (parsedNodeData.disabled) {
          return;
        }

        // Get the drop position from the event
        const position = reactFlowInstance.screenToFlowPosition({
          x: event.clientX,
          y: event.clientY,
        });

        const newNode: Node = {
          id: `${parsedNodeData.type}-${Date.now()}`,
          type: parsedNodeData.type,
          position,
          data: {
            label: parsedNodeData.name,
            subtype: parsedNodeData.subtype,
            icon: parsedNodeData.icon,
            color: parsedNodeData.color,
            configuration: parsedNodeData.defaultConfig || {},
            isConfigured: false, // Always start as unconfigured for new nodes
            onNodeUpdate: handleNodeUpdate,
            onDeleteNode: handleNodeDelete,
            nodeId: `${parsedNodeData.type}-${Date.now()}`,
            campaigns: campaigns || [],
            visitorLists: visitorLists || [],
            isCampaignsLoading: isCampaignsLoading || false,
            isVisitorListsLoading: isVisitorListsLoading || false,
          },
        };

        setNodes((nds) => nds.concat(newNode));

        // Don't auto-select the newly created node to avoid focus/zoom
        // setSelectedNode(newNode);
      } catch {
        // Silently handle parsing errors
      }
    },
    [reactFlowInstance, setNodes, campaigns, visitorLists, handleNodeDelete, handleNodeUpdate, isCampaignsLoading, isVisitorListsLoading],
  );

  const onNodeClick = useCallback((_event: React.MouseEvent, _node: Node) => {
    // Don't open the sidebar when clicking on nodes - let the inline dropdown handle configuration
    // setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  const onDragStart = (event: React.DragEvent, nodeData: string) => {
    event.dataTransfer.setData("application/reactflow", nodeData);
    event.dataTransfer.effectAllowed = "move";
  };

  type PaletteNode = {
    type: string;
    name: string;
    subtype?: string;
    icon?: string;
    color?: string;
    defaultConfig?: Record<string, unknown>;
    disabled?: boolean;
  };
  const handleCardClick = (nodeType: PaletteNode) => {
    if (!reactFlowInstance || nodeType.disabled) {
      return;
    }

    // Create position in center of visible area
    const position = reactFlowInstance.screenToFlowPosition({
      x: window.innerWidth / 2,
      y: window.innerHeight / 2,
    });

    // Add some randomness to avoid overlapping nodes
    position.x += (Math.random() - 0.5) * 200;
    position.y += (Math.random() - 0.5) * 200;

    const newNode: Node = {
      id: `${nodeType.type}-${Date.now()}`,
      type: nodeType.type,
      position,
      data: {
        label: nodeType.name,
        subtype: nodeType.subtype,
        icon: nodeType.icon,
        color: nodeType.color,
                    configuration: nodeType.defaultConfig || {},
            isConfigured: false, // Always start as unconfigured for new nodes
        onNodeUpdate: handleNodeUpdate,
        onDeleteNode: handleNodeDelete,
        nodeId: `${nodeType.type}-${Date.now()}`,
        campaigns: campaigns || [],
        visitorLists: visitorLists || [],
        isCampaignsLoading: isCampaignsLoading || false,
        isVisitorListsLoading: isVisitorListsLoading || false,
      },
    };

    setNodes((nds) => nds.concat(newNode));

    // Don't auto-select the newly created node to avoid focus/zoom
    // setSelectedNode(newNode);
  };

  const buildExecutionFlow = (): ExecutionFlow => {
    // Find the entry point (first trigger node)
    const triggerNodes = nodes.filter((node) => node.type === "trigger");
    const entryPoint = triggerNodes.length > 0 ? triggerNodes[0].id : "";

    // Build execution nodes
    const executionNodes: Record<string, ExecutionNode> = {};
    nodes.forEach((node) => {
      const nodeData = node.data as Record<string, unknown>;
      executionNodes[node.id] = {
        id: node.id,
        nodeType: node.type as "trigger" | "action" | "condition",
        nodeSubtype: (nodeData.subtype as string) || "unknown",
        configuration:
          (nodeData.configuration as Record<string, unknown>) || {},
        position: node.position,
        metadata: {
          label: (nodeData.label as string) || "Unknown",
          icon: nodeData.icon as string,
          color: nodeData.color as string,
          isConfigured: (nodeData.isConfigured as boolean) || false,
        },
      };
    });

    // Build execution transitions
    const executionTransitions: ExecutionTransition[] = edges.map((edge) => {
      const sourceNode = nodes.find((n) => n.id === edge.source);
      const targetNode = nodes.find((n) => n.id === edge.target);

      // Determine transition type based on source node
      let transitionType: "direct" | "conditional" | "delay" = "direct";
      let conditionId: string | undefined;

      if (sourceNode?.type === "condition") {
        transitionType = "conditional";
        conditionId = `condition-${sourceNode.id}`;
            } else {
        // Check for delay in action config
        const actionConfig = sourceNode?.data?.configuration as Record<
          string,
          unknown
        >;
        if (actionConfig?.delay_type && actionConfig.delay_type !== "none") {
          transitionType = "delay";
        }
      }

      return {
        id: edge.id,
        fromNodeId: edge.source,
        toNodeId: edge.target,
        conditionId,
        transitionType,
        delayMs: (() => {
          if (!sourceNode) {
            return undefined;
          }

          // Check for delay in action config
          const actionConfig = sourceNode.data?.configuration as Record<
            string,
            unknown
          >;
          if (actionConfig?.delay_type && actionConfig.delay_type !== "none") {
            if (actionConfig.delay_type === "relative") {
              const days = (actionConfig.delay_days as number) || 0;
              const hours = (actionConfig.delay_hours as number) || 0;
              return (days * 24 + hours) * 60 * 60 * 1000;
            }

            if (
              actionConfig.delay_type === "absolute" &&
              actionConfig.delay_absolute_date
            ) {
              const absoluteDate = new Date(
                actionConfig.delay_absolute_date as string,
              );
              const now = new Date();
              return Math.max(0, absoluteDate.getTime() - now.getTime());
            }
          }

          return undefined;
        })(),
        metadata: {
          label: `${sourceNode?.data?.label || "Unknown"} → ${targetNode?.data?.label || "Unknown"}`,
        },
      };
    });

    // Build execution conditions
    const executionConditions: Record<string, ExecutionCondition> = {};
    nodes
      .filter((node) => node.type === "condition")
      .forEach((node) => {
        const nodeData = node.data as Record<string, unknown>;
        const conditionConfig = (
          nodeData.configuration as Record<string, unknown>
        )?.condition as Record<string, unknown>;

        if (conditionConfig) {
          const conditionId = `condition-${node.id}`;
          executionConditions[conditionId] = {
            id: conditionId,
            nodeId: node.id,
            conditionType: "hierarchical",
            conditionConfig: {
              type: (conditionConfig.type as string) || "",
              subtype: conditionConfig.subtype as string,
              subsubtype: conditionConfig.subsubtype as string,
              operator: conditionConfig.operator as string,
              value: conditionConfig.value as string,
            },
            metadata: {
              label: (nodeData.label as string) || "Condition",
            },
          };
        }
      });

    return {
      version: "1.0.0",
      workflowId: workflow?.id || "new-workflow",
      workflowName: workflowName,
      isActive: workflowActive,
      metadata: {
        createdAt: workflow?.created_at || new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        totalNodes: nodes.length,
        totalEdges: edges.length,
      },
      execution: {
        entryPoint,
        nodes: executionNodes,
        transitions: executionTransitions,
        conditions: executionConditions,
      },
    };
  };

  const validateWorkflow = (): { isValid: boolean; errors: string[] } => {
    const errors: string[] = [];

    // Check if workflow has nodes
    if (nodes.length === 0) {
      errors.push("Workflow must have at least one node");
      return { isValid: false, errors };
    }

    // Check for exactly one trigger node
    const triggerNodes = nodes.filter((node) => node.type === "trigger");
    if (triggerNodes.length === 0) {
      errors.push("Workflow must have exactly one trigger node");
    } else if (triggerNodes.length > 1) {
      errors.push("Workflow can only have one trigger node");
    } else {
      // Check if the trigger is a 'campaign_completed' type
      const triggerNode = triggerNodes[0];
              const triggerSubtype = (triggerNode.data as { subtype?: string })
          ?.subtype;
        if (triggerSubtype !== "campaign_completed" && triggerSubtype !== "visitor_list_added") {
          errors.push("Trigger must be of type 'Campaign Completed' or 'Visitor List Added'");
        }

      // Check if trigger is configured
      const triggerConfig = (
        triggerNode.data as { configuration?: Record<string, unknown> }
      )?.configuration;
      const triggerConfigData = triggerConfig?.trigger_config as Record<
        string,
        unknown
      >;
              if (triggerSubtype === "campaign_completed") {
          if (!triggerConfigData?.completed_campaign_id) {
            errors.push("Trigger must have a campaign configured");
          }
        } else if (triggerSubtype === "visitor_list_added") {
          if (!triggerConfigData?.visitor_list_id) {
            errors.push("Trigger must have a visitor list configured");
          }
        }


    }

    // Check if trigger node is connected
    const triggerNode = triggerNodes[0];
    if (triggerNode) {
      const hasOutgoingConnection = edges.some(
        (edge) => edge.source === triggerNode.id,
      );
      if (!hasOutgoingConnection) {
        errors.push("Trigger node must be connected to another node");
      }
    }

    // Check if all nodes are configured
    const unconfiguredNodes = nodes.filter((node) => {
      const data = node.data as { isConfigured?: boolean };
      return !data?.isConfigured;
    });

    if (unconfiguredNodes.length > 0) {
      errors.push(`${unconfiguredNodes.length} node(s) need to be configured`);
    }

    // Check delay configuration for action nodes
    const actionNodes = nodes.filter((node) => node.type === "action");
    actionNodes.forEach((node) => {
      const nodeData = node.data as Record<string, unknown>;
      const config = nodeData.configuration as Record<string, unknown>;

      if (config?.delay_type && config.delay_type !== "none") {
        if (config.delay_type === "relative") {
          const days = (config.delay_days as number) || 0;
          const hours = (config.delay_hours as number) || 0;
          if (days === 0 && hours === 0) {
            errors.push(
              `Action node "${nodeData.label}" has relative delay but no days or hours specified`,
            );
          }
        } else if (config.delay_type === "absolute") {
          if (!config.delay_absolute_date) {
            errors.push(
              `Action node "${nodeData.label}" has absolute delay but no date selected`,
            );
          }
        }
      }
    });

    return { isValid: errors.length === 0, errors };
  };

  // Get the currently selected entry campaign ID or visitor list ID
  const _getCurrentEntryCampaignId = (): string | null => {
    const triggerNodes = nodes.filter((node) => node.type === "trigger");
    if (triggerNodes.length === 1) {
      const triggerNode = triggerNodes[0];
      const triggerConfig = (
        triggerNode.data as { configuration?: Record<string, unknown> }
      )?.configuration;
      const triggerConfigData = triggerConfig?.trigger_config as Record<
        string,
        unknown
      >;
      if (triggerNode.data.subtype === "campaign_completed") {
        return (triggerConfigData?.completed_campaign_id as string) || null;
      } else if (triggerNode.data.subtype === "visitor_list_added") {
        return (triggerConfigData?.visitor_list_id as string) || null;
      }
      return null;
    }
    return null;
  };

  const handleSave = () => {
    // Blur any currently focused element to prevent aria-hidden issues
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // Check if this is a pure template workflow (viewing only)
    const isPureTemplateWorkflow = workflow?.id?.startsWith('template-');
    
    if (isPureTemplateWorkflow) {
      // For pure template workflows, show a confirmation modal
      openTemplateSaveModal();
      return;
    }

    // Always allow saving, but show warnings if validation fails
    const validation = validateWorkflow();

    if (!validation.isValid) {
      setValidationMode("save");
      setShowValidationModal(true);
      return;
    }

    saveWorkflow(false); // Save without activating
  };

  const saveWorkflow = async (activateAfterSave = false) => {
    setIsLoading(true);
    try {
      const executionFlow = buildExecutionFlow();

      const workflowData: WorkflowSaveData = {
        ...workflow,
        name: workflowName,
        description: workflowDescription,
        nodes: nodes.map((node) => ({
          id: node.id,
          type: node.type || "unknown",
          position: node.position,
          data: node.data,
        })),
        edges: edges.map((edge) => ({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          sourceHandle: edge.sourceHandle || undefined,
          targetHandle: edge.targetHandle || undefined,
        })),
        is_active: activateAfterSave ? true : workflowActive,
        executionFlow, // Add the comprehensive execution flow
      };

      await onSave(workflowData);
      
      if (activateAfterSave) {
        setWorkflowActive(true);
      }
    } catch (error) {
      // Show error message to user
      const errorMessage = error instanceof Error ? error.message : 'Failed to save workflow';
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };



  const handleDeleteWorkflow = () => {
    // Blur any currently focused element to prevent aria-hidden issues
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }

    // Check if this is a pure template workflow (viewing only)
    const isPureTemplateWorkflow = workflow?.id?.startsWith('template-');
    
    if (isPureTemplateWorkflow) {
      // For pure template workflows, show a confirmation modal
      openTemplateDeleteModal();
      return;
    }

    // Check if this is an unsaved template workflow (new-from- prefix)
    const isUnsavedTemplateWorkflow = workflow?.id?.startsWith('new-from-');
    
    if (isUnsavedTemplateWorkflow) {
      // For unsaved template workflows, just close the builder
      openDeleteUnsavedTemplateModal();
      return;
    }

    // For regular workflows, use the confirmation modal
    if (workflow && onDelete) {
      openDeleteWorkflowModal();
    }
  };

  // Load workflow data - either from template or from database
  useEffect(() => {
    const load = async () => {
      setIsInitializing(true);
      
      // Check if this is a template workflow by ID
      const isTemplateWorkflow = workflow?.id?.startsWith('template-');
      
      if (isTemplateWorkflow && workflow?.id) {
        // Find the template data
        const templateId = workflow.id.replace('template-', '');
        const template = workflowTemplates.find(t => t.id === templateId);
        
        if (template) {
          setNodes(template.nodes);
          setEdges(template.edges);
          setIsInitializing(false);
          return;
        }
      }

      // Check if workflow already has nodes and edges (from template creation)
      if (workflow?.nodes && workflow?.edges) {
        setNodes(workflow.nodes);
        setEdges(workflow.edges);
        setIsInitializing(false);
        return;
      }

      // Otherwise load from database
      if (!workflow?.id) {
        setIsInitializing(false);
        return;
      }
      setIsLoading(true);
      try {
        const res = await fetch(`/api/workflows?id=${workflow.id}`);
        if (!res.ok) {
          return;
        }
        const { data } = await res.json();
        // Prefer settings.flow (engine-friendly). Fallback to stages if absent
        type FlowNode = {
          id: string;
          kind: string;
          type: string;
          config?: Record<string, unknown>;
        };
        type Flow = {
          version: number;
          startNode: string | null;
          nodes: Record<string, FlowNode>;
          transitions: Array<{
            id: string;
            from: string;
            to: string;
            event?: string;
          }>;
        } | null;
        type Graph = {
          version: number;
          nodes: Array<{
            id: string;
            type?: string;
            subtype?: string;
            position?: { x: number; y: number };
            configuration?: Record<string, unknown>;
            label?: string;
            icon?: string;
            color?: string;
          }>;
          edges: Array<{ id: string; source: string; target: string }>;
        } | null;

        const flow: Flow = (data?.settings?.flow as Flow) || null;
        const graph: Graph = (data?.settings?.graph as Graph) || null;
        if (flow && flow.nodes) {
          const nodeEntries: Array<[string, FlowNode]> = Object.entries(
            flow.nodes,
          );
          const builtNodes: Node[] = nodeEntries.map(
            ([id, fnode], idx: number) => {
              const graphPos = graph?.nodes?.find(
                (gn) => gn.id === id,
              )?.position;
              const position = graphPos || {
                x: 120 + idx * 80,
                y: 120 + (idx % 5) * 60,
              };

              // Get the original node data from graph to preserve icon, color, etc.
              const originalNode = graph?.nodes?.find((gn) => gn.id === id);

              return {
                id,
                type: (fnode.kind as string) || "action",
                position,
                data: {
                  label: originalNode?.label || fnode.type,
                  subtype: fnode.type,
                  icon: originalNode?.icon,
                  color: originalNode?.color,
                  configuration: fnode.config || {},
                  isConfigured: true,
                  onNodeUpdate: handleNodeUpdate,
                  onDeleteNode: handleNodeDelete,
                                      nodeId: id,
                    campaigns: campaigns || [],
                    visitorLists: visitorLists || [],
                    isCampaignsLoading: isCampaignsLoading || false,
                    isVisitorListsLoading: isVisitorListsLoading || false,
                },
              } as Node;
            },
          );

          const builtEdges: Edge[] =
            (
              flow.transitions as
                | Array<{ id: string; from: string; to: string }>
                | undefined
            )?.map((t) => ({
              id: t.id || `${t.from}-${t.to}`,
              source: t.from,
              target: t.to,
            })) || [];

          setNodes(builtNodes);
          setEdges(builtEdges);
        } else {
          const wf = data as {
            workflow_stages?: Array<{
              id: string;
              name: string;
              stage_type: string;
              position: number;
              configuration: Record<string, unknown>;
            }>;
          };
          const builtNodes: Node[] = (wf.workflow_stages || []).map(
            (s, idx) => {
              const metaObj = (
                s.configuration as Record<string, unknown> | undefined
              )?.__meta as
                | {
                    label?: string;
                    subtype?: string;
                    nodeKind?: string;
                    position?: { x: number; y: number };
                  }
                | undefined;
              const nodeKind =
                (metaObj && metaObj.nodeKind) ||
                (s.stage_type === "campaign" ? "action" : "trigger");
              const subtype = (metaObj && metaObj.subtype) || s.stage_type;
              const position = (metaObj && metaObj.position) || {
                x: 120 + idx * 60,
                y: 120 + idx * 40,
              };
              return {
                id: s.id,
                type: nodeKind,
                position,
                data: {
                  label: (metaObj && metaObj.label) || s.name,
                  subtype,
                  configuration: { ...(s.configuration || {}) },
                  isConfigured: true,
                  onNodeUpdate: handleNodeUpdate,
                  nodeId: s.id,
                  campaigns: campaigns || [],
                  isCampaignsLoading: isCampaignsLoading || false,
                },
              } as Node;
            },
          );
          setNodes(builtNodes);
          setEdges([]);
        }
      } finally {
        setIsLoading(false);
        setIsInitializing(false);
      }
    };
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [workflow?.id, campaigns, isCampaignsLoading, visitorLists, isVisitorListsLoading]);

  // Update nodes with latest campaigns data
  useEffect(() => {
    if (campaigns || isCampaignsLoading !== undefined) {
      setNodes((nds) =>
        nds.map((node) => ({
          ...node,
          data: {
            ...node.data,
            onNodeUpdate: handleNodeUpdate,
            onDeleteNode: handleNodeDelete,
                          nodeId: node.id,
              campaigns: campaigns || [],
              visitorLists: visitorLists || [],
              isCampaignsLoading: isCampaignsLoading || false,
              isVisitorListsLoading: isVisitorListsLoading || false,
          },
        })),
      );
    }
  }, [campaigns, isCampaignsLoading, visitorLists, isVisitorListsLoading, handleNodeDelete, handleNodeUpdate, setNodes]);

  // Calculate workflow readiness using validation logic
  const workflowValidation = validateWorkflow();
  const isWorkflowReady = workflowValidation.isValid;

  const activateButtonDisabled = (!isWorkflowReady && !workflowActive) || workflow?.id?.startsWith('template-') || workflow?.id?.startsWith('new-from-') || isActivating;

  // Get button content for activate button
  const getActivateButtonContent = () => {
    if (isActivating) {
      return { icon: <Loader2 className="mr-2 h-4 w-4 animate-spin" />, text: workflowActive ? "Pausing..." : "Saving & Activating..." };
    }
    if (workflowActive) {
      return { icon: <Pause className="mr-2 h-4 w-4" />, text: "Pause" };
    }
    if (activateButtonDisabled) {
      // Show concise message in button
      let buttonText = "";
      if (workflow?.id?.startsWith('template-')) {
        buttonText = "Template - Cannot Activate";
      } else if (workflow?.id?.startsWith('new-from-')) {
        buttonText = "Save First";
      } else if (!isWorkflowReady) {
        buttonText = "Configure Workflow";
      }
      return { icon: null, text: buttonText };
    }
    return { icon: <Play className="mr-2 h-4 w-4" />, text: "Activate" };
  };

  const activateButtonContent = getActivateButtonContent();

  const renderNodePalette = () => {
    const triggerTypes = [
      {
        type: "trigger",
        subtype: "campaign_completed",
        name: "Campaign Completed",
        description: "Triggers when a campaign finishes sending all emails",
        icon: "📧",
        color: "#3b82f6",
        disabled: false,
      },
      {
        type: "trigger",
        subtype: "visitor_list_added",
        name: "Visitor List Added",
        description: "Triggers when a contact is added to a visitor list",
        icon: "👥",
        color: "#10b981",
        disabled: false,
      },
      {
        type: "trigger",
        subtype: "score_threshold",
        name: "Score Threshold",
        description: "Triggers when a lead's score reaches a certain level",
        icon: "📊",
        color: "#8b5cf6",
        disabled: true,
      },
      {
        type: "trigger",
        subtype: "crm_field_changed",
        name: "CRM Field Changed",
        description: "Triggers when a field in your CRM is updated",
        icon: "🔄",
        color: "#10b981",
        disabled: true,
      },
      {
        type: "trigger",
        subtype: "time_delay",
        name: "Time Delay",
        description: "Triggers after a specified amount of time passes",
        icon: "⏰",
        color: "#f59e0b",
        disabled: true,
      },
    ];

    const actionTypes = [
      {
        type: "action",
        subtype: "add_to_campaign",
        name: "Add to Campaign",
        description: "Adds leads to a new campaign for follow-up",
        icon: "➕",
        color: "#ef4444",
        disabled: false,
      },
      {
        type: "action",
        subtype: "update_crm",
        name: "Update CRM",
        description: "Updates lead information in your CRM system",
        icon: "📝",
        color: "#06b6d4",
        disabled: true,
      },
      {
        type: "action",
        subtype: "webhook",
        name: "Webhook",
        description: "Sends data to an external system via webhook",
        icon: "🔗",
        color: "#84cc16",
        disabled: true,
      },
      {
        type: "action",
        subtype: "update_score",
        name: "Score Adjustment",
        description: "Increases or decreases a lead's score",
        icon: "⚖️",
        color: "#f97316",
        disabled: true,
      },
    ];

    const conditionTypes = [
      {
        type: "condition",
        subtype: "hierarchical_condition",
        name: "Condition",
        description: "Checks if leads meet specific criteria before proceeding",
        icon: "❓",
        color: "#6366f1",
        defaultConfig: {
          condition: {
            type: "",
            subtype: "",
            subsubtype: "",
          },
        },
      },
    ];

    return (
      <div className="bg-background border-border h-full w-80 overflow-y-auto border-l">
        <div className="border-border border-b p-4">
          <h3 className="text-lg font-semibold">Workflow Elements</h3>
          <p className="text-muted-foreground mt-1 text-sm">
            Click or drag to add to your workflow
          </p>
                      {isCampaignsLoading && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading campaigns...
              </div>
            )}
            {isVisitorListsLoading && (
              <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground">
                <Loader2 className="h-3 w-3 animate-spin" />
                Loading visitor lists...
              </div>
            )}
        </div>

        <div className="space-y-6 p-4">
          {/* Step 1: Entry Triggers */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">
                1
              </div>
              <div>
                <div className="text-foreground text-sm font-semibold">
                  Step 1
                </div>
                <div className="text-muted-foreground text-xs">
                  Start your workflow
                </div>
              </div>
            </div>
            
            <div className="border-border bg-card/50 rounded-lg border">
              <button
                onClick={() => toggleSection("triggers")}
                className="hover:bg-accent/50 flex w-full items-center justify-between rounded-t-lg p-3 text-left transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-500/10 text-blue-500">
                    <span className="text-sm">⚡</span>
                  </div>
                  <div>
                    <div className="text-foreground text-sm font-semibold">
                      Entry Triggers
                    </div>
                    <div className="text-muted-foreground text-xs">
                      Choose how to start your workflow
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${
                    expandedSections.triggers ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expandedSections.triggers && (
                <div className="border-border bg-background/50 space-y-2 border-t p-3">
                  {triggerTypes.map((trigger) => (
                    <div
                      key={trigger.subtype}
                      className={`group rounded-md border p-2.5 transition-all duration-200 ${
                        trigger.disabled
                          ? "border-muted/30 bg-muted/20 cursor-not-allowed opacity-60"
                          : "border-border/50 hover:border-border hover:bg-accent/50 cursor-pointer hover:shadow-sm"
                      }`}
                      draggable={!trigger.disabled}
                      onDragStart={
                        trigger.disabled
                          ? undefined
                          : (e) => onDragStart(e, JSON.stringify(trigger))
                      }
                      onClick={() =>
                        !trigger.disabled && handleCardClick(trigger)
                      }>
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded text-xs ${
                            trigger.disabled
                              ? "bg-muted/50 text-muted-foreground"
                              : "bg-blue-500/10 text-blue-500"
                          }`}>
                          {trigger.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-foreground truncate text-sm font-medium">
                            {trigger.name}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {trigger.description}
                          </div>
                          {trigger.disabled && (
                            <div className="text-muted-foreground text-xs">
                              Coming soon
                            </div>
                          )}
                        </div>
                        {!trigger.disabled && (
                          <div className="text-muted-foreground text-xs opacity-0 transition-opacity group-hover:opacity-100">
                            Add
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step 2: Conditions */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500 text-xs font-bold text-white">
                2
              </div>
              <div>
                <div className="text-foreground text-sm font-semibold">
                  Step 2
                </div>
                <div className="text-muted-foreground text-xs">
                  Control the flow
                </div>
              </div>
            </div>
            
            <div className="border-border bg-card/50 rounded-lg border">
              <button
                onClick={() => toggleSection("conditions")}
                className="hover:bg-accent/50 flex w-full items-center justify-between rounded-t-lg p-3 text-left transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-indigo-500/10 text-indigo-500">
                    <span className="text-sm">🔀</span>
                  </div>
                  <div>
                    <div className="text-foreground text-sm font-semibold">
                      Conditions
                    </div>
                    <div className="text-muted-foreground text-xs">
                      Add decision points to your workflow
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${
                    expandedSections.conditions ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expandedSections.conditions && (
                <div className="border-border bg-background/50 space-y-2 border-t p-3">
                  {conditionTypes.map((cond) => (
                    <div
                      key={cond.subtype}
                      className="border-border/50 hover:border-border hover:bg-accent/50 group cursor-pointer rounded-md border p-2.5 transition-all duration-200 hover:shadow-sm"
                      draggable
                      onDragStart={(e) => onDragStart(e, JSON.stringify(cond))}
                      onClick={() => handleCardClick(cond)}>
                      <div className="flex items-center gap-3">
                        <div className="flex h-6 w-6 items-center justify-center rounded bg-indigo-500/10 text-xs text-indigo-500">
                          {cond.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-foreground truncate text-sm font-medium">
                            {cond.name}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {cond.description}
                          </div>
                        </div>
                        <div className="text-muted-foreground text-xs opacity-0 transition-opacity group-hover:opacity-100">
                          Add
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Step 3: Actions */}
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-rose-500 text-xs font-bold text-white">
                3
              </div>
              <div>
                <div className="text-foreground text-sm font-semibold">
                  Step 3
                </div>
                <div className="text-muted-foreground text-xs">
                  Perform tasks
                </div>
              </div>
            </div>
            
            <div className="border-border bg-card/50 rounded-lg border">
              <button
                onClick={() => toggleSection("actions")}
                className="hover:bg-accent/50 flex w-full items-center justify-between rounded-t-lg p-3 text-left transition-colors">
                <div className="flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-md bg-purple-500/10 text-purple-500">
                    <span className="text-sm">⚙️</span>
                  </div>
                  <div>
                    <div className="text-foreground text-sm font-semibold">
                      Actions
                    </div>
                    <div className="text-muted-foreground text-xs">
                      Define what happens in your workflow
                    </div>
                  </div>
                </div>
                <ChevronDown
                  className={`text-muted-foreground h-4 w-4 transition-transform duration-200 ${
                    expandedSections.actions ? "rotate-180" : ""
                  }`}
                />
              </button>
              {expandedSections.actions && (
                <div className="border-border bg-background/50 space-y-2 border-t p-3">
                  {actionTypes.map((action) => (
                    <div
                      key={action.subtype}
                      className={`group rounded-md border p-2.5 transition-all duration-200 ${
                        action.disabled
                          ? "border-muted/30 bg-muted/20 cursor-not-allowed opacity-60"
                          : "border-border/50 hover:border-border hover:bg-accent/50 cursor-pointer hover:shadow-sm"
                      }`}
                      draggable={!action.disabled}
                      onDragStart={
                        action.disabled
                          ? undefined
                          : (e) => onDragStart(e, JSON.stringify(action))
                      }
                      onClick={() => !action.disabled && handleCardClick(action)}>
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-6 w-6 items-center justify-center rounded text-xs ${
                            action.disabled
                              ? "bg-muted/50 text-muted-foreground"
                              : "bg-purple-500/10 text-purple-500"
                          }`}>
                          {action.icon}
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="text-foreground truncate text-sm font-medium">
                            {action.name}
                          </div>
                          <div className="text-muted-foreground text-xs">
                            {action.description}
                          </div>
                          {action.disabled && (
                            <div className="text-muted-foreground text-xs">
                              Coming soon
                            </div>
                          )}
                        </div>
                        {!action.disabled && (
                          <div className="text-muted-foreground text-xs opacity-0 transition-opacity group-hover:opacity-100">
                            Add
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="bg-background flex h-screen flex-col">
      {/* Header */}
      <div className="bg-background flex items-center justify-between border-b p-4">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="sm" onClick={onClose}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Workflows
          </Button>
          <div className="flex flex-col gap-1">
            <Input
              value={workflowName}
              onChange={(e) => setWorkflowName(e.target.value)}
              placeholder="Workflow name..."
              className="h-auto border-none bg-transparent p-0 text-lg font-semibold focus-visible:ring-0"
            />
            <Input
              value={workflowDescription}
              onChange={(e) => setWorkflowDescription(e.target.value)}
              placeholder="Description..."
              className="text-muted-foreground h-auto border-none bg-transparent p-0 text-sm focus-visible:ring-0"
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={workflowActive ? "default" : "secondary"} className="px-3 py-1">
            {workflowActive ? "Active" : "Draft"}
          </Badge>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={() => {
                // Blur any currently focused element to prevent aria-hidden issues
                if (document.activeElement instanceof HTMLElement) {
                  document.activeElement.blur();
                }

                // Check if this is a pure template workflow (viewing only)
                const isPureTemplateWorkflow = workflow?.id?.startsWith('template-');
                
                if (isPureTemplateWorkflow) {
                  openTemplateActivateModal();
                  return;
                }

                // Check if this is an unsaved template workflow (new-from- prefix)
                const isUnsavedTemplateWorkflow = workflow?.id?.startsWith('new-from-');
                
                if (isUnsavedTemplateWorkflow) {
                  // For unsaved template workflows, show a message that they need to save first
                  toast.error("Please save the workflow before activating it.");
                  return;
                }

                if (!isWorkflowReady) {
                  setValidationMode("activate");
                  setShowValidationModal(true);
                  return;
                }
                
                // If workflow is not active, save and activate it
                if (!workflowActive) {
                  setIsActivating(true);
                  saveWorkflow(true); // Save and activate
                } else {
                  // If workflow is active, just toggle to pause
                  setIsActivating(true);
                  setWorkflowActive(false);
                  // TODO: Call API to pause the workflow
                  setIsActivating(false);
                }
              }}
              disabled={activateButtonDisabled}
              className="h-9 px-4 min-w-[100px]">
              {activateButtonContent.icon}
              {activateButtonContent.text}
            </Button>
            <Button
              variant="outline"
              onClick={handleDeleteWorkflow}
              disabled={isDeleting}
              className="h-9 px-4 min-w-[100px] text-red-600 hover:text-red-700 hover:bg-red-50">
              {isDeleting ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : null}
              {isDeleting ? "Deleting..." : "Delete"}
            </Button>
            <Button 
              onClick={handleSave} 
              disabled={isLoading} 
              className="h-9 px-4 min-w-[100px] bg-green-600 hover:bg-green-700 text-white">
              {isLoading ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Save className="mr-2 h-4 w-4" />
              )}
              {isLoading ? "Saving..." : "Save"}
            </Button>
          </div>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* React Flow Canvas */}
        <div className="relative flex-1">
          {/* Initial Loading State */}
          {isInitializing && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-4" />
                <h3 className="text-foreground mb-2 text-lg font-medium">
                  Loading Workflow
                </h3>
                <p className="text-muted-foreground">
                  Please wait while we load your workflow...
                </p>
              </div>
            </div>
          )}

          {/* Save Loading State */}
          {isLoading && !isInitializing && (
            <div className="absolute inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
              <div className="text-center">
                <Loader2 className="mx-auto h-8 w-8 animate-spin text-primary mb-4" />
                <h3 className="text-foreground mb-2 text-lg font-medium">
                  Saving Workflow
                </h3>
                <p className="text-muted-foreground">
                  Please wait while we save your workflow...
                </p>
              </div>
            </div>
          )}
          
          {/* Empty State */}
          {nodes.length === 0 && !isLoading && !isInitializing && (
            <div className="absolute inset-0 z-0 flex items-center justify-center">
              <div className="text-center">
                <div className="text-muted-foreground mb-4">
                  <svg
                    className="mx-auto h-16 w-16"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M13 10V3L4 14h7v7l9-11h-7z"
                    />
                  </svg>
                </div>
                <h3 className="text-foreground mb-2 text-lg font-medium">
                  Start Building Your Workflow
                </h3>
                <p className="text-muted-foreground max-w-md">
                  Drag triggers and actions from the right panel to create your
                  automated workflow. Connect them to define the flow of your
                  automation.
                </p>
              </div>
            </div>
          )}

          <ReactFlowProvider>
            <ReactFlow
              ref={reactFlowWrapper}
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onInit={onInit}
              onDrop={onDrop}
              onDragOver={onDragOver}
              onDragEnter={onDragEnter}
              onDragLeave={onDragLeave}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              colorMode="dark"
              defaultEdgeOptions={{
                type: "custom",
                animated: false,
              }}
              edgeTypes={edgeTypes}
              className={`bg-background ${isDragOver ? "ring-2 ring-blue-500 ring-offset-2" : ""}`}>
              <Controls />
              <Background color="hsl(var(--muted-foreground))" gap={20} />
            </ReactFlow>
          </ReactFlowProvider>
        </div>

        {/* Right Sidebar - Workflow Elements Only */}
        <div className="flex">
          {/* Node Palette */}
          {renderNodePalette()}
        </div>
      </div>

      {/* Workflow Validation Modal */}
      <WorkflowValidationModal
        isOpen={showValidationModal}
        onClose={() => {
          setShowValidationModal(false);
          setValidationMode("save");
        }}
        onEdit={() => {
          setShowValidationModal(false);
          setValidationMode("save");
          // User can continue editing the workflow
        }}
        onSaveAnyway={() => {
          setShowValidationModal(false);
          const shouldActivate = validationMode === "activate";
          saveWorkflow(shouldActivate);
        }}
        errors={workflowValidation.errors}
        workflowName={workflowName}
        mode={validationMode}
      />
    </div>
  );
}

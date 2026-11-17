import React, { useState, useCallback, FC, useEffect, useMemo } from "react";
import { Button } from "@/client/components/ui/button";
import {
  PlusIcon,
  TrashIcon,
  ClockIcon,
  MinusCircleIcon,
} from "@heroicons/react/24/outline";
import {
  ReactFlow,
  Node,
  Edge,
  Controls,
  Background,
  useNodesState,
  useEdgesState,
  Connection,
  NodeTypes,
  EdgeTypes,
  Panel,
  MiniMap,
  ReactFlowProvider,
  Handle,
  Position,
  EdgeProps,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  CustomLinkedInWorkflow,
  WorkflowNode,
  WorkflowAction,
  LinkedInActionType,
  LinkedInConditionType,
  LINKEDIN_ACTION_DEFINITIONS,
  LINKEDIN_CONDITION_DEFINITIONS,
  DelayConfig,
  WorkflowConnection as WorkflowConnectionProps,
} from "@/types/linkedin-workflow";
import dagre from "dagre";
import { InformationCircleIcon } from "@heroicons/react/24/solid";
import { EyeIcon, Info } from "lucide-react";

const dagreGraph = new dagre.graphlib.Graph();
dagreGraph.setDefaultEdgeLabel(() => ({}));

// Define the spacing type interface
interface SpacingConfig {
  verticalSpacing: number;
  horizontalSpacing: number;
  minNodeSeparation: number;
  levelSpacing: number;
  compactThreshold: number;
  minEdgeLength: number; // Add minimum edge length requirement
}

const getLayoutedElements = (
  nodes: Node[],
  edges: Edge[],
  previewMode: boolean = false,
) => {
  if (nodes.length === 0) {
    return { nodes, edges };
  }

  // Enhanced dynamic spacing with proper edge length consideration
  const getAdaptiveSpacing = (
    totalNodes: number,
    maxDepth: number,
    branchingFactor: number,
  ): SpacingConfig => {
    // Base constants for minimal yet readable spacing
    const baseVertical = 120; // Increased for better edge visibility
    const baseHorizontal = 80; // Increased for horizontal edge clarity
    const minSeparation = 40;
    const minEdgeLength = 100; // Minimum edge length requirement

    // Dynamic scaling factors
    const densityFactor = Math.min(2, Math.sqrt(totalNodes / 8));
    const depthFactor = Math.min(1.5, maxDepth / 4);
    const branchFactor = Math.min(1.8, Math.sqrt(branchingFactor));

    return {
      verticalSpacing: Math.max(
        baseVertical,
        baseVertical * depthFactor,
        minEdgeLength,
      ),
      horizontalSpacing: Math.max(
        baseHorizontal,
        baseHorizontal * branchFactor * 0.8,
      ),
      minNodeSeparation: Math.max(
        minSeparation * densityFactor,
        minEdgeLength * 0.6,
      ),
      levelSpacing: 20 * Math.max(1, depthFactor),
      compactThreshold: totalNodes > 15 ? 0.85 : 1.0, // Less aggressive compression
      minEdgeLength: minEdgeLength,
    };
  };

  // Build tree structure with analytics
  const nodesMap = new Map(nodes.map((n) => [n.id, n]));
  const childrenMap = new Map<string, string[]>();
  const parentMap = new Map<string, string>();
  const depthMap = new Map<string, number>();
  const subtreeSizeMap = new Map<string, number>();

  nodes.forEach((node) => childrenMap.set(node.id, []));
  edges.forEach((edge) => {
    if (childrenMap.has(edge.source)) {
      childrenMap.get(edge.source)?.push(edge.target);
      parentMap.set(edge.target, edge.source);
    }
  });

  const rootNode = nodes.find((n) => !parentMap.has(n.id));
  if (!rootNode) {
    return { nodes, edges };
  }

  // Calculate tree metrics for dynamic spacing
  const calculateTreeMetrics = (nodeId: string, depth: number): number => {
    depthMap.set(nodeId, depth);
    const children = childrenMap.get(nodeId) || [];

    if (children.length === 0) {
      subtreeSizeMap.set(nodeId, 1);
      return 1;
    }

    const subtreeSize =
      1 +
      children.reduce(
        (sum, childId) => sum + calculateTreeMetrics(childId, depth + 1),
        0,
      );
    subtreeSizeMap.set(nodeId, subtreeSize);
    return subtreeSize;
  };

  calculateTreeMetrics(rootNode.id, 0);

  const maxDepth = Math.max(...depthMap.values());
  const maxBranching = Math.max(
    ...Array.from(childrenMap.values()).map((children) => children.length),
  );
  const spacing = getAdaptiveSpacing(nodes.length, maxDepth, maxBranching);

  // Simple layout algorithm
  const positions = new Map<string, { x: number; y: number }>();
  const nodeWidth = 200;
  const nodeHeight = 60;
  const verticalSpacing = 120;
  const horizontalSpacing = 280;
  const branchOffset = 350;

  // Position nodes level by level
  const positionNode = (nodeId: string, preferredX: number, level: number) => {
    const y = level * verticalSpacing;
    let x = preferredX;

    // Find a free horizontal position if preferred is occupied
    let attempts = 0;
    while (attempts < 20) {
      const occupied = Array.from(positions.values()).some(
        (pos) =>
          Math.abs(pos.x - x) < horizontalSpacing &&
          Math.abs(pos.y - y) < verticalSpacing,
      );
      if (!occupied) {
        break;
      }

      x =
        preferredX +
        (attempts % 2 === 0 ? 1 : -1) *
          Math.ceil(attempts / 2) *
          horizontalSpacing;
      attempts++;
    }

    positions.set(nodeId, { x, y });
    return x;
  };

  // Start with root node at top for better preview visibility
  positionNode(rootNode.id, 0, 0);

  // Process each level
  const maxLevel = Math.max(...depthMap.values());
  for (let currentLevel = 0; currentLevel < maxLevel; currentLevel++) {
    const currentLevelNodes = Array.from(depthMap.entries())
      .filter(([_, level]) => level === currentLevel)
      .map(([nodeId, _]) => nodeId);

    currentLevelNodes.forEach((nodeId) => {
      const children = childrenMap.get(nodeId) || [];
      const parentPos = positions.get(nodeId);
      if (!parentPos || children.length === 0) {
        return;
      }

      if (children.length === 1) {
        // Single child - position directly below parent
        const childLevel = depthMap.get(children[0]) || 0;
        positionNode(children[0], parentPos.x, childLevel);
      } else if (children.length === 2) {
        // Binary decision - position left and right
        const outgoingEdges = edges.filter((e) => e.source === nodeId);
        const leftChild = children.find((childId) => {
          const edge = outgoingEdges.find((e) => e.target === childId);
          return (
            edge?.sourceHandle === "false" ||
            edge?.sourceHandle === "not_accepted"
          );
        });
        const rightChild = children.find((childId) => {
          const edge = outgoingEdges.find((e) => e.target === childId);
          return (
            edge?.sourceHandle === "true" || edge?.sourceHandle === "accepted"
          );
        });

        if (leftChild && rightChild) {
          const leftLevel = depthMap.get(leftChild) || 0;
          const rightLevel = depthMap.get(rightChild) || 0;

          positionNode(leftChild, parentPos.x - branchOffset, leftLevel);
          positionNode(rightChild, parentPos.x + branchOffset, rightLevel);
        }
      } else {
        // Multiple children - distribute evenly
        const childLevel = depthMap.get(children[0]) || 0;
        const totalWidth = (children.length - 1) * horizontalSpacing;
        const startX = parentPos.x - totalWidth / 2;

        children.forEach((childId, index) => {
          const childX = startX + index * horizontalSpacing;
          positionNode(childId, childX, childLevel);
        });
      }
    });
  }

  // Apply positions to nodes
  positions.forEach((pos, nodeId) => {
    const node = nodesMap.get(nodeId);
    if (node) {
      const nodeW = node.type === "addEnd" ? 160 : nodeWidth;
      node.position = {
        x: pos.x - nodeW / 2,
        y: pos.y - nodeHeight / 2,
      };
    }
  });

  // Smart normalization with adequate margins for edge visibility
  const allNodes = Array.from(nodesMap.values());
  const bounds = {
    minX: Math.min(...allNodes.map((n) => n.position?.x || 0)),
    minY: Math.min(...allNodes.map((n) => n.position?.y || 0)),
    maxX: Math.max(
      ...allNodes.map(
        (n) => (n.position?.x || 0) + (n.type === "addEnd" ? 160 : 200),
      ),
    ),
    maxY: Math.max(
      ...allNodes.map(
        (n) => (n.position?.y || 0) + (n.type === "addEnd" ? 45 : 60),
      ),
    ),
  };

  const margin = Math.max(30, spacing.minNodeSeparation);
  const offsetX = bounds.minX < 0 ? -bounds.minX + margin : margin;
  const offsetY = bounds.minY < 0 ? -bounds.minY + margin : margin;

  // For preview mode, ensure the workflow starts from the top
  const finalOffsetY = previewMode ? margin : offsetY;

  allNodes.forEach((node) => {
    if (node.position) {
      node.position.x += offsetX;
      node.position.y += finalOffsetY;
    }
  });

  // Enhanced overlap resolution maintaining edge lengths
  resolveAnyRemainingOverlaps(allNodes, spacing);

  return {
    nodes: allNodes,
    edges,
  };
};

// Enhanced overlap resolution that maintains proper edge lengths
const resolveAnyRemainingOverlaps = (nodes: Node[], spacing: SpacingConfig) => {
  const getNodeBounds = (node: Node) => {
    let width = 200,
      height = 50;
    if (node.type === "addEnd") {
      width = 140;
      height = 45;
    }
    if (node.data?.label && typeof node.data.label === "string") {
      const labelLength = node.data.label.length;
      width = Math.max(width, Math.min(labelLength * 8 + 40, 280));
    }
    if (nodes.length > 20) {
      width *= 0.92;
      height *= 0.95;
    }
    return { width, height };
  };

  const hasOverlap = (nodeA: Node, nodeB: Node): boolean => {
    if (!nodeA.position || !nodeB.position) {
      return false;
    }

    const boundsA = getNodeBounds(nodeA);
    const boundsB = getNodeBounds(nodeB);

    const dx = Math.abs(
      nodeA.position.x +
        boundsA.width / 2 -
        (nodeB.position.x + boundsB.width / 2),
    );
    const dy = Math.abs(
      nodeA.position.y +
        boundsA.height / 2 -
        (nodeB.position.y + boundsB.height / 2),
    );

    // More conservative overlap detection to maintain edge visibility
    const minXDistance =
      (boundsA.width + boundsB.width) / 2 + spacing.minNodeSeparation;
    const minYDistance = (boundsA.height + boundsB.height) / 2 + 20;

    return dx < minXDistance && dy < minYDistance;
  };

  // Overlap resolution with edge length preservation
  for (let i = 0; i < nodes.length; i++) {
    for (let j = i + 1; j < nodes.length; j++) {
      if (hasOverlap(nodes[i], nodes[j])) {
        const nodeA = nodes[i];
        const nodeB = nodes[j];

        if (nodeA.position && nodeB.position) {
          const boundsA = getNodeBounds(nodeA);
          const boundsB = getNodeBounds(nodeB);

          // Calculate required separation maintaining minimum edge length
          const requiredXSeparation =
            (boundsA.width + boundsB.width) / 2 + spacing.minNodeSeparation;
          const currentXDistance = Math.abs(
            nodeA.position.x - nodeB.position.x,
          );

          if (currentXDistance < requiredXSeparation) {
            const displacement =
              (requiredXSeparation - currentXDistance) / 2 + 10;

            // Move nodes apart horizontally
            if (nodeA.position.x < nodeB.position.x) {
              nodeA.position.x -= displacement;
              nodeB.position.x += displacement;
            } else {
              nodeA.position.x += displacement;
              nodeB.position.x -= displacement;
            }
          }
        }
      }
    }
  }
};

// Helper function to get all ancestor node types as an array
const getAncestors = (
  startNodeId: string,
  nodes: WorkflowNode[],
  connections: WorkflowConnectionProps[],
): string[] => {
  // Return an array of strings
  const ancestors: string[] = []; // Not a Set
  const queue: string[] = [];

  connections.forEach((conn) => {
    if (conn.targetId === startNodeId) {
      queue.push(conn.sourceId);
    }
  });

  const visited = new Set<string>(queue);

  while (queue.length > 0) {
    const currentNodeId = queue.shift()!;
    const currentNode = nodes.find((n) => n.id === currentNodeId);

    if (currentNode) {
      ancestors.push(currentNode.type); // Push to array
      connections.forEach((conn) => {
        if (conn.targetId === currentNodeId && !visited.has(conn.sourceId)) {
          visited.add(conn.sourceId);
          queue.push(conn.sourceId);
        }
      });
    }
  }
  return ancestors;
};

// This helper understands the state of the workflow at a given point
const getPathContext = (
  startNodeId: string,
  workflow: CustomLinkedInWorkflow,
): {
  hasInviteBeenSent: boolean;
  isConnected: boolean;
  hasMessaged: boolean;
  conditions: Set<LinkedInConditionType>;
} => {
  const context = {
    hasInviteBeenSent: false,
    isConnected: false,
    hasMessaged: false,
    conditions: new Set<LinkedInConditionType>(),
  };

  let currentNodeId: string | undefined = startNodeId;
  const visited = new Set<string>();

  while (currentNodeId && !visited.has(currentNodeId)) {
    visited.add(currentNodeId);

    const node = workflow.nodes.find((n) => n.id === currentNodeId);
    if (node && (node.type === "message" || node.type === "inmail")) {
      context.hasMessaged = true;
    }
    if (node?.type === "if_connected" || node?.type === "if_responded") {
      context.conditions.add(node.type);
    }

    const incomingEdge = workflow.connections.find(
      (c) => c.targetId === currentNodeId,
    );
    if (!incomingEdge) {
      break;
    }

    const parentNode = workflow.nodes.find(
      (n) => n.id === incomingEdge.sourceId,
    );
    if (!parentNode) {
      break;
    }

    if (parentNode.type === "send_invite") {
      context.hasInviteBeenSent = true;
      if (incomingEdge.sourceHandle === "accepted") {
        context.isConnected = true;
      }
    }

    if (
      parentNode.type === "if_connected" &&
      incomingEdge.sourceHandle === "true"
    ) {
      context.isConnected = true;
    }

    currentNodeId = parentNode.id;
  }

  return context;
};

// Custom Node Components
const ActionNode: FC<{
  data: {
    label: string;
    type: LinkedInActionType;
    isSelected: boolean;
    onDelete: () => void;
    onSelect: () => void;
    previewMode?: boolean;
    isFirstMessage?: boolean;
    messageIndex?: number;
    onMessageClick?: (messageIndex: number) => void;
  };
}> = ({ data }) => {
  const {
    label,
    type,
    isSelected,
    onDelete,
    onSelect,
    previewMode = false,
    isFirstMessage = false,
    messageIndex,
    onMessageClick,
  } = data;

  // Check if this node should be protected from deletion
  const isProtected = type === "ai_reply" || type === "end_of_sequence";
  const definition = LINKEDIN_ACTION_DEFINITIONS[type as LinkedInActionType];
  return (
    <div
      className={`w-56 rounded-lg border border-zinc-600 bg-zinc-800 p-3 shadow-lg transition-all ${!previewMode ? "cursor-pointer" : ""} ${isSelected ? "ring-2 ring-blue-400" : "hover:ring-1 hover:ring-zinc-500"} ${previewMode ? "pointer-events-none" : ""}`}
      onClick={(_e) => {
        if (!previewMode) {
          onSelect();
        }
      }}>
      <Handle type="target" position={Position.Top} className="h-3 w-3" />
      <div
        className={`flex items-center gap-3 ${previewMode ? "pointer-events-auto" : ""}`}>
        <span className="text-sm">{definition?.icon}</span>
        <span className="flex-1 text-sm font-medium text-white">{label}</span>
        <div className="flex items-center gap-2">
          {type === "ai_reply" && (
            <div className="group relative">
              <InformationCircleIcon className="h-4 w-4 text-zinc-400" />
              <div className="absolute bottom-full mb-2 hidden w-56 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                This step automatically sends a reply using the AI Response
                Handler, if it's enabled in your campaign settings.
              </div>
            </div>
          )}

          {type === "message" && isFirstMessage && (
            <div className="group relative">
              <InformationCircleIcon className="h-4 w-4 text-zinc-400" />
              <div className="absolute bottom-full mb-2 hidden w-64 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                We are assuming all prospects are connected. If your prospects
                are not connected, first send a connection request or send an
                InMail message if you have a Sales Navigator account.
              </div>
            </div>
          )}

          {(type === "message" || type === "inmail") &&
            messageIndex &&
            onMessageClick && (
              <div className="group relative">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onMessageClick(messageIndex);
                  }}
                  className="pointer-events-auto relative z-20 cursor-pointer rounded-full p-1 text-zinc-400 transition-colors hover:bg-zinc-700 hover:text-white">
                  <EyeIcon className="h-4 w-4" />
                </button>
              </div>
            )}
        </div>
        {!previewMode && !isProtected && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete();
            }}
            className="pointer-events-auto text-zinc-400 opacity-60 hover:opacity-100"
            type="button">
            <TrashIcon className="h-4 w-4" />
          </button>
        )}
      </div>
      {type === "send_invite" ? (
        <>
          <Handle
            type="source"
            position={Position.Bottom}
            id="not_accepted"
            className="h-3 w-3 bg-red-400"
            style={{ left: "25%" }}
          />
          <Handle
            type="source"
            position={Position.Bottom}
            id="accepted"
            className="h-3 w-3 bg-green-400"
            style={{ left: "75%" }}
          />
        </>
      ) : (
        <Handle type="source" position={Position.Bottom} className="h-3 w-3" />
      )}
    </div>
  );
};

const ConditionNode: FC<{
  data: {
    label: string;
    type: LinkedInConditionType;
    isSelected: boolean;
    onDelete: () => void;
    onSelect: () => void;
    previewMode?: boolean;
  };
}> = ({ data }) => {
  const {
    label,
    type,
    isSelected,
    onDelete,
    onSelect,
    previewMode = false,
  } = data;

  // Check if this node should be protected from deletion
  const isProtected = type === "if_responded";
  const definition =
    LINKEDIN_CONDITION_DEFINITIONS[type as LinkedInConditionType];
  return (
    <div
      className={`w-56 rounded-lg border border-purple-500 bg-zinc-800 p-3 shadow-lg transition-all ${!previewMode ? "cursor-pointer" : ""} ${isSelected ? "ring-2 ring-blue-400" : "hover:ring-1 hover:ring-zinc-500"} ${previewMode ? "pointer-events-none" : ""}`}
      onClick={(_e) => {
        if (!previewMode) {
          onSelect();
        }
      }}>
      <Handle type="target" position={Position.Top} className="h-3 w-3" />
      <div
        className={`flex items-center gap-3 ${previewMode ? "pointer-events-auto" : ""}`}>
        <span className="text-purple-400">{definition?.icon}</span>
        <span className="flex-1 text-sm font-medium text-white">{label}</span>

        {!previewMode && !isProtected && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onDelete();
            }}
            className="pointer-events-auto text-zinc-400 opacity-60 hover:opacity-100"
            type="button">
            <TrashIcon className="h-4 w-4" />
          </button>
        )}
      </div>

      <Handle
        type="source"
        position={Position.Bottom}
        id="false"
        className="h-3 w-3 bg-red-400"
        style={{ left: "25%" }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        id="true"
        className="h-3 w-3 bg-green-400"
        style={{ left: "75%" }}
      />
    </div>
  );
};

const AddEndNode: FC<{
  data: {
    onAddNode: (
      actionType?: LinkedInActionType,
      conditionType?: LinkedInConditionType,
    ) => void;
    onEndSequence: () => void;
    isActionDisabled: (
      type: LinkedInActionType | LinkedInConditionType,
    ) => boolean;
    // --- NEW PROP ---
    // This function provides the specific reason an action is disabled.
    getDisabledReason: (
      type: LinkedInActionType | LinkedInConditionType,
    ) => string | null;
    showAddMenu: boolean;
    onShowAddMenu: (show: boolean) => void;
    hasValidationError?: boolean;
    workflow: CustomLinkedInWorkflow;
  };
}> = ({ data }) => {
  const {
    onAddNode,
    onEndSequence,
    isActionDisabled,
    getDisabledReason, // Destructure the new function
    showAddMenu,
    onShowAddMenu,
    hasValidationError = false,
    workflow,
  } = data;

  // Separate enabled and disabled actions
  const allActions = Object.entries(LINKEDIN_ACTION_DEFINITIONS).filter(
    ([type]) => type !== "ai_reply" && type !== "end_of_sequence",
  );

  // Create fixed message options
  const messageOptions = [
    { type: "message", label: "Message 1" },
    { type: "message", label: "Message 2" },
    { type: "message", label: "Message 3" },
    { type: "message", label: "Message 4" },
  ];

  const inmailOptions = [
    {
      type: "inmail",
      label: "InMail Message 1 (uses Sales Navigator)",
      requiresSalesNav: true,
    },
    {
      type: "inmail",
      label: "InMail Message 2 (uses Sales Navigator)",
      requiresSalesNav: true,
    },
    {
      type: "inmail",
      label: "InMail Message 3 (uses Sales Navigator)",
      requiresSalesNav: true,
    },
    {
      type: "inmail",
      label: "InMail Message 4 (uses Sales Navigator)",
      requiresSalesNav: true,
    },
  ];

  // Get existing message counts in the workflow
  const existingMessages = workflow.nodes.filter(
    (n: WorkflowNode) => n.type === "message",
  ).length;
  const existingInmails = workflow.nodes.filter(
    (n: WorkflowNode) => n.type === "inmail",
  ).length;

  // Filter regular actions (excluding message and inmail)
  const regularActions = allActions.filter(
    ([type]) => type !== "message" && type !== "inmail",
  );

  const enabledRegularActions = regularActions.filter(
    ([type]) => !isActionDisabled(type as LinkedInActionType),
  );
  const disabledRegularActions = regularActions.filter(([type]) =>
    isActionDisabled(type as LinkedInActionType),
  );

  // Filter message options based on what's already added
  const enabledMessageOptions = messageOptions.filter(
    (_, index) => !existingInmails && index === existingMessages,
  );
  const disabledMessageOptions = messageOptions.filter(
    (_, index) => index >= existingMessages + 1,
  );

  // Filter inmail options based on what's already added
  const enabledInmailOptions = inmailOptions.filter(
    (_, index) => !existingMessages && index === existingInmails,
  );
  const disabledInmailOptions = inmailOptions.filter(
    (_, index) => index >= existingInmails + 1,
  );

  // Separate enabled and disabled conditions
  const allConditions = Object.entries(LINKEDIN_CONDITION_DEFINITIONS);
  const enabledConditions = allConditions.filter(
    ([type]) => !isActionDisabled(type as LinkedInConditionType),
  );
  const disabledConditions = allConditions.filter(([type]) =>
    isActionDisabled(type as LinkedInConditionType),
  );

  return (
    <div className="relative flex w-56 justify-center">
      <Handle
        type="target"
        position={Position.Top}
        className="!h-0 !w-0 !border-0"
      />
      <div
        className={`flex overflow-hidden rounded-lg border bg-zinc-800 text-sm ${
          hasValidationError
            ? "border-red-500 shadow-lg shadow-red-500/20"
            : "border-zinc-600"
        }`}>
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onShowAddMenu(!showAddMenu);
          }}
          className="flex items-center gap-2 border-r border-zinc-600 px-4 py-2 text-white hover:bg-zinc-700"
          type="button">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border border-zinc-400 bg-zinc-800">
            <PlusIcon className="h-3 w-3 text-white" />
          </div>
          Add
        </button>
        <button
          className="flex items-center gap-2 px-4 py-2 text-white hover:bg-zinc-700"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onEndSequence();
          }}
          type="button">
          <div className="flex h-4 w-4 items-center justify-center rounded-full border border-zinc-400 bg-zinc-800">
            <div className="h-1.5 w-1.5 rounded-full bg-white" />
          </div>
          End
        </button>
      </div>

      {/* --- RESTRUCTURED MENU --- */}
      {showAddMenu && (
        <div className="absolute left-1/2 top-full z-50 mt-2 max-h-[550px] min-w-[340px] -translate-x-1/2 overflow-hidden rounded-lg border border-zinc-600 bg-zinc-800 p-2 shadow-lg">
          <div className="nowheel nodrag max-h-[424px] overflow-y-auto pr-1">
            {/* --- ACTIONS --- */}
            <p className="mb-2 px-2 text-xs font-medium text-zinc-400">
              Actions:
            </p>
            {/* Regular Actions */}
            {enabledRegularActions.map(([type, def]) => (
              <button
                key={type}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddNode(type as LinkedInActionType);
                  onShowAddMenu(false);
                }}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                type="button">
                <span className="text-sm">{def.icon}</span> {def.label}
              </button>
            ))}
            {/* Divider between regular actions and messages */}
            {enabledRegularActions.length > 0 &&
              (enabledMessageOptions.length > 0 ||
                enabledInmailOptions.length > 0) && (
                <div className="my-2 h-px bg-zinc-700" />
              )}
            {/* Message Options */}
            {enabledMessageOptions.map((option, index) => (
              <button
                key={`message-${index}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddNode("message");
                  onShowAddMenu(false);
                }}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                type="button">
                <span className="text-sm">💬</span> {option.label}
              </button>
            ))}

            {/* InMail Options */}
            {enabledInmailOptions.map((option, index) => (
              <button
                key={`inmail-${index}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  onAddNode("inmail");
                  onShowAddMenu(false);
                }}
                className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                type="button">
                <span className="text-sm">✉️</span> {option.label}
              </button>
            ))}

            {/* Divider between enabled and disabled */}
            {(enabledRegularActions.length > 0 ||
              enabledMessageOptions.length > 0 ||
              enabledInmailOptions.length > 0) &&
              (disabledRegularActions.length > 0 ||
                disabledMessageOptions.length > 0 ||
                disabledInmailOptions.length > 0) && (
                <div className="my-2 h-px bg-zinc-700" />
              )}

            {/* Disabled Regular Actions */}
            {disabledRegularActions.map(([type, def]) => (
              <div key={type} className="group relative">
                <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                  <span className="text-sm">{def.icon}</span>
                  <span>{def.label}</span>
                  <Info className="ml-auto h-4 w-4 text-zinc-400" />
                </div>
                <div className="absolute bottom-full z-10 mb-2 hidden w-56 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                  {getDisabledReason(type as LinkedInActionType) ||
                    "This action is not available at this step."}
                </div>
              </div>
            ))}
            {/* Disabled Message Options */}
            {disabledMessageOptions.map((option, index) => (
              <div key={`disabled-message-${index}`} className="group relative">
                <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                  <span className="text-sm">💬</span>
                  <span>{option.label}</span>
                  <Info className="ml-auto h-4 w-4 text-zinc-400" />
                </div>
                <div className="absolute bottom-full z-10 mb-2 hidden w-64 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                  {existingMessages >= 4
                    ? "Maximum 4 messages allowed"
                    : `Add Message ${existingMessages + 1} first`}
                </div>
              </div>
            ))}

            {/* Disabled InMail Options */}
            {disabledInmailOptions.map((option, index) => (
              <div key={`disabled-inmail-${index}`} className="group relative">
                <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                  <span className="text-sm">✉️</span>
                  <span>{option.label}</span>
                  <Info className="ml-auto h-4 w-4 text-zinc-400" />
                </div>
                <div className="absolute bottom-full z-10 mb-2 hidden w-64 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                  {existingInmails >= 4
                    ? "Maximum 4 InMail messages allowed"
                    : `Add InMail Message ${existingInmails + 1} first`}
                </div>
              </div>
            ))}

            {/* --- CONDITIONS --- */}
            {(enabledConditions.length > 0 ||
              disabledConditions.length > 0) && (
              <>
                <p className="mb-2 mt-3 px-2 text-xs font-medium text-zinc-400">
                  Conditions:
                </p>
                {enabledConditions.map(([type, def]) => (
                  <button
                    key={type}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      onAddNode(undefined, type as LinkedInConditionType);
                      onShowAddMenu(false);
                    }}
                    className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                    type="button">
                    <span className="text-sm">{def.icon}</span> {def.label}
                  </button>
                ))}
                {/* Divider */}
                {enabledConditions.length > 0 &&
                  disabledConditions.length > 0 && (
                    <div className="my-2 h-px bg-zinc-700" />
                  )}
                {disabledConditions.map(([type, def]) => (
                  <div key={type} className="group relative">
                    <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                      <span className="text-sm">{def.icon}</span>
                      <span>{def.label}</span>
                      <Info className="ml-auto h-4 w-4 text-zinc-400" />
                    </div>
                    <div className="absolute bottom-full z-10 mb-2 hidden w-56 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                      {getDisabledReason(type as LinkedInConditionType) ||
                        "This condition is not available at this step."}
                    </div>
                  </div>
                ))}
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

const EndNode: FC<{
  data: {
    label: string;
    description?: string;
    onDelete: () => void;
    workflow?: CustomLinkedInWorkflow;
    nodeId?: string;
  };
}> = ({ data }) => {
  // Check if this node should be protected from deletion
  // Only protect if it's "End of sequence" AND its parent is "Send AI reply"
  let isProtected = false;
  if (data.label === "End of sequence" && data.workflow && data.nodeId) {
    const incomingConnection = data.workflow.connections.find(
      (conn) => conn.targetId === data.nodeId,
    );
    if (incomingConnection) {
      const parentNode = data.workflow.nodes.find(
        (node) => node.id === incomingConnection.sourceId,
      );
      isProtected = parentNode?.type === "ai_reply";
    }
  }
  return (
    <div className="w-56 rounded-lg border border-zinc-600 bg-zinc-800 p-3 shadow-lg">
      <Handle type="target" position={Position.Top} className="h-3 w-3" />
      <div className="flex items-center gap-3">
        <MinusCircleIcon className="h-5 w-5 text-zinc-400" />
        <span className="flex-1 text-sm font-medium text-white">
          {data.label}
        </span>
        {!isProtected && (
          <button
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              data.onDelete();
            }}
            className="text-zinc-400 opacity-60 hover:opacity-100"
            type="button">
            <TrashIcon className="h-4 w-4" />
          </button>
        )}
      </div>
      {data.description && (
        <p className="mt-2 text-center text-xs text-zinc-500">
          {data.description}
        </p>
      )}
    </div>
  );
};

const CustomEdge: FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  data,
}) => {
  // Manually create the path for a 90-degree step edge
  const path = `M ${sourceX},${sourceY} V ${(sourceY + targetY) / 2} H ${targetX} V ${targetY}`;
  // Manually calculate the center point for labels and buttons
  const labelX = (sourceX + targetX) / 2;
  const labelY = (sourceY + targetY) / 2;

  const { delay, onDelayClick, label, labelClass } =
    (data as {
      delay?: DelayConfig;
      onDelayClick?: () => void;
      label?: string;
      labelClass?: string;
    }) || {};

  return (
    <>
      <path
        id={id}
        d={path}
        fill="none"
        strokeWidth={2}
        style={{
          strokeDasharray: "4 4",
          stroke: "#76797f",
          strokeOpacity: 0.8,
        }}
      />

      {label && (
        <text
          x={labelX}
          y={labelY}
          dy={delay ? -12 : -5}
          textAnchor="middle"
          className={`font-semibold ${labelClass || "fill-zinc-400"}`}>
          {label}
        </text>
      )}

      {delay && (
        <foreignObject
          x={labelX - 60}
          y={labelY - (delay && label ? 5 : 20)}
          width="120"
          height="40"
          className="overflow-visible"
          requiredExtensions="http://www.w3.org/1999/xhtml">
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              height: "100%",
            }}>
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelayClick?.();
              }}
              className="flex cursor-pointer items-center gap-1.5 rounded-full bg-indigo-600 px-5 py-1 text-xs font-medium text-white shadow-lg transition hover:bg-indigo-500">
              <div className="mr-1 flex items-center justify-center">
                <ClockIcon className="h-4 w-4" />
              </div>
              <div className="whitespace-nowrap">
                {delay.value}{" "}
                {delay.unit === "days"
                  ? delay.value > 1
                    ? "days"
                    : "day"
                  : delay.value > 1
                    ? "hours"
                    : "hour"}
              </div>
            </button>
          </div>
        </foreignObject>
      )}
    </>
  );
};

const nodeTypes: NodeTypes = {
  action: ActionNode,
  condition: ConditionNode,
  addEnd: AddEndNode,
  end: EndNode,
};

const edgeTypes: EdgeTypes = {
  custom: CustomEdge, // Use 'custom' as the type name
};

interface WorkflowBuilderProps {
  workflow: CustomLinkedInWorkflow;
  onWorkflowChange: (workflow: CustomLinkedInWorkflow) => void;
  onClose: () => void;
  onSave: (workflowName?: string, workflowDescription?: string) => void;
  previewMode?: boolean; // New prop for preview mode
  isLoading?: boolean; // Loading state for save button
  isSaveDisabled?: boolean; // Disable save/select functionality
  isEditMode?: boolean; // New prop for edit mode
  sellerPersonas?: Array<{
    linkedin_accounts?: Array<{
      linkedin_account_type?: string;
    }>;
  }>;
  emailSequences?: Array<{
    persona: {
      name: string;
      title?: string;
      company_name?: string;
    };
    emails: { body_text: string }[];
  }>;
}

export function WorkflowBuilder({
  workflow,
  onWorkflowChange,
  onSave,
  onClose,
  previewMode = false, // Default to false
  isLoading = false, // Default to false
  isSaveDisabled = false, // Default to false
  isEditMode = false, // Default to false
  sellerPersonas = [],
  emailSequences = [],
}: WorkflowBuilderProps) {
  // Add state to track if validation error should be shown
  const [showValidationError, setShowValidationError] = useState(false);
  // Add state for save modal
  const [showSaveModal, setShowSaveModal] = useState(false);
  const [workflowName, setWorkflowName] = useState("");
  const [workflowDescription, setWorkflowDescription] = useState(
    workflow.description || "",
  );

  // Validation function to check if all branches end with "End of sequence"
  // New, more robust validation function
  const validateWorkflow = () => {
    const invalidNodeIds = new Set<string>();

    for (const node of workflow.nodes) {
      if (node.type === "end_of_sequence") {
        continue; // End nodes are always valid leaves
      }

      if ("branches" in node) {
        // For Condition nodes
        const hasTrueBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "true",
        );
        const hasFalseBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "false",
        );
        if (!hasTrueBranch || !hasFalseBranch) {
          invalidNodeIds.add(node.id);
        }
      } else if (node.type === "send_invite") {
        // For Send Invite nodes
        const hasAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "accepted",
        );
        const hasNotAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "not_accepted",
        );
        if (!hasAccepted || !hasNotAccepted) {
          invalidNodeIds.add(node.id);
        }
      } else {
        // For all other Action nodes
        const isLeaf = !workflow.connections.some(
          (c) => c.sourceId === node.id,
        );
        if (isLeaf) {
          invalidNodeIds.add(node.id);
        }
      }
    }

    const invalidNodeCount = invalidNodeIds.size;
    return {
      isValid: invalidNodeCount === 0,
      invalidNodeIds: Array.from(invalidNodeIds),
      message:
        invalidNodeCount > 0
          ? `All branches must end with an "End of sequence" step. Found ${invalidNodeCount} incomplete branch(es).`
          : "",
    };
  };
  // Helper function to check if there's a path between two nodes

  const handleSaveClick = () => {
    const validation = validateWorkflow();
    if (!validation.isValid) {
      // Show validation error state
      setShowValidationError(true);
      return;
    }
    if (isEditMode) {
      onSave();
    } else {
      setShowSaveModal(true);
    }
  };

  const handleSaveWithName = () => {
    if (!workflowName.trim()) {
      return; // Don't save if name is empty
    }
    // Call onSave with the workflow name and description
    onSave(workflowName.trim(), workflowDescription.trim());
    setShowSaveModal(false);
    setWorkflowName("");
    setWorkflowDescription("");
  };

  const validation = validateWorkflow();

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm">
      <div className="absolute inset-4 flex flex-col rounded-lg border border-zinc-700 bg-zinc-900">
        <header className="flex items-center justify-between border-b border-zinc-700 p-4">
          <div>
            <h2 className="text-xl font-semibold text-white">
              {previewMode ? "Workflow Preview" : "Custom Workflow Builder"}
            </h2>
            <p className="text-sm text-zinc-400">
              {previewMode
                ? "Preview your LinkedIn sequence"
                : "Build your custom LinkedIn sequence"}
            </p>
            {!previewMode && showValidationError && !validation.isValid && (
              <div className="mt-2 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2">
                <div className="flex h-4 w-4 items-center justify-center rounded-full bg-red-500/20">
                  <span className="text-xs font-bold text-red-400">!</span>
                </div>
                <span className="text-sm text-red-400">
                  {validation.message}
                </span>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            {previewMode && (
              <Button
                onClick={() => {
                  // Call the onSave function to handle template selection
                  onSave();
                  onClose();
                }}
                disabled={isSaveDisabled}
                className={`${
                  isSaveDisabled
                    ? "cursor-not-allowed bg-zinc-600 text-zinc-400"
                    : "bg-blue-600 text-white hover:bg-blue-700"
                }`}>
                Select Template
              </Button>
            )}
            {!previewMode && (
              <Button
                onClick={handleSaveClick}
                disabled={isLoading}
                className="bg-blue-600 hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50">
                {isLoading
                  ? isEditMode
                    ? "Updating..."
                    : "Saving..."
                  : isEditMode
                    ? "Update"
                    : "Save"}
              </Button>
            )}
            <Button
              onClick={onClose}
              variant="outline"
              className="border-zinc-600 text-zinc-300 hover:bg-zinc-800">
              {previewMode ? "Close" : "Cancel"}
            </Button>
          </div>
        </header>
        <div className="flex flex-1 overflow-hidden">
          <div className="relative flex-1">
            <ReactFlowProvider>
              <WorkflowFlow
                workflow={workflow}
                onWorkflowChange={onWorkflowChange}
                previewMode={previewMode}
                sellerPersonas={sellerPersonas}
                showValidationError={showValidationError}
                emailSequences={emailSequences}
              />
            </ReactFlowProvider>
          </div>
        </div>
      </div>

      {/* Save Workflow Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl border border-zinc-700/50 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 p-6 shadow-2xl shadow-green-500/10">
            {/* Header */}
            <div className="mb-6 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-green-500/30 bg-gradient-to-br from-green-500/20 to-emerald-500/20 shadow-lg shadow-green-500/20">
                <svg
                  className="h-5 w-5 text-green-400"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4"
                  />
                </svg>
              </div>
              <div>
                <h3 className="mb-1 text-lg font-bold text-white">
                  Save Custom Workflow
                </h3>
                <p className="text-sm text-zinc-300">
                  Enter a name and description for your workflow
                </p>
              </div>
            </div>

            {/* Input Section */}
            <div className="mb-6 space-y-4">
              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-zinc-200">
                  Workflow Name
                </label>
                <input
                  type="text"
                  value={workflowName}
                  onChange={(e) => setWorkflowName(e.target.value)}
                  placeholder="Enter workflow name..."
                  className="w-full rounded-lg border border-zinc-600/50 bg-zinc-800/80 px-3 py-2.5 text-sm text-white placeholder-zinc-400 backdrop-blur-sm transition-all duration-200 hover:border-zinc-500/70 focus:border-green-500/70 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                  autoFocus
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && workflowName.trim()) {
                      handleSaveWithName();
                    }
                  }}
                />
              </div>

              <div>
                <label className="mb-2 block text-xs font-semibold uppercase tracking-wide text-zinc-200">
                  Description (Optional)
                </label>
                <textarea
                  value={workflowDescription}
                  onChange={(e) => setWorkflowDescription(e.target.value)}
                  placeholder="Describe your workflow..."
                  rows={2}
                  className="w-full resize-none rounded-lg border border-zinc-600/50 bg-zinc-800/80 px-3 py-2.5 text-sm text-white placeholder-zinc-400 backdrop-blur-sm transition-all duration-200 hover:border-zinc-500/70 focus:border-green-500/70 focus:outline-none focus:ring-2 focus:ring-green-500/50"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setShowSaveModal(false);
                  setWorkflowName("");
                }}
                className="rounded-lg border border-zinc-600/50 px-4 py-2 text-sm font-medium text-zinc-300 transition-all duration-200 hover:border-zinc-500/70 hover:bg-zinc-800/80 hover:text-white">
                Cancel
              </Button>
              <Button
                onClick={handleSaveWithName}
                disabled={!workflowName.trim()}
                className={`rounded-lg px-4 py-2 text-sm font-semibold transition-all duration-200 ${
                  workflowName.trim()
                    ? "transform text-white"
                    : "cursor-not-allowed border border-zinc-500/50 bg-zinc-600/50 text-zinc-400"
                }`}>
                {workflowName.trim() ? (
                  <div className="flex items-center gap-2">Save Workflow</div>
                ) : (
                  "Save Workflow"
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export function WorkflowFlow({
  workflow,
  onWorkflowChange,
  previewMode,
  sellerPersonas = [],
  showValidationError = false,
  miniPreviewMode = false,
  emailSequences = [],
}: {
  workflow: CustomLinkedInWorkflow;
  onWorkflowChange: (workflow: CustomLinkedInWorkflow) => void;
  previewMode?: boolean;
  sellerPersonas?: Array<{
    linkedin_accounts?: Array<{
      linkedin_account_type?: string;
    }>;
  }>;
  showValidationError?: boolean;
  miniPreviewMode?: boolean;
  emailSequences?: Array<{
    persona: {
      name: string;
      title?: string;
      company_name?: string;
    };
    emails: { body_text: string }[];
  }>;
}) {
  // Helper function to check if there's a path between two nodes

  // Validation function to check if all branches end with "End of sequence"
  // This is the new, more robust validation function.
  const validateWorkflow = (workflow: CustomLinkedInWorkflow) => {
    const invalidNodeIds = new Set<string>();

    for (const node of workflow.nodes) {
      // A branch is complete if it ends in an "end_of_sequence" node.
      if (node.type === "end_of_sequence") {
        continue;
      }

      // For branching nodes, check if all their exits are connected.
      if ("branches" in node) {
        // For Condition nodes
        const hasTrueBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "true",
        );
        const hasFalseBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "false",
        );
        if (!hasTrueBranch || !hasFalseBranch) {
          invalidNodeIds.add(node.id);
        }
      } else if (node.type === "send_invite") {
        // For Send Invite nodes
        const hasAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "accepted",
        );
        const hasNotAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "not_accepted",
        );
        if (!hasAccepted || !hasNotAccepted) {
          invalidNodeIds.add(node.id);
        }
      } else {
        // For all other Action nodes
        // If an action node has no outgoing connections, it's an incomplete leaf.
        const isLeaf = !workflow.connections.some(
          (c) => c.sourceId === node.id,
        );
        if (isLeaf) {
          invalidNodeIds.add(node.id);
        }
      }
    }

    const invalidNodeCount = invalidNodeIds.size;
    return {
      isValid: invalidNodeCount === 0,
      invalidNodeIds: Array.from(invalidNodeIds), // Return the IDs of nodes with open branches
      message:
        invalidNodeCount > 0
          ? `All branches must end with an "End of sequence" step. Found ${invalidNodeCount} incomplete branch(es).`
          : "",
    };
  };

  const validation = useMemo(() => validateWorkflow(workflow), [workflow]);

  // These are the only declarations needed.
  const [nodes, setNodes, onNodesChange] = useNodesState<Node>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<Edge>([]);

  const [selectedNode, setSelectedNode] = useState<string | null>(null);
  const [showAddMenu, setShowAddMenu] = useState<string | null>(null);
  const [editingDelay, setEditingDelay] =
    useState<WorkflowConnectionProps | null>(null);
  const [temporaryDelays, setTemporaryDelays] = useState<
    Map<string, DelayConfig>
  >(new Map());
  // State to track updated delay values from modal
  const [updatedDelays, setUpdatedDelays] = useState<Map<string, DelayConfig>>(
    new Map(),
  );
  const [showMessageModal, setShowMessageModal] = useState(false);
  const [clickedMessageIndex, setClickedMessageIndex] = useState<number>(0);

  const handleAddNode = useCallback(
    (
      sourceNodeId?: string,
      actionType?: LinkedInActionType,
      conditionType?: LinkedInConditionType,
      sourceHandle?: string,
    ) => {
      if (conditionType === "if_responded") {
        const respondedNodeId = `node_responded_${Date.now()}`;
        const replyNodeId = `node_aireply_${Date.now()}`;
        const endNodeId = `node_end_${Date.now()}`;
        const newNodes: WorkflowNode[] = [
          {
            id: respondedNodeId,
            type: "if_responded",
            label: "If responded",
            position: { x: 0, y: 0 },
            branches: { true: [], false: [] },
          },
          {
            id: replyNodeId,
            type: "ai_reply",
            label: "Send AI reply",
            position: { x: 0, y: 0 },
          },
          {
            id: endNodeId,
            type: "end_of_sequence",
            label: "End of sequence",
            position: { x: 0, y: 0 },
          },
        ];
        const newConnections: WorkflowConnectionProps[] = [
          {
            id: `conn_${respondedNodeId}`,
            sourceId: sourceNodeId!,
            targetId: respondedNodeId,
            sourceHandle,
            delay: { value: 1, unit: "days" },
          },
          // --- THIS IS THE FIX ---
          // The 'Yes' branch now correctly includes its default 1-hour delay
          {
            id: `conn_${replyNodeId}`,
            sourceId: respondedNodeId,
            targetId: replyNodeId,
            sourceHandle: "true",
            delay: { value: 1, unit: "hours" },
          },
          {
            id: `conn_${endNodeId}`,
            sourceId: replyNodeId,
            targetId: endNodeId,
            delay: { value: 1, unit: "days" },
          },
        ];
        onWorkflowChange({
          ...workflow,
          nodes: [...workflow.nodes, ...newNodes],
          connections: [...workflow.connections, ...newConnections],
          updatedAt: new Date().toISOString(),
        });
        setShowAddMenu(null);
        return;
      }

      if (actionType === "message" || actionType === "inmail") {
        const messageNodeId = `node_message_${Date.now()}`;
        const respondedNodeId = `node_responded_${Date.now()}`;
        const replyNodeId = `node_aireply_${Date.now()}`;
        const endNodeId = `node_end_${Date.now()}`;
        const ancestors = sourceNodeId
          ? getAncestors(sourceNodeId, workflow.nodes, workflow.connections)
          : [];
        const sourceNode = sourceNodeId
          ? workflow.nodes.find((n) => n.id === sourceNodeId)
          : undefined;
        if (sourceNode) {
          ancestors.push(sourceNode.type);
        }
        // Count existing messages of this type to determine the next label
        const existingCount = workflow.nodes.filter(
          (n) => n.type === actionType,
        ).length;
        const messageLabels =
          actionType === "message"
            ? ["Message 1", "Message 2", "Message 3", "Message 4"]
            : [
                "InMail Message 1 (uses Sales Navigator)",
                "InMail Message 2 (uses Sales Navigator)",
                "InMail Message 3 (uses Sales Navigator)",
                "InMail Message 4 (uses Sales Navigator)",
              ];
        const messageLabel =
          messageLabels[existingCount] ||
          messageLabels[messageLabels.length - 1];
        const newNodes: WorkflowNode[] = [
          {
            id: messageNodeId,
            type: actionType,
            label: messageLabel,
            position: { x: 0, y: 0 },
          },
          {
            id: respondedNodeId,
            type: "if_responded",
            label: "If responded",
            position: { x: 0, y: 0 },
            branches: { true: [], false: [] },
          },
          {
            id: replyNodeId,
            type: "ai_reply",
            label: "Send AI reply",
            position: { x: 0, y: 0 },
          },
          {
            id: endNodeId,
            type: "end_of_sequence",
            label: "End of sequence",
            position: { x: 0, y: 0 },
          },
        ];
        const newConnections: WorkflowConnectionProps[] = [];
        if (sourceNodeId) {
          newConnections.push({
            id: `conn_${messageNodeId}`,
            sourceId: sourceNodeId,
            targetId: messageNodeId,
            sourceHandle,
            delay: { value: 1, unit: "days" },
          });
        }
        newConnections.push(
          {
            id: `conn_${respondedNodeId}`,
            sourceId: messageNodeId,
            targetId: respondedNodeId,
            delay: { value: 1, unit: "days" },
          },
          {
            id: `conn_${replyNodeId}`,
            sourceId: respondedNodeId,
            targetId: replyNodeId,
            sourceHandle: "true",
            delay: { value: 1, unit: "hours" },
          },
          {
            id: `conn_${endNodeId}`,
            sourceId: replyNodeId,
            targetId: endNodeId,
            delay: { value: 1, unit: "days" },
          },
        );
        onWorkflowChange({
          ...workflow,
          nodes: [...workflow.nodes, ...newNodes],
          connections: [...workflow.connections, ...newConnections],
          updatedAt: new Date().toISOString(),
        });
        setShowAddMenu(null);
        return;
      }

      const newNodeId = `node_${Date.now()}`;
      const newNode: WorkflowNode = actionType
        ? {
            id: newNodeId,
            type: actionType,
            label: LINKEDIN_ACTION_DEFINITIONS[actionType].label,
            position: { x: 0, y: 0 },
          }
        : {
            id: newNodeId,
            type: conditionType!,
            label: LINKEDIN_CONDITION_DEFINITIONS[conditionType!].label,
            position: { x: 0, y: 0 },
            branches: { true: [], false: [] },
          };
      const newConnections: WorkflowConnectionProps[] = [];
      if (sourceNodeId) {
        const newConnection: WorkflowConnectionProps = {
          id: `conn_${newNodeId}`,
          sourceId: sourceNodeId,
          targetId: newNodeId,
          sourceHandle,
        };
        const tempEdgeId = `conn_addend_${sourceHandle ? `${sourceHandle}_` : ""}${sourceNodeId}`;
        const editedDelay = temporaryDelays.get(tempEdgeId);
        if (editedDelay) {
          newConnection.delay = editedDelay;
          setTemporaryDelays((prev) => {
            const newMap = new Map(prev);
            newMap.delete(tempEdgeId);
            return newMap;
          });
        } else {
          const sourceNode = workflow.nodes.find((n) => n.id === sourceNodeId);
          if (sourceNode) {
            // Set default delays for all connections
            if (sourceNode.type === "send_invite" && sourceHandle) {
              newConnection.delay = { value: 1, unit: "days" };
            } else if (
              sourceNode.type === "if_connected" ||
              sourceNode.type === "if_responded"
            ) {
              // For condition nodes, set appropriate delays based on the branch
              if (sourceHandle === "true") {
                newConnection.delay =
                  sourceNode.type === "if_responded"
                    ? { value: 1, unit: "hours" }
                    : { value: 1, unit: "days" };
              } else {
                newConnection.delay = { value: 1, unit: "days" };
              }
            } else {
              // For all other action nodes, set default 1 day delay
              newConnection.delay = { value: 1, unit: "days" };
            }
          }
        }
        newConnections.push(newConnection);
      }
      onWorkflowChange({
        ...workflow,
        nodes: [...workflow.nodes, newNode],
        connections: [...workflow.connections, ...newConnections],
        updatedAt: new Date().toISOString(),
      });
      setShowAddMenu(null);
    },
    [workflow, onWorkflowChange, temporaryDelays],
  );

  const handleEndSequence = useCallback(
    (sourceNodeId: string, sourceHandle?: string) => {
      const newNodeId = `node_end_${Date.now()}`;
      let description: string | undefined = undefined;
      const sourceNode = workflow.nodes.find((n) => n.id === sourceNodeId);
      if (
        sourceNode?.type === "send_invite" &&
        sourceHandle === "not_accepted"
      ) {
        description = "Withdraw requests if not accepted yet";
      }
      const newNode: WorkflowNode = {
        id: newNodeId,
        type: "end_of_sequence",
        label: "End of sequence",
        description: description,
        position: { x: 0, y: 0 },
      };
      const newConnection: WorkflowConnectionProps = {
        id: `conn_${newNodeId}`,
        sourceId: sourceNodeId,
        targetId: newNodeId,
        sourceHandle,
      };

      // --- THIS IS THE FIX ---
      // Check for an edited temporary delay and apply it
      const tempEdgeId = `conn_addend_${sourceHandle ? `${sourceHandle}_` : ""}${sourceNodeId}`;
      const editedDelay = temporaryDelays.get(tempEdgeId);

      if (editedDelay) {
        newConnection.delay = editedDelay;
        setTemporaryDelays((prev) => {
          const newMap = new Map(prev);
          newMap.delete(tempEdgeId);
          return newMap;
        });
      } else {
        // Set default delays for all end connections
        if (sourceNode) {
          if (sourceNode.type === "send_invite") {
            newConnection.delay = { value: 1, unit: "days" };
          } else if (
            sourceNode.type === "if_connected" ||
            sourceNode.type === "if_responded"
          ) {
            // For condition nodes, set appropriate delays based on the branch
            if (sourceHandle === "true") {
              newConnection.delay =
                sourceNode.type === "if_responded"
                  ? { value: 1, unit: "hours" }
                  : { value: 1, unit: "days" };
            } else {
              newConnection.delay = { value: 1, unit: "days" };
            }
          } else {
            // For all other action nodes, set default 1 day delay
            newConnection.delay = { value: 1, unit: "days" };
          }
        }
      }

      onWorkflowChange({
        ...workflow,
        nodes: [...workflow.nodes, newNode],
        connections: [...workflow.connections, newConnection],
        updatedAt: new Date().toISOString(),
      });
    },
    [workflow, onWorkflowChange, temporaryDelays],
  );

  const handleDeleteNode = (nodeIdToDelete: string) => {
    const nodeToRemove = workflow.nodes.find((n) => n.id === nodeIdToDelete);
    if (!nodeToRemove) {
      return;
    }

    const idsToDelete = new Set<string>([nodeIdToDelete]);

    // This condition checks for all nodes that should trigger a cascading delete.
    if (
      "branches" in nodeToRemove ||
      nodeToRemove.type === "send_invite" ||
      nodeToRemove.type === "message" ||
      nodeToRemove.type === "inmail"
    ) {
      const queue: string[] = [nodeIdToDelete];
      const visited = new Set<string>([nodeIdToDelete]);

      while (queue.length > 0) {
        const currentNodeId = queue.shift()!;
        const children = workflow.connections
          .filter((conn) => conn.sourceId === currentNodeId)
          .map((conn) => conn.targetId);

        for (const childId of children) {
          if (!visited.has(childId)) {
            visited.add(childId);
            idsToDelete.add(childId);
            queue.push(childId);
          }
        }
      }
    }

    const newNodes = workflow.nodes.filter((node) => !idsToDelete.has(node.id));
    const newConnections = workflow.connections.filter(
      (conn) =>
        !idsToDelete.has(conn.sourceId) && !idsToDelete.has(conn.targetId),
    );

    // If deleting a simple node (not a branching one), relink its parent and child
    if (
      !("branches" in nodeToRemove) &&
      nodeToRemove.type !== "send_invite" &&
      nodeToRemove.type !== "message" &&
      nodeToRemove.type !== "inmail" // <-- This line was added
    ) {
      const incoming = workflow.connections.find(
        (c) => c.targetId === nodeIdToDelete,
      );
      const outgoing = workflow.connections.find(
        (c) => c.sourceId === nodeIdToDelete,
      );

      if (incoming && outgoing) {
        newConnections.push({
          ...incoming,
          id: `conn_relink_${Date.now()}`,
          targetId: outgoing.targetId,
        });
      }
    }

    onWorkflowChange({
      ...workflow,
      nodes: newNodes,
      connections: newConnections,
      updatedAt: new Date().toISOString(),
    });
    setSelectedNode(null);
  };

  const isActionDisabled = useCallback(
    (
      type: LinkedInActionType | LinkedInConditionType,
      sourceNodeId: string,
      sourceHandle?: string,
    ): boolean => {
      if (sourceNodeId === "empty") {
        const initialAllowed = [
          "send_invite",
          "view_profile",
          "follow",
          "like_post",
          "if_connected",
          "message",
        ];

        // Special check for InMail - needs Sales Navigator account
        if (type === "inmail") {
          const hasSalesNavigator = sellerPersonas.some((persona) =>
            persona.linkedin_accounts?.some(
              (account) => account.linkedin_account_type === "sales_navigator",
            ),
          );
          return !hasSalesNavigator; // Return true (disabled) if no Sales Navigator
        }

        return !initialAllowed.includes(type);
      }

      const context = getPathContext(sourceNodeId, workflow);
      const ancestors = getAncestors(
        sourceNodeId,
        workflow.nodes,
        workflow.connections,
      );
      const sourceNode = workflow.nodes.find((n) => n.id === sourceNodeId);
      if (sourceNode) {
        ancestors.push(sourceNode.type);
      }
      const ancestorTypes = new Set(ancestors);

      let isConnected = context.isConnected;
      if (sourceNode?.type === "send_invite" && sourceHandle === "accepted") {
        isConnected = true;
      }
      if (sourceNode?.type === "if_connected" && sourceHandle === "true") {
        isConnected = true;
      }

      const hasInviteBeenSent =
        context.hasInviteBeenSent || ancestorTypes.has("send_invite");
      const pathConditions = new Set(context.conditions);
      if (
        sourceNode?.type === "if_connected" ||
        sourceNode?.type === "if_responded"
      ) {
        pathConditions.add(sourceNode.type);
      }

      // --- Smart Rules with Brackets ---

      if (type === "inmail") {
        const hasSalesNavigator = sellerPersonas.some((persona) => {
          const hasAccount = persona.linkedin_accounts?.some((account) => {
            return account.linkedin_account_type === "sales_navigator";
          });
          return hasAccount;
        });

        if (!hasSalesNavigator) {
          return true; // Disable InMail if no Sales Navigator account
        }
      }

      if (
        (type === "message" && ancestorTypes.has("inmail")) ||
        (type === "inmail" && ancestorTypes.has("message"))
      ) {
        return true;
      }

      if (type === "message" || type === "inmail") {
        // Count existing messages of this type in the entire workflow
        const existingCount = workflow.nodes.filter(
          (n) => n.type === type,
        ).length;
        if (existingCount >= 4) {
          return true;
        }
      }

      if (type === "follow" && ancestorTypes.has("follow")) {
        return true;
      }

      if (type === "message" || type === "endorse_skills") {
        if (sourceNode?.type === "if_responded" && sourceHandle === "false") {
          return false;
        }
        return !isConnected;
      }

      if (type === "send_invite") {
        // Disable "Send invite" if there's already an InMail message
        const hasInMailMessage = ancestorTypes.has("inmail");
        if (hasInMailMessage) {
          return true;
        }
        return hasInviteBeenSent || isConnected;
      }

      if (type === "inmail") {
        return hasInviteBeenSent || isConnected;
      }

      if (type === "withdraw_invite") {
        const isInvitePending = hasInviteBeenSent && !isConnected;
        return !isInvitePending;
      }

      if (type === "if_connected") {
        // Disable "If connected" if there's already an InMail message
        const hasInMailMessage = ancestorTypes.has("inmail");
        if (hasInMailMessage) {
          return true;
        }
        if (sourceNode?.type === "send_invite") {
          return true;
        }
        if (context.isConnected) {
          return true;
        }
      }

      if (type === "if_responded") {
        if (sourceNode?.type !== "message" && sourceNode?.type !== "inmail") {
          return true;
        }
      }

      if (Object.keys(LINKEDIN_CONDITION_DEFINITIONS).includes(type)) {
        if (
          type !== "if_responded" &&
          pathConditions.has(type as LinkedInConditionType)
        ) {
          return true;
        }
      }

      return false;
    },
    [workflow, sellerPersonas],
  );

  const getDisabledReason = useCallback(
    (
      type: LinkedInActionType | LinkedInConditionType,
      sourceNodeId: string,
      sourceHandle?: string,
    ): string | null => {
      // Logic for the very first step in an empty workflow
      if (sourceNodeId === "empty") {
        const hasSalesNavigator = sellerPersonas.some((p) =>
          p.linkedin_accounts?.some(
            (a) => a.linkedin_account_type === "sales_navigator",
          ),
        );

        // Specific reasons for each action type
        if (type === "inmail") {
          if (!hasSalesNavigator) {
            return "InMail requires a Sales Navigator account.";
          }
          return null; // Enabled if has Sales Navigator
        }

        if (type === "withdraw_invite") {
          return "Cannot withdraw an invite that hasn't been sent yet.";
        }

        if (type === "endorse_skills") {
          return "Cannot endorse skills before connecting with the prospect.";
        }

        if (type === "ai_reply") {
          return "AI reply is automatically added after message responses.";
        }

        if (type === "end_of_sequence") {
          return "End of sequence is automatically added to complete workflows.";
        }

        if (type === "if_responded") {
          return "Cannot check for responses before sending a message.";
        }

        // Check if it's in the initial allowed list
        const initialAllowed = [
          "send_invite",
          "view_profile",
          "follow",
          "like_post",
          "if_connected",
          "message",
        ];

        if (initialAllowed.includes(type)) {
          return null; // Enabled
        }

        return "This action cannot be the first step in a workflow.";
      }

      // Get the context and history of the current path
      const context = getPathContext(sourceNodeId, workflow);
      const ancestors = getAncestors(
        sourceNodeId,
        workflow.nodes,
        workflow.connections,
      );
      const sourceNode = workflow.nodes.find((n) => n.id === sourceNodeId);
      if (sourceNode) {
        ancestors.push(sourceNode.type);
      }
      const ancestorTypes = new Set(ancestors);

      let isConnected = context.isConnected;
      if (sourceNode?.type === "send_invite" && sourceHandle === "accepted") {
        isConnected = true;
      }
      if (sourceNode?.type === "if_connected" && sourceHandle === "true") {
        isConnected = true;
      }

      const hasInviteBeenSent =
        context.hasInviteBeenSent || ancestorTypes.has("send_invite");

      // --- Rule-based Reasons ---

      if (type === "inmail") {
        const hasSalesNavigator = sellerPersonas.some((p) =>
          p.linkedin_accounts?.some(
            (a) => a.linkedin_account_type === "sales_navigator",
          ),
        );
        if (!hasSalesNavigator) {
          return "InMail requires a Sales Navigator account.";
        }
        if (hasInviteBeenSent || isConnected) {
          return "InMail is only for prospects you are not yet connected with.";
        }
      }

      if (
        (type === "message" && ancestorTypes.has("inmail")) ||
        (type === "inmail" && ancestorTypes.has("message"))
      ) {
        return "Cannot mix Messages and InMails in the same path.";
      }

      if (type === "message" || type === "endorse_skills") {
        if (sourceNode?.type === "if_responded" && sourceHandle === "false") {
          return null;
        }
        if (!isConnected) {
          return "This action requires the prospect to be connected.";
        }
      }

      if (type === "send_invite") {
        if (ancestorTypes.has("inmail")) {
          return "Cannot send an invite after an InMail.";
        }
        if (hasInviteBeenSent) {
          return "An invite has already been sent in this path.";
        }
        if (isConnected) {
          return "Cannot send an invite to an already connected prospect.";
        }
      }

      if (type === "withdraw_invite") {
        const isInvitePending = hasInviteBeenSent && !isConnected;
        if (!isInvitePending) {
          return "This is only available for a pending invitation.";
        }
      }

      if (type === "if_connected") {
        if (ancestorTypes.has("inmail")) {
          return "This check is not needed after sending an InMail.";
        }
        if (sourceNode?.type === "send_invite") {
          return "This check is automatic after sending an invite.";
        }
        if (isConnected) {
          return "The prospect is already considered connected in this path.";
        }
      }

      // If no disabling rule was met, the action is enabled.
      return null;
    },
    [workflow, sellerPersonas],
  );

  const onConnect = useCallback(
    (params: Connection) => {
      const newConnection: WorkflowConnectionProps = {
        id: `conn_${Date.now()}`,
        sourceId: params.source!,
        targetId: params.target!,
        sourceHandle: params.sourceHandle || undefined,
      };
      const sourceNode = workflow.nodes.find((n) => n.id === params.source);
      if (sourceNode && !("branches" in sourceNode)) {
        newConnection.delay = { value: 1, unit: "days" };
      }
      onWorkflowChange({
        ...workflow,
        connections: [...workflow.connections, newConnection],
        updatedAt: new Date().toISOString(),
      });
    },
    [workflow, onWorkflowChange],
  );

  useEffect(() => {
    const generatedNodes: Node[] = [];
    const generatedEdges: Edge[] = [];

    // Part 1: Generate nodes from your workflow data
    workflow.nodes.forEach((node) => {
      let nodeType = "branches" in node ? "condition" : "action";
      if (node.type === "end_of_sequence") {
        nodeType = "end";
      }

      const nodeData: {
        label: string;
        type: string;
        description?: string;
        isSelected: boolean;
        onDelete: () => void;
        onSelect: () => void;
        previewMode?: boolean;
        workflow?: CustomLinkedInWorkflow;
        nodeId?: string;
        isFirstMessage?: boolean;
        messageIndex?: number;
        onMessageClick?: (messageIndex: number) => void;
      } = {
        label: node.label,
        type: node.type,
        description: (node as WorkflowAction).description,
        isSelected: selectedNode === node.id,
        onDelete: previewMode ? () => {} : () => handleDeleteNode(node.id), // No delete in preview
        onSelect: previewMode
          ? () => {}
          : () => setSelectedNode(node.id === selectedNode ? null : node.id), // No select in preview
        previewMode: previewMode,
      };

      // Add workflow and nodeId for EndNode protection logic
      if (nodeType === "end") {
        nodeData.workflow = workflow;
        nodeData.nodeId = node.id;
      }

      // Check if this is the first message node
      if (node.type === "message" && nodeType === "action") {
        const messageNodes = workflow.nodes.filter((n) => n.type === "message");
        const isFirstMessage =
          messageNodes.length === 1 && messageNodes[0].id === node.id;
        nodeData.isFirstMessage = isFirstMessage;
      }

      // Add message functionality for message and inmail nodes
      if (
        (node.type === "message" || node.type === "inmail") &&
        nodeType === "action"
      ) {
        // Count the message number (1, 2, 3, etc.)
        const messageNodes = workflow.nodes.filter((n) => n.type === node.type);
        const messageIndex =
          messageNodes.findIndex((n) => n.id === node.id) + 1;
        nodeData.messageIndex = messageIndex;
        nodeData.onMessageClick = (index: number) => {
          setClickedMessageIndex(index);
          setShowMessageModal(true);
        };
      }

      generatedNodes.push({
        id: node.id,
        type: nodeType,
        position: { x: 0, y: 0 }, // Position is set by the layout function
        data: nodeData,
      });
    });

    // Part 2: Generate edges from your workflow data, ensuring labels are always correct
    workflow.connections.forEach((conn) => {
      const sourceNode = workflow.nodes.find((n) => n.id === conn.sourceId);
      const data: {
        label?: string;
        labelClass?: string;
        delay?: DelayConfig;
        onDelayClick?: () => void;
      } = {
        delay: conn.delay,
        onDelayClick: () => setEditingDelay(conn),
      };

      if (sourceNode?.type === "if_connected") {
        data.label = conn.sourceHandle === "true" ? "Yes" : "No";
        data.labelClass =
          conn.sourceHandle === "true" ? "fill-green-400" : "fill-red-400";
      } else if (sourceNode?.type === "if_responded") {
        data.label =
          conn.sourceHandle === "true"
            ? "Yes, responded"
            : "No, didn't respond";
        data.labelClass =
          conn.sourceHandle === "true" ? "fill-green-400" : "fill-red-400";
      } else if (sourceNode?.type === "send_invite") {
        data.label =
          conn.sourceHandle === "accepted" ? "Accepted" : "Still not accepted";
        data.labelClass =
          conn.sourceHandle === "accepted" ? "fill-green-400" : "fill-red-400";
      }

      generatedEdges.push({
        id: conn.id,
        source: conn.sourceId,
        target: conn.targetId,
        sourceHandle: conn.sourceHandle,
        type: "custom",
        data,
      });
    });

    // Part 3: Find all open branches and add the temporary "Add/End" controls
    workflow.nodes.forEach((node) => {
      const addEndData = (
        sourceHandle?: "true" | "false" | "accepted" | "not_accepted",
      ) => ({
        onAddNode: (a?: LinkedInActionType, c?: LinkedInConditionType) =>
          handleAddNode(node.id, a, c, sourceHandle),
        onEndSequence: () => handleEndSequence(node.id, sourceHandle),
        isActionDisabled: (t: LinkedInActionType | LinkedInConditionType) =>
          isActionDisabled(t, node.id, sourceHandle),
        getDisabledReason: (t: LinkedInActionType | LinkedInConditionType) =>
          getDisabledReason(t, node.id, sourceHandle),
        workflow,
      });

      if ("branches" in node) {
        // Handle Condition nodes
        const hasTrueBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "true",
        );
        const hasFalseBranch = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "false",
        );

        // --- THIS IS THE FIX: Define default delays based on condition type ---
        let trueBranchDelay: DelayConfig | undefined;
        let falseBranchDelay: DelayConfig | undefined;

        if (node.type === "if_connected") {
          trueBranchDelay = { value: 1, unit: "days" };
          falseBranchDelay = { value: 1, unit: "days" };
        } else if (node.type === "if_responded") {
          trueBranchDelay = { value: 1, unit: "hours" };
          falseBranchDelay = { value: 1, unit: "days" };
        }

        if (!hasTrueBranch) {
          const addEndId = `addend_yes_${node.id}`;
          const edgeId = `conn_${addEndId}`;
          const updatedDelay = updatedDelays.get(edgeId);
          const delay =
            updatedDelay || temporaryDelays.get(edgeId) || trueBranchDelay;
          generatedNodes.push({
            id: addEndId,
            type: "addEnd",
            position: { x: 0, y: 0 },
            data: {
              ...addEndData("true"),
              showAddMenu: showAddMenu === addEndId,
              onShowAddMenu: (s: boolean) =>
                setShowAddMenu(s ? addEndId : null),
              hasValidationError: showValidationError && !validation.isValid,
            },
          });
          generatedEdges.push({
            id: edgeId,
            source: node.id,
            target: addEndId,
            sourceHandle: "true",
            type: "custom",
            data: {
              label: node.type === "if_responded" ? "Yes, responded" : "Yes",
              labelClass: "fill-green-400",
              delay,
              onDelayClick: delay
                ? () =>
                    setEditingDelay({
                      id: edgeId,
                      sourceId: node.id,
                      targetId: addEndId,
                      delay,
                    })
                : undefined,
            },
          });
        }
        if (!hasFalseBranch) {
          const addEndId = `addend_no_${node.id}`;
          const edgeId = `conn_${addEndId}`;
          const updatedDelay = updatedDelays.get(edgeId);
          const delay =
            updatedDelay || temporaryDelays.get(edgeId) || falseBranchDelay;
          generatedNodes.push({
            id: addEndId,
            type: "addEnd",
            position: { x: 0, y: 0 },
            data: {
              ...addEndData("false"),
              showAddMenu: showAddMenu === addEndId,
              onShowAddMenu: (s: boolean) =>
                setShowAddMenu(s ? addEndId : null),
              hasValidationError: showValidationError && !validation.isValid,
            },
          });
          generatedEdges.push({
            id: edgeId,
            source: node.id,
            target: addEndId,
            sourceHandle: "false",
            type: "custom",
            data: {
              // label: "No",
              label: node.type === "if_responded" ? "No, didn't respond" : "No",
              labelClass: "fill-red-400",
              delay,
              onDelayClick: delay
                ? () =>
                    setEditingDelay({
                      id: edgeId,
                      sourceId: node.id,
                      targetId: addEndId,
                      delay,
                    })
                : undefined,
            },
          });
        }
      } else if (node.type === "send_invite") {
        // Handle Send Invite nodes
        const hasAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "accepted",
        );
        if (!hasAccepted && !previewMode) {
          const addEndId = `addend_accepted_${node.id}`;
          const edgeId = `conn_${addEndId}`;
          const updatedDelay = updatedDelays.get(edgeId);
          const defaultDelay: DelayConfig = updatedDelay || {
            value: 1,
            unit: "days",
          };
          generatedNodes.push({
            id: addEndId,
            type: "addEnd",
            position: { x: 0, y: 0 },
            data: {
              ...addEndData("accepted"),
              showAddMenu: showAddMenu === addEndId,
              onShowAddMenu: (s: boolean) =>
                setShowAddMenu(s ? addEndId : null),
              hasValidationError: showValidationError && !validation.isValid,
            },
          });
          generatedEdges.push({
            id: `conn_${addEndId}`,
            source: node.id,
            target: addEndId,
            sourceHandle: "accepted",
            type: "custom",
            data: {
              label: "Accepted",
              labelClass: "fill-green-400",
              delay: defaultDelay,
              onDelayClick: () =>
                setEditingDelay({
                  id: `conn_${addEndId}`,
                  sourceId: node.id,
                  targetId: addEndId,
                  delay: defaultDelay,
                }),
            },
          });
        }

        const hasNotAccepted = workflow.connections.some(
          (c) => c.sourceId === node.id && c.sourceHandle === "not_accepted",
        );
        if (!hasNotAccepted && !previewMode) {
          const addEndId = `addend_notaccepted_${node.id}`;
          const edgeId = `conn_${addEndId}`;
          const updatedDelay = updatedDelays.get(edgeId);
          const defaultDelay: DelayConfig = updatedDelay || {
            value: 1,
            unit: "days",
          };
          generatedNodes.push({
            id: addEndId,
            type: "addEnd",
            position: { x: 0, y: 0 },
            data: {
              ...addEndData("not_accepted"),
              showAddMenu: showAddMenu === addEndId,
              onShowAddMenu: (s: boolean) =>
                setShowAddMenu(s ? addEndId : null),
              hasValidationError: showValidationError && !validation.isValid,
            },
          });
          generatedEdges.push({
            id: `conn_${addEndId}`,
            source: node.id,
            target: addEndId,
            sourceHandle: "not_accepted",
            type: "custom",
            data: {
              label: "Not accepted",
              labelClass: "fill-red-400",
              delay: defaultDelay,
              onDelayClick: () =>
                setEditingDelay({
                  id: `conn_${addEndId}`,
                  sourceId: node.id,
                  targetId: addEndId,
                  delay: defaultDelay,
                }),
            },
          });
        }
      } else {
        // Handle all other simple action nodes
        const isLeaf = !workflow.connections.some(
          (c) => c.sourceId === node.id,
        );

        // This is the fix: only add controls if the leaf is NOT an end_of_sequence node
        if (isLeaf && node.type !== "end_of_sequence" && !previewMode) {
          const addEndId = `addend_${node.id}`;
          const edgeId = `conn_${addEndId}`;
          const updatedDelay = updatedDelays.get(edgeId);
          const defaultDelay: DelayConfig = updatedDelay || {
            value: 1,
            unit: "days",
          };

          generatedNodes.push({
            id: addEndId,
            type: "addEnd",
            position: { x: 0, y: 0 },
            data: {
              ...addEndData(),
              showAddMenu: showAddMenu === addEndId,
              onShowAddMenu: (s: boolean) =>
                setShowAddMenu(s ? addEndId : null),
              hasValidationError: showValidationError && !validation.isValid,
            },
          });
          generatedEdges.push({
            id: `conn_${addEndId}`,
            source: node.id,
            target: addEndId,
            type: "custom",
            data: {
              delay: defaultDelay,
              onDelayClick: () =>
                setEditingDelay({
                  id: `conn_${addEndId}`,
                  sourceId: node.id,
                  targetId: addEndId,
                  delay: defaultDelay,
                }),
            },
          });
        }
      }
    });

    // Part 4: Run the layout algorithm and set the state
    const { nodes: layoutedNodes, edges: layoutedEdges } = getLayoutedElements(
      generatedNodes,
      generatedEdges,
      previewMode,
    );

    setNodes(layoutedNodes);
    setEdges(layoutedEdges);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    workflow,
    selectedNode,
    showAddMenu,
    handleAddNode,
    handleEndSequence,
    isActionDisabled,
    setNodes,
    setEdges,
    temporaryDelays,
    showValidationError,
    validation.isValid,
  ]);

  return (
    <>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        nodeTypes={nodeTypes}
        edgeTypes={edgeTypes}
        className="bg-zinc-900"
        nodesDraggable={false}
        nodesConnectable={false}
        elementsSelectable={!previewMode}
        selectNodesOnDrag={false}
        fitView
        fitViewOptions={{
          padding: 0.1,
          includeHiddenNodes: false,
          minZoom: 0.5,
          maxZoom: 1.5,
        }}
        colorMode="dark"
        proOptions={{ hideAttribution: true }}>
        <Background />
        {!miniPreviewMode && (
          <>
            <Controls />
            <MiniMap />
          </>
        )}

        {workflow.nodes.length === 0 && !previewMode && (
          <Panel position="top-center">
            <div className="flex overflow-hidden rounded-lg border border-zinc-600 bg-zinc-800 text-sm">
              <button
                onClick={() => setShowAddMenu("empty")}
                className="flex items-center gap-2 px-4 py-2 text-white hover:bg-zinc-700">
                <PlusIcon className="h-4 w-4" /> Add First Step
              </button>
            </div>
            {showAddMenu === "empty" && (
              <div className="absolute left-1/2 z-50 mt-2 max-h-[400px] min-h-[600px] min-w-[350px] -translate-x-1/2 overflow-hidden rounded-lg border border-zinc-600 bg-zinc-800 p-2 shadow-lg">
                <div className="max-h-[580px] overflow-y-auto pr-1">
                  {/* --- ACTIONS --- */}
                  <p className="mb-2 px-2 text-xs font-medium text-zinc-400">
                    Actions:
                  </p>
                  {(() => {
                    // Create fixed message options for empty workflow
                    const messageOptions = [
                      { type: "message", label: "Message 1" },
                      { type: "message", label: "Message 2" },
                      { type: "message", label: "Message 3" },
                      { type: "message", label: "Message 4" },
                    ];

                    const inmailOptions = [
                      {
                        type: "inmail",
                        label: "InMail Message 1 (uses Sales Navigator)",
                        requiresSalesNav: true,
                      },
                      {
                        type: "inmail",
                        label: "InMail Message 2 (uses Sales Navigator)",
                        requiresSalesNav: true,
                      },
                      {
                        type: "inmail",
                        label: "InMail Message 3 (uses Sales Navigator)",
                        requiresSalesNav: true,
                      },
                      {
                        type: "inmail",
                        label: "InMail Message 4 (uses Sales Navigator)",
                        requiresSalesNav: true,
                      },
                    ];

                    // Filter regular actions (excluding message and inmail)
                    const allActions = Object.entries(
                      LINKEDIN_ACTION_DEFINITIONS,
                    ).filter(
                      ([type]) =>
                        type !== "ai_reply" &&
                        type !== "end_of_sequence" &&
                        type !== "message" &&
                        type !== "inmail",
                    );

                    const enabledRegularActions = allActions.filter(
                      ([type]) =>
                        !isActionDisabled(type as LinkedInActionType, "empty"),
                    );
                    const disabledRegularActions = allActions.filter(([type]) =>
                      isActionDisabled(type as LinkedInActionType, "empty"),
                    );

                    // For empty workflow, only show first message/inmail options
                    const enabledMessageOptions = [messageOptions[0]];
                    const disabledMessageOptions = messageOptions.slice(1);

                    const enabledInmailOptions = [inmailOptions[0]];
                    const disabledInmailOptions = inmailOptions.slice(1);

                    return (
                      <>
                        {/* Regular Actions */}
                        {enabledRegularActions.map(([type, def]) => (
                          <button
                            key={type}
                            onClick={() =>
                              handleAddNode(
                                undefined,
                                type as LinkedInActionType,
                              )
                            }
                            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                            type="button">
                            <span className="text-sm">{def.icon}</span>{" "}
                            {def.label}
                          </button>
                        ))}

                        {/* Divider between regular actions and messages */}
                        {enabledRegularActions.length > 0 &&
                          (enabledMessageOptions.length > 0 ||
                            enabledInmailOptions.length > 0) && (
                            <div className="my-2 h-px bg-zinc-700" />
                          )}

                        {/* Message Options */}
                        {enabledMessageOptions.map((option, index) => (
                          <button
                            key={`message-${index}`}
                            onClick={() => handleAddNode(undefined, "message")}
                            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                            type="button">
                            <span className="text-sm">💬</span> {option.label}
                          </button>
                        ))}

                        {/* InMail Options */}
                        {enabledInmailOptions.map((option, index) => (
                          <button
                            key={`inmail-${index}`}
                            onClick={() => handleAddNode(undefined, "inmail")}
                            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                            type="button">
                            <span className="text-sm">✉️</span> {option.label}
                          </button>
                        ))}

                        {/* Divider between enabled and disabled */}
                        {(enabledRegularActions.length > 0 ||
                          enabledMessageOptions.length > 0 ||
                          enabledInmailOptions.length > 0) &&
                          (disabledRegularActions.length > 0 ||
                            disabledMessageOptions.length > 0 ||
                            disabledInmailOptions.length > 0) && (
                            <div className="my-2 h-px bg-zinc-700" />
                          )}

                        {/* Disabled Regular Actions */}
                        {disabledRegularActions.map(([type, def]) => {
                          const reason = getDisabledReason(
                            type as LinkedInActionType,
                            "empty",
                          );
                          return (
                            <div key={type} className="group relative">
                              <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                                <span className="text-sm">{def.icon}</span>
                                <span>{def.label}</span>
                                <Info className="ml-auto h-4 w-4 text-zinc-400" />
                              </div>
                              <div className="absolute bottom-full z-10 mb-2 hidden w-56 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                                {reason ||
                                  "This action is not available at this step."}
                              </div>
                            </div>
                          );
                        })}

                        {/* Disabled Message Options */}
                        {disabledMessageOptions.map((option, index) => (
                          <div
                            key={`disabled-message-${index}`}
                            className="group relative">
                            <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                              <span className="text-sm">💬</span>
                              <span>{option.label}</span>
                              <Info className="ml-auto h-4 w-4 text-zinc-400" />
                            </div>
                            <div className="absolute bottom-full z-10 mb-2 hidden w-64 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                              Add Message 1 first
                            </div>
                          </div>
                        ))}

                        {/* Disabled InMail Options */}
                        {disabledInmailOptions.map((option, index) => (
                          <div
                            key={`disabled-inmail-${index}`}
                            className="group relative">
                            <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                              <span className="text-sm">✉️</span>
                              <span>{option.label}</span>
                              <Info className="ml-auto h-4 w-4 text-zinc-400" />
                            </div>
                            <div className="absolute bottom-full z-10 mb-2 hidden w-64 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                              Add InMail Message 1 first
                            </div>
                          </div>
                        ))}
                      </>
                    );
                  })()}

                  {/* --- CONDITIONS --- */}
                  <p className="mb-2 mt-3 px-2 text-xs font-medium text-zinc-400">
                    Conditions:
                  </p>
                  {(() => {
                    const allConditions = Object.entries(
                      LINKEDIN_CONDITION_DEFINITIONS,
                    );
                    const enabledConditions = allConditions.filter(
                      ([type]) =>
                        !isActionDisabled(
                          type as LinkedInConditionType,
                          "empty",
                        ),
                    );
                    const disabledConditions = allConditions.filter(([type]) =>
                      isActionDisabled(type as LinkedInConditionType, "empty"),
                    );

                    return (
                      <>
                        {/* Enabled Conditions */}
                        {enabledConditions.map(([type, def]) => (
                          <button
                            key={type}
                            onClick={() =>
                              handleAddNode(
                                undefined,
                                undefined,
                                type as LinkedInConditionType,
                              )
                            }
                            className="flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm text-white hover:bg-zinc-700"
                            type="button">
                            <span className="text-sm">{def.icon}</span>{" "}
                            {def.label}
                          </button>
                        ))}

                        {/* Divider */}
                        {enabledConditions.length > 0 &&
                          disabledConditions.length > 0 && (
                            <div className="my-2 h-px bg-zinc-700" />
                          )}

                        {/* Disabled Conditions */}
                        {disabledConditions.map(([type, def]) => {
                          const reason = getDisabledReason(
                            type as LinkedInConditionType,
                            "empty",
                          );
                          return (
                            <div key={type} className="group relative">
                              <div className="flex w-full cursor-not-allowed items-center gap-2 rounded px-3 py-2 text-left text-sm text-zinc-500 opacity-60">
                                <span className="text-sm">{def.icon}</span>
                                <span>{def.label}</span>
                                <Info className="ml-auto h-4 w-4 text-zinc-400" />
                              </div>
                              <div className="absolute bottom-full z-10 mb-2 hidden w-56 rounded-md border border-zinc-600 bg-zinc-900 px-3 py-2 text-center text-xs text-white group-hover:block">
                                {reason ||
                                  "This condition is not available at this step."}
                              </div>
                            </div>
                          );
                        })}
                      </>
                    );
                  })()}
                </div>
              </div>
            )}
          </Panel>
        )}
      </ReactFlow>

      {/* Message Modal */}
      {showMessageModal && emailSequences.length > 0 && (
        <MessageModal
          messageIndex={clickedMessageIndex}
          emailSequences={emailSequences}
          onClose={() => setShowMessageModal(false)}
        />
      )}

      {editingDelay && (
        <DelayEditModal
          connection={editingDelay}
          onClose={() => setEditingDelay(null)}
          onSave={(delay) => {
            if (!editingDelay) {
              return;
            }

            const connectionId = editingDelay.id;
            let wasPermanentConnection = false;

            // Ensure delay has proper structure
            const validatedDelay = {
              value: delay.value || 1,
              unit: delay.unit || "days",
            };

            // Store the updated delay in our state
            setUpdatedDelays((prev) => {
              return new Map(prev).set(connectionId, validatedDelay);
            });

            // Try to update the permanent connections
            const updatedConnections = workflow.connections.map((conn) => {
              if (conn.id === connectionId) {
                wasPermanentConnection = true;
                return { ...conn, delay: validatedDelay };
              }
              return conn;
            });

            if (wasPermanentConnection) {
              onWorkflowChange({
                ...workflow,
                connections: updatedConnections,
              });
            } else {
              // If not found, it's a temporary edge. Save it to our temporary state.
              setTemporaryDelays((prev) =>
                new Map(prev).set(connectionId, delay),
              );
            }

            setEditingDelay(null);
          }}
        />
      )}
    </>
  );
}

const MessageModal: FC<{
  messageIndex: number;
  emailSequences: Array<{
    persona: {
      name: string;
      title?: string;
      company_name?: string;
    };
    emails: { body_text: string }[];
  }>;
  onClose: () => void;
}> = ({ messageIndex, emailSequences, onClose }) => {
  const persona = emailSequences[0]?.persona;
  const messageText =
    emailSequences[0]?.emails[messageIndex - 1]?.body_text || "";

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-xl border border-zinc-600/30 bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-900 p-5 shadow-2xl">
        {/* Header with enhanced styling */}
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-blue-600 to-purple-600 shadow-lg">
              <svg
                className="h-4 w-4 text-white"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"
                />
              </svg>
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                Message {messageIndex}
              </h3>
              <p className="text-xs text-zinc-400">LinkedIn Message Preview</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-zinc-400 transition-all duration-200 hover:scale-110 hover:bg-zinc-800/80 hover:text-white">
            <svg
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            </svg>
          </button>
        </div>

        {/* Enhanced Recipient Info */}
        {persona && (
          <div className="mb-4 rounded-lg border border-zinc-600/30 bg-gradient-to-r from-zinc-800/50 to-zinc-700/50 p-3 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-blue-600 to-purple-600 font-bold text-white shadow-lg">
                {persona.name.charAt(0)}
              </div>
              <div className="flex-1">
                <h4 className="mb-1 text-base font-bold text-white">
                  {persona.name}
                </h4>
                <p className="text-xs text-zinc-300">
                  {persona.title}
                  {persona.company_name && (
                    <span className="text-zinc-400">
                      {" "}
                      • {persona.company_name}
                    </span>
                  )}
                </p>
              </div>
              <div className="flex items-center gap-1.5 rounded-full bg-blue-500/20 px-2 py-0.5">
                <div className="h-1 w-1 rounded-full bg-blue-400"></div>
                <span className="text-xs font-medium text-blue-400">
                  #{messageIndex}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Message Content */}
        <div className="mb-4 rounded-lg border border-zinc-600/30 bg-gradient-to-br from-blue-900/20 to-purple-900/20 p-4 backdrop-blur-sm">
          <div className="mb-2 flex items-center gap-2">
            <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue-600/20">
              <svg
                className="h-2.5 w-2.5 text-blue-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                />
              </svg>
            </div>
            <span className="text-xs font-medium text-zinc-300">
              Message Content
            </span>
          </div>
          <div className="whitespace-pre-wrap text-sm leading-relaxed text-white">
            {messageText || (
              <div className="text-xs italic text-zinc-400">
                No message content available. Please generate email sequences to
                see the message preview.
              </div>
            )}
          </div>
        </div>

        {/* Enhanced Footer */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <div className="flex items-center gap-1.5">
              <div className="h-1 w-1 rounded-full bg-blue-400"></div>
              <span>LinkedIn Message</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="h-1 w-1 rounded-full bg-purple-400"></div>
              <span>Sequence {messageIndex}</span>
            </div>
          </div>
          <Button
            onClick={onClose}
            className="bg-gradient-to-r from-blue-600 to-purple-600 px-4 py-2 text-sm text-white shadow-lg transition-all duration-200 hover:scale-105 hover:from-blue-700 hover:to-purple-700 hover:shadow-xl">
            Close
          </Button>
        </div>
      </div>
    </div>
  );
};

const DelayEditModal: FC<{
  connection: WorkflowConnectionProps;
  onClose: () => void;
  onSave: (delay: DelayConfig) => void;
}> = ({ connection, onClose, onSave }) => {
  const [delay, setDelay] = useState<{
    value: number | null | string;
    unit: "days" | "hours";
  }>(connection.delay || { value: 1, unit: "days" });
  const [error, setError] = useState<string>("");

  const validateDelay = (
    value: number | null | string,
    unit: "days" | "hours",
  ): string => {
    if (value === null || value === "" || isNaN(Number(value))) {
      return "Please enter a valid number";
    }
    const numValue = Number(value);
    if (numValue < 1) {
      return `Value must be at least 1 ${unit}`;
    }
    if (numValue > 99) {
      return `Can't be more than 99 ${unit}`;
    }
    return "";
  };

  const handleValueChange = (value: number | null | string) => {
    const newDelay = { ...delay, value };
    setDelay(newDelay);
    const validationError = validateDelay(value, newDelay.unit);
    setError(validationError);
  };

  const handleUnitChange = (unit: "days" | "hours") => {
    const newDelay = { ...delay, unit };
    setDelay(newDelay);
    const validationError = validateDelay(newDelay.value, unit);
    setError(validationError);
  };

  const handleSave = () => {
    const validationError = validateDelay(delay.value, delay.unit);
    if (validationError) {
      setError(validationError);
      return;
    }
    // Convert to proper DelayConfig format for saving
    const delayToSave: DelayConfig = {
      value:
        typeof delay.value === "string"
          ? parseInt(delay.value, 10)
          : delay.value || 1,
      unit: delay.unit,
    };
    onSave(delayToSave);
  };

  const isValid =
    !error &&
    delay.value !== null &&
    delay.value !== "" &&
    !isNaN(Number(delay.value)) &&
    Number(delay.value) >= 1 &&
    Number(delay.value) <= 99;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm"
      onClick={onClose}>
      <div
        className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/20">
            <ClockIcon className="h-5 w-5 text-blue-400" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">
              Delay before the next action
            </h3>
            <p className="text-sm text-zinc-400">
              Set the waiting time between workflow steps
            </p>
          </div>
        </div>

        {/* Input Section */}
        <div className="mb-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Duration
              </label>

              <input
                type="text"
                value={
                  delay.value === null || delay.value === ""
                    ? ""
                    : String(delay.value)
                }
                onChange={(e) => {
                  const inputValue = e.target.value;
                  if (inputValue === "") {
                    handleValueChange(null);
                  } else if (/^\d+$/.test(inputValue)) {
                    const value = parseInt(inputValue, 10);
                    handleValueChange(value);
                  }
                }}
                placeholder="Enter number (1-99)"
                className={`w-full rounded-lg border px-4 py-3 text-center text-lg font-medium transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500/50 ${
                  error
                    ? "border-red-500"
                    : "border-zinc-600 bg-zinc-800 text-white hover:border-zinc-500"
                }`}
                autoFocus
              />
            </div>

            <div className="flex-1">
              <label className="mb-2 block text-sm font-medium text-zinc-300">
                Unit
              </label>
              <div className="flex overflow-hidden rounded-lg border border-zinc-600 bg-zinc-800">
                <button
                  onClick={() => handleUnitChange("days")}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    delay.unit === "days"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-zinc-300 hover:bg-zinc-700 hover:text-white"
                  }`}>
                  Days
                </button>
                <button
                  onClick={() => handleUnitChange("hours")}
                  className={`flex-1 px-4 py-3 text-sm font-medium transition-colors ${
                    delay.unit === "hours"
                      ? "bg-blue-600 text-white shadow-lg"
                      : "text-zinc-300 hover:bg-zinc-700 hover:text-white"
                  }`}>
                  Hours
                </button>
              </div>
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 px-4 py-3">
              <div className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500/20">
                <span className="text-xs font-bold text-red-400">!</span>
              </div>
              <span className="text-sm text-red-400">{error}</span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end gap-3">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-zinc-600 text-zinc-300 hover:bg-zinc-800 hover:text-white">
            Cancel
          </Button>
          <Button
            onClick={handleSave}
            disabled={!isValid}
            className={`font-medium transition-all ${
              isValid
                ? "bg-blue-600 hover:bg-blue-700 hover:shadow-lg"
                : "cursor-not-allowed bg-zinc-600 text-zinc-400"
            }`}>
            Apply
          </Button>
        </div>
      </div>
    </div>
  );
};

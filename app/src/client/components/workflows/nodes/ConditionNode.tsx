"use client";

import React, { useState, useEffect } from "react";
import { Handle, Position } from "@xyflow/react";
import {
  Info,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Trash2,
} from "lucide-react";
import { Button } from "@/client/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Label } from "@/client/components/ui/label";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";

// Import the condition hierarchy from ConditionConfigurator






interface ConditionNodeData {
  label?: string;
  icon?: React.ReactNode;
  color?: string;
  configuration?: Record<string, unknown>;
  isConfigured?: boolean;
  onNodeUpdate?: (nodeId: string, updates: Record<string, unknown>) => void;
  onDeleteNode?: (nodeId: string) => void;
  nodeId?: string;
}



interface ConditionNodeProps {
  data: ConditionNodeData;
  selected?: boolean;
}

export function ConditionNode({ data, selected }: ConditionNodeProps) {
  const nodeData = data as unknown as ConditionNodeData;
  // Open config by default for new nodes (when not configured)
  const [isConfigOpen, setIsConfigOpen] = useState(!nodeData.isConfigured);
  const [config, setConfig] = useState<Record<string, unknown>>(
    (nodeData.configuration as Record<string, unknown>) || {},
  );

  // Confirmation modal for delete
  const { open: openDeleteConfirmation } = useConfirmationModal({
    title: "Delete Node",
    variant: "danger",
    confirmButtonText: "Delete",
    onConfirm: () => {
      if (nodeData.onDeleteNode && nodeData.nodeId) {
        nodeData.onDeleteNode(nodeData.nodeId);
      }
    },
  });

  // Sync local config with data prop
  useEffect(() => {
    setConfig((nodeData.configuration as Record<string, unknown>) || {});
  }, [nodeData.configuration]);

  const handleConfigUpdate = (field: string, value: unknown) => {
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);

    if (nodeData.onNodeUpdate && nodeData.nodeId) {
      nodeData.onNodeUpdate(nodeData.nodeId, {
        configuration: newConfig,
        isConfigured: true,
      });
    }
  };

  // Import the same condition hierarchy as ConditionConfigurator
  const CONDITION_HIERARCHY = {
    opened: {
      label: "Opened",
      subtypes: {
        not_responded: {
          label: "Not Responded",
        },
        responded: {
          label: "Responded",
          subsubtypes: {
            positive: "Positive",
            negative: "Negative",
            neutral: "Neutral",
            out_of_office: "Out of office",
            unsubscribed: "Unsubscribed",
            bounced: "Bounced",
          },
        },
        clicked: {
          label: "Clicked",
          subsubtypes: {
            link_clicked: "Link Clicked",
            button_clicked: "Button Clicked",
            video_clicked: "Video Clicked",
            video_watched: "Video Watched",
          },
        },
        replied: {
          label: "Replied",
          subsubtypes: {
            positive: "Positive",
            negative: "Negative",
            neutral: "Neutral",
            out_of_office: "Out of office",
            unsubscribed: "Unsubscribed",
            bounced: "Bounced",
          },
        },
      },
    },
    not_opened: {
      label: "Not Opened",
      subtypes: {}, // No subtypes for not opened - if not opened, can't have responses
    },
  };

  const condition = (config.condition as Record<string, unknown>) || {};

  const typeOptions = Object.entries(CONDITION_HIERARCHY).map(([key, value]) => ({
    value: key,
    label: value.label,
  }));

  const getAvailableSubtypes = () => {
    if (!condition.type || !CONDITION_HIERARCHY[condition.type as keyof typeof CONDITION_HIERARCHY]) {
      return [];
    }

    const type = CONDITION_HIERARCHY[condition.type as keyof typeof CONDITION_HIERARCHY];
    return Object.entries(type.subtypes || {}).map(([key, value]) => ({
      value: key,
      label: (value as { label: string }).label,
    }));
  };

  const getAvailableSubsubtypes = () => {
    if (!condition.type || !condition.subtype) {
      return [];
    }

    const type = CONDITION_HIERARCHY[condition.type as keyof typeof CONDITION_HIERARCHY];
    if (!type || !type.subtypes) {
      return [];
    }

    const subtype = type.subtypes[condition.subtype as keyof typeof type.subtypes];
    if (!subtype) {
      return [];
    }

    return Object.entries((subtype as { subsubtypes?: Record<string, string> }).subsubtypes || {}).map(([key, value]) => ({
      value: key,
      label: value as string,
    }));
  };

  const subtypeOptions = getAvailableSubtypes();
  const subsubtypeOptions = getAvailableSubsubtypes();

  return (
    <div
      className={`relative ${selected ? "ring-2 ring-indigo-500 ring-offset-2" : ""}`}>
      <div
        className={`bg-card w-80 rounded-lg border-2 shadow-sm transition-all hover:shadow-md ${
          nodeData.isConfigured ? "border-indigo-400" : "border-border"
        } ${selected ? "shadow-lg" : ""}`}>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded bg-indigo-500 text-sm font-bold text-white`}>
              🔀
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-foreground text-sm font-medium">
                Condition
              </div>
            </div>
            <div className="flex items-center gap-1">
              {nodeData.isConfigured ? (
                <CheckCircle className="h-4 w-4 text-green-500" />
              ) : (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger>
                      <Info className="h-4 w-4 text-amber-500" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Condition type not selected</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
              <div className="bg-border mx-2 h-4 w-px" />
              <Button
                variant="ghost"
                size="sm"
                className="h-6 w-6 p-0 text-red-500 hover:bg-red-50 hover:text-red-700"
                onClick={() => {
                  openDeleteConfirmation({
                    description: (
                      <>
                        Are you sure you want to delete{" "}
                        <strong>Condition</strong>? This action cannot be
                        undone.
                      </>
                    ),
                  });
                }}>
                <Trash2 className="h-3 w-3" />
              </Button>
              <div className="bg-border mx-1 h-4 w-px" />
              <div
                className="hover:bg-muted/50 flex h-8 w-12 cursor-pointer items-center justify-center rounded transition-colors"
                onClick={() => setIsConfigOpen(!isConfigOpen)}>
                {isConfigOpen ? (
                  <ChevronUp className="text-muted-foreground h-4 w-4" />
                ) : (
                  <ChevronDown className="text-muted-foreground h-4 w-4" />
                )}
              </div>
            </div>
          </div>

          {/* Description Section */}
          <div className="mt-2 border-t border-border/50 pt-2">
            <div className="text-muted-foreground text-xs italic">
              {condition.type 
                ? (() => {
                    const type = CONDITION_HIERARCHY[condition.type as keyof typeof CONDITION_HIERARCHY];
                    if (!type) { return "Checks if leads meet specific criteria"; }
                    
                    let description = `Checks if leads ${type.label.toLowerCase()} any emails`;
                    
                    if (condition.subtype && type.subtypes) {
                      const subtype = type.subtypes[condition.subtype as keyof typeof type.subtypes];
                      if (subtype) {
                        description += ` and ${(subtype as { label: string }).label.toLowerCase()}`;
                        
                        if (condition.subsubtype && (subtype as { subsubtypes?: Record<string, string> }).subsubtypes) {
                          const subsubtype = (subtype as { subsubtypes: Record<string, string> }).subsubtypes[condition.subsubtype as string];
                          if (subsubtype) {
                            description += ` with ${subsubtype.toLowerCase()} response`;
                          }
                        }
                      }
                    }
                    
                    return description;
                  })()
                : "Checks if leads meet specific criteria before proceeding"
              }
            </div>
          </div>

          {/* Configuration Dropdown */}
          {isConfigOpen && (
            <div className="mt-3 space-y-3 border-t pt-3">
              <div>
                <Label className="text-muted-foreground text-xs font-medium">
                  Type
                </Label>
                <Select
                  value={(condition.type as string) || ""}
                  onValueChange={(value) => {
                    const newCondition = { type: value };
                    handleConfigUpdate("condition", newCondition);
                  }}>
                  <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent className="bg-background border-border">
                    {typeOptions.map((option) => (
                      <SelectItem
                        key={option.value}
                        value={option.value}
                        className="text-xs">
                        {option.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Only show subtype dropdown if there are available subtypes */}
              {subtypeOptions.length > 0 && (
                <div>
                  <Label className="text-muted-foreground text-xs font-medium">
                    Subtype
                  </Label>
                  <Select
                    value={(condition.subtype as string) || ""}
                    onValueChange={(value) => {
                      const newCondition = { ...condition, subtype: value };
                      handleConfigUpdate("condition", newCondition);
                    }}>
                    <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                      <SelectValue placeholder="Select subtype" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border">
                      {subtypeOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-xs">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Only show subsubtype dropdown if there are available subsubtypes */}
              {subsubtypeOptions.length > 0 && (
                <div>
                  <Label className="text-muted-foreground text-xs font-medium">
                    Sub-subtype
                  </Label>
                  <Select
                    value={(condition.subsubtype as string) || ""}
                    onValueChange={(value) => {
                      const newCondition = { ...condition, subsubtype: value };
                      handleConfigUpdate("condition", newCondition);
                    }}>
                    <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                      <SelectValue placeholder="Select sub-subtype" />
                    </SelectTrigger>
                    <SelectContent className="bg-background border-border">
                      {subsubtypeOptions.map((option) => (
                        <SelectItem
                          key={option.value}
                          value={option.value}
                          className="text-xs">
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Single in/out handles */}
      <Handle
        type="target"
        position={Position.Top}
        className="!h-4 !w-8 !rounded-md !border-2 !border-white !bg-indigo-500 !shadow-lg"
        style={{
          height: "16px",
          width: "32px",
          borderRadius: "6px",
          backgroundColor: "#6366f1",
          border: "2px solid white",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        }}
      />
      <Handle
        id="out"
        type="source"
        position={Position.Bottom}
        className="!h-4 !w-8 !rounded-md !border-2 !border-white !bg-indigo-500 !shadow-lg"
        style={{
          height: "16px",
          width: "32px",
          borderRadius: "6px",
          backgroundColor: "#6366f1",
          border: "2px solid white",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        }}
      />
    </div>
  );
}



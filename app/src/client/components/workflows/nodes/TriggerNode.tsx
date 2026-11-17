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
// import { Input } from "@/client/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";

interface TriggerNodeData {
  label: string;
  subtype?: string;
  icon?: React.ReactNode;
  color?: string;
  configuration?: Record<string, unknown>;
  isConfigured?: boolean;
  onNodeUpdate?: (nodeId: string, updates: Record<string, unknown>) => void;
  onDeleteNode?: (nodeId: string) => void;
  nodeId?: string;
  campaigns?: Array<{ id: string; name: string }>;
  visitorLists?: Array<{ id: string; name: string }>;
  isCampaignsLoading?: boolean;
  isVisitorListsLoading?: boolean;
}

interface TriggerNodeProps {
  data: TriggerNodeData;
  selected?: boolean;
}

export function TriggerNode({ data, selected }: TriggerNodeProps) {
  const nodeData = data as unknown as TriggerNodeData;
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
    onConfirm: (_nodeName: string) => {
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

  const triggerConfig =
    (config.trigger_config as Record<string, unknown>) || {};

  return (
    <div
      className={`relative ${selected ? "ring-2 ring-blue-500 ring-offset-2" : ""}`}>
      <div
        className={`bg-card w-80 rounded-lg border-2 shadow-sm transition-all hover:shadow-md ${
          nodeData.isConfigured ? "border-green-400" : "border-border"
        } ${selected ? "shadow-lg" : ""}`}>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded bg-blue-500 text-sm font-bold text-white`}>
              ⚡
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-foreground text-sm font-medium">
                {nodeData.label}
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
                      <p>{nodeData.subtype === "visitor_list_added" ? "Visitor list not selected" : "Campaign not selected or delay not configured"}</p>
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
                    data: nodeData.label,
                    description: (
                      <>
                        Are you sure you want to delete{" "}
                        <strong>{nodeData.label}</strong>? This action cannot be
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
          {nodeData.subtype === "campaign_completed" && (
            <div className="mt-2 border-t border-border/50 pt-2">
              <div className="text-muted-foreground text-xs italic">
                {nodeData.isConfigured 
                  ? (() => {
                      const campaignId = triggerConfig.completed_campaign_id as string;
                      const campaign = nodeData.campaigns?.find(c => c.id === campaignId);
                      return campaign 
                        ? `Triggers when "${campaign.name}" campaign finishes sending all emails for a lead`
                        : "Triggers when a campaign finishes sending all emails for a lead";
                    })()
                  : "Select a campaign to trigger this workflow"
                }
              </div>
            </div>
          )}

          {/* NEW: Add visitor list description */}
          {nodeData.subtype === "visitor_list_added" && (
            <div className="mt-2 border-t border-border/50 pt-2">
              <div className="text-muted-foreground text-xs italic">
                {nodeData.isConfigured 
                  ? (() => {
                      const listId = triggerConfig.visitor_list_id as string;
                      const list = nodeData.visitorLists?.find(l => l.id === listId);
                      return list 
                        ? `Triggers when a contact is added to "${list.name}" visitor list`
                        : "Triggers when a contact is added to a visitor list";
                    })()
                  : "Select a visitor list to trigger this workflow"
                }
              </div>
            </div>
          )}

          {/* Configuration Dropdown */}
          {isConfigOpen && (
            <div className="mt-3 space-y-3 border-t pt-3">
              {nodeData.subtype === "campaign_completed" && (
                <>
                  <div>
                    <Label className="text-muted-foreground text-xs font-medium">
                      Campaign
                    </Label>
                    <Select
                      value={
                        (triggerConfig.completed_campaign_id as string) || ""
                      }
                      onValueChange={(value) => {
                        const newTriggerConfig = {
                          ...triggerConfig,
                          completed_campaign_id: value,
                        };
                        handleConfigUpdate("trigger_config", newTriggerConfig);
                      }}>
                      <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                        <SelectValue placeholder="Select campaign" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border">
                        {nodeData.isCampaignsLoading ? (
                          <SelectItem disabled value="loading">
                            Loading...
                          </SelectItem>
                        ) : nodeData.campaigns &&
                          nodeData.campaigns.length > 0 ? (
                          nodeData.campaigns.map((campaign) => (
                            <SelectItem
                              key={campaign.id}
                              value={campaign.id}
                              className="text-xs">
                              {campaign.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem disabled value="no-campaigns">
                            No campaigns available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}

              {/* NEW: Add visitor list configuration */}
              {nodeData.subtype === "visitor_list_added" && (
                <>
                  <div>
                    <Label className="text-muted-foreground text-xs font-medium">
                      Visitor List
                    </Label>
                    <Select
                      value={(triggerConfig.visitor_list_id as string) || ""}
                      onValueChange={(value) => {
                        const newTriggerConfig = {
                          ...triggerConfig,
                          visitor_list_id: value,
                        };
                        handleConfigUpdate("trigger_config", newTriggerConfig);
                      }}>
                      <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                        <SelectValue placeholder="Select visitor list" />
                      </SelectTrigger>
                      <SelectContent className="bg-background border-border">
                        {nodeData.isVisitorListsLoading ? (
                          <SelectItem disabled value="loading">
                            Loading...
                          </SelectItem>
                        ) : nodeData.visitorLists &&
                          nodeData.visitorLists.length > 0 ? (
                          nodeData.visitorLists.map((list) => (
                            <SelectItem
                              key={list.id}
                              value={list.id}
                              className="text-xs">
                              {list.name}
                            </SelectItem>
                          ))
                        ) : (
                          <SelectItem disabled value="no-lists">
                            No visitor lists available
                          </SelectItem>
                        )}
                      </SelectContent>
                    </Select>
                  </div>
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-4 !w-8 !rounded-md !border-2 !border-white !bg-blue-500 !shadow-lg"
        style={{
          height: "16px",
          width: "32px",
          borderRadius: "6px",
          backgroundColor: "#3b82f6",
          border: "2px solid white",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        }}
      />
    </div>
  );
}

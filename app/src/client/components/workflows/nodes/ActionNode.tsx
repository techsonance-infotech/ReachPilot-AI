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
import { Input } from "@/client/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/client/components/ui/tooltip";
import { useConfirmationModal } from "@/client/components/modals/confirmation/hooks/useConfirmationModal";

interface ActionNodeData {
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
  isCampaignsLoading?: boolean;
}

interface ActionNodeProps {
  data: ActionNodeData;
  selected?: boolean;
}

export function ActionNode({ data, selected }: ActionNodeProps) {
  const nodeData = data as unknown as ActionNodeData;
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

  return (
    <div
      className={`relative ${selected ? "ring-2 ring-purple-500 ring-offset-2" : ""}`}>
      <div
        className={`bg-card w-80 rounded-lg border-2 shadow-sm transition-all hover:shadow-md ${
          nodeData.isConfigured ? "border-purple-400" : "border-border"
        } ${selected ? "shadow-lg" : ""}`}>
        <div className="p-3">
          <div className="flex items-center gap-2">
            <div
              className={`flex h-6 w-6 items-center justify-center rounded bg-purple-500 text-sm font-bold text-white`}>
              ⚙️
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
                      <p>
                        Target campaign not selected or delay not configured
                      </p>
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
          {nodeData.subtype === "add_to_campaign" && (
            <div className="mt-2 border-t border-border/50 pt-2">
              <div className="text-muted-foreground text-xs italic">
                {nodeData.isConfigured 
                  ? (() => {
                      const campaignId = config.target_campaign_id as string;
                      const campaign = nodeData.campaigns?.find(c => c.id === campaignId);
                      const delayType = config.delay_type as string;
                      const delayDays = config.delay_days as number;
                      const delayHours = config.delay_hours as number;
                      
                      let description = campaign 
                        ? `Adds leads to "${campaign.name}" campaign`
                        : "Adds leads to a selected campaign";
                      
                      // Add delay information if configured
                      if (delayType && delayType !== "none") {
                        if (delayType === "relative" && (delayDays > 0 || delayHours > 0)) {
                          const delayText = [];
                          if (delayDays > 0) { delayText.push(`${delayDays} day${delayDays > 1 ? 's' : ''}`); }
                          if (delayHours > 0) { delayText.push(`${delayHours} hour${delayHours > 1 ? 's' : ''}`); }
                          description += ` after ${delayText.join(' and ')}`;
                        } else if (delayType === "absolute" && config.delay_absolute_date) {
                          const date = new Date(config.delay_absolute_date as string);
                          description += ` on ${date.toLocaleDateString()}`;
                        }
                      }
                      
                      description += " for follow-up";
                      return description;
                    })()
                  : "Select a campaign to add leads to"
                }
              </div>
            </div>
          )}

          {/* Configuration Dropdown */}
          {isConfigOpen && (
            <div className="mt-3 space-y-3 border-t pt-3">
              {nodeData.subtype === "add_to_campaign" && (
                <>
                  <div>
                    <Label className="text-muted-foreground text-xs font-medium">
                      Target Campaign
                    </Label>
                    <Select
                      value={(config.target_campaign_id as string) || ""}
                      onValueChange={(value) =>
                        handleConfigUpdate("target_campaign_id", value)
                      }>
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

                                     <div>
                     <Label className="text-muted-foreground text-xs font-medium">
                       Delay
                     </Label>
                     <div className="text-muted-foreground text-xs mt-1 mb-2">
                       When should this action execute?
                     </div>
                     <Select
                       value={(config.delay_type as string) || "none"}
                       onValueChange={(value) => {
                         const newConfig = {
                           ...config,
                           delay_type: value,
                           // Reset delay values when changing type
                           delay_days:
                             value === "relative"
                               ? (config.delay_days as number) || 0
                               : undefined,
                           delay_hours:
                             value === "relative"
                               ? (config.delay_hours as number) || 0
                               : undefined,
                           delay_absolute_date:
                             value === "absolute"
                               ? (config.delay_absolute_date as string) || ""
                               : undefined,
                         };
                         setConfig(newConfig);
                         if (nodeData.onNodeUpdate && nodeData.nodeId) {
                           nodeData.onNodeUpdate(nodeData.nodeId, {
                             configuration: newConfig,
                             isConfigured: true,
                           });
                         }
                       }}>
                       <SelectTrigger className="border-muted-foreground/30 bg-background mt-1 h-8 text-xs">
                         <SelectValue placeholder="Select when to execute" />
                       </SelectTrigger>
                       <SelectContent className="bg-background border-border">
                         <SelectItem value="none" className="text-xs">
                           Immediately
                         </SelectItem>
                         <SelectItem value="relative" className="text-xs">
                           After a specific time
                         </SelectItem>
                         <SelectItem value="absolute" className="text-xs">
                           At a specific date/time
                         </SelectItem>
                       </SelectContent>
                     </Select>
                   </div>

                   {(config.delay_type as string) === "relative" && (
                     <div className="space-y-2">
                       <div>
                         <Label className="text-muted-foreground text-xs font-medium">
                           Wait for
                         </Label>
                         <div className="flex gap-2">
                           <Input
                             type="number"
                             min="0"
                             value={(config.delay_days as number) || 0}
                             onChange={(e) => {
                               const newConfig = {
                                 ...config,
                                 delay_days: parseInt(e.target.value) || 0,
                               };
                               setConfig(newConfig);
                               if (nodeData.onNodeUpdate && nodeData.nodeId) {
                                 nodeData.onNodeUpdate(nodeData.nodeId, {
                                   configuration: newConfig,
                                   isConfigured: true,
                                 });
                               }
                             }}
                             className="mt-1 h-8 text-xs flex-1"
                             placeholder="0"
                           />
                           <div className="text-muted-foreground text-xs mt-2">
                             days
                           </div>
                           <Input
                             type="number"
                             min="0"
                             max="23"
                             value={(config.delay_hours as number) || 0}
                             onChange={(e) => {
                               const newConfig = {
                                 ...config,
                                 delay_hours: parseInt(e.target.value) || 0,
                               };
                               setConfig(newConfig);
                               if (nodeData.onNodeUpdate && nodeData.nodeId) {
                                 nodeData.onNodeUpdate(nodeData.nodeId, {
                                   configuration: newConfig,
                                   isConfigured: true,
                                 });
                               }
                             }}
                             className="mt-1 h-8 text-xs flex-1"
                             placeholder="0"
                           />
                           <div className="text-muted-foreground text-xs mt-2">
                             hours
                           </div>
                         </div>
                       </div>
                     </div>
                   )}

                   {(config.delay_type as string) === "absolute" && (
                     <div>
                       <Label className="text-muted-foreground text-xs font-medium">
                         Execute at
                       </Label>
                                                <div className="mt-1">
                           <Input
                             type="datetime-local"
                             value={(config.delay_absolute_date as string) || ""}
                             onChange={(e) => {
                               const newConfig = {
                                 ...config,
                                 delay_absolute_date: e.target.value,
                               };
                               setConfig(newConfig);
                               if (nodeData.onNodeUpdate && nodeData.nodeId) {
                                 nodeData.onNodeUpdate(nodeData.nodeId, {
                                   configuration: newConfig,
                                   isConfigured: true,
                                 });
                               }
                             }}
                             className="h-8 w-full text-xs pr-8"
                           />
                         </div>
                     </div>
                   )}
                </>
              )}
            </div>
          )}
        </div>
      </div>
      <Handle
        type="target"
        position={Position.Top}
        className="!h-4 !w-8 !rounded-md !border-2 !border-white !bg-purple-500 !shadow-lg"
        style={{
          height: "16px",
          width: "32px",
          borderRadius: "6px",
          backgroundColor: "#a855f7",
          border: "2px solid white",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        }}
      />
      <Handle
        type="source"
        position={Position.Bottom}
        className="!h-4 !w-8 !rounded-md !border-2 !border-white !bg-purple-500 !shadow-lg"
        style={{
          height: "16px",
          width: "32px",
          borderRadius: "6px",
          backgroundColor: "#a855f7",
          border: "2px solid white",
          boxShadow:
            "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",
        }}
      />
    </div>
  );
}

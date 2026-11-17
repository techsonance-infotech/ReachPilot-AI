"use client";

import React, { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/client/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Switch } from "@/client/components/ui/switch";
import { X, Trash2 } from "lucide-react";
import { campaignApi } from "@/client/api/query-keys/campaign";
import { ConditionConfigurator } from "./ConditionConfigurator";

interface ConditionConfig {
  type: string;
  subtype?: string;
  subsubtype?: string;
  operator?: string;
  value?: string;
}

interface WorkflowNodeData {
  label?: string;
  subtype?: string;
  configuration?: Record<string, unknown>;
  [key: string]: unknown;
}

interface WorkflowNode {
  id: string;
  type?: string;
  data?: WorkflowNodeData;
}

interface WorkflowSidebarProps {
  selectedNode: WorkflowNode | null;
  onNodeUpdate: (nodeId: string, updates: Record<string, unknown>) => void;
  onDeleteNode: (nodeId: string) => void;
  onClose: () => void;
  currentEntryCampaignId?: string | null;
}

export function WorkflowSidebar({
  selectedNode,
  onNodeUpdate,
  onDeleteNode,
  onClose,
  currentEntryCampaignId,
}: WorkflowSidebarProps) {
  const nodeData = selectedNode?.data;
  const [config, setConfig] = useState<Record<string, unknown>>(
    (nodeData?.configuration as Record<string, unknown>) || {},
  );

  // Fetch campaigns for the campaign dropdowns
  const {
    data: campaigns,
    isLoading: isCampaignsLoading,
    error: campaignsError,
  } = useQuery(campaignApi.all({ lightweight: true }));

  useEffect(() => {
    setConfig((nodeData?.configuration as Record<string, unknown>) || {});
  }, [selectedNode?.id, nodeData?.configuration]);

  const [showDelete, setShowDelete] = useState(false);
  const handleDelete = () => setShowDelete(true);
  const confirmDelete = () => {
    if (!selectedNode) {
      return;
    }
    onDeleteNode(selectedNode.id);
    setShowDelete(false);
    onClose();
  };

  const handleConfigUpdate = (field: string, value: unknown) => {
    if (!selectedNode) {
      return;
    }

    // Update local config state immediately
    const newConfig = { ...config, [field]: value };
    setConfig(newConfig);

    onNodeUpdate(selectedNode.id, {
      ...selectedNode.data,
      configuration: newConfig,
      isConfigured: true,
    });
  };

  const renderSelectField = (
    fieldName: string,
    options: { value: string; label: string }[],
    placeholder: string,
  ) => {
    return (
      <div>
        <Label htmlFor={fieldName} className="text-sm font-medium capitalize">
          {fieldName.replace("_", " ")}
        </Label>
        <Select
          value={(config[fieldName] as string) || ""}
          onValueChange={(value) => handleConfigUpdate(fieldName, value)}>
          <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
            <SelectValue
              placeholder={placeholder}
            >
              {options.find(option => option.value === (config[fieldName] as string))?.label || ""}
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="bg-background border-border border">
            {options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className="text-foreground hover:bg-accent hover:text-accent-foreground">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    );
  };

  const renderTriggerProperties = () => {
    const triggerType = nodeData?.subtype || (config.trigger_type as string);
    const triggerConfig =
      (config.trigger_config as Record<string, unknown>) || {};

    switch (triggerType) {
      case "campaign_completed":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="campaigns">When a lead completes campaign</Label>
              <Select
                value={(triggerConfig.completed_campaign_id as string) || ""}
                onValueChange={(value) => {
                  const newTriggerConfig = {
                    ...triggerConfig,
                    completed_campaign_id: value,
                  };
                  setConfig({ ...config, trigger_config: newTriggerConfig });
                  handleConfigUpdate("trigger_config", newTriggerConfig);
                }}>
                <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                  <SelectValue
                    placeholder="Select a campaign"
                  >
                    {campaigns?.find(c => c.id === triggerConfig.completed_campaign_id)?.name || ""}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {isCampaignsLoading ? (
                    <SelectItem disabled value="loading">
                      Loading campaigns...
                    </SelectItem>
                  ) : campaignsError ? (
                    <SelectItem disabled value="error">
                      Error loading campaigns
                    </SelectItem>
                  ) : !campaigns || campaigns.length === 0 ? (
                    <SelectItem disabled value="no-campaigns">
                      No campaigns available
                    </SelectItem>
                  ) : (
                    campaigns
                      .filter((campaign) => {
                        // If we have a current entry campaign, don't show it again
                        if (
                          currentEntryCampaignId &&
                          campaign.id === currentEntryCampaignId
                        ) {
                          return false;
                        }
                        return true;
                      })
                      .map((campaign) => (
                        <SelectItem key={campaign.id} value={campaign.id}>
                          {campaign.name}
                        </SelectItem>
                      ))
                  )}
                </SelectContent>
              </Select>
            </div>
          </div>
        );

      case "lead_campaign_activity":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="campaigns">
                Add them to this flow when they were part of campaign(s)
              </Label>
              <Select
                value={
                  ((triggerConfig.campaign_ids as string[]) || [])[0] || ""
                }
                onValueChange={(value) => {
                  const campaignIds = value ? [value] : [];
                  const newTriggerConfig = {
                    ...triggerConfig,
                    campaign_ids: campaignIds,
                  };
                  setConfig({ ...config, trigger_config: newTriggerConfig });
                  handleConfigUpdate("trigger_config", newTriggerConfig);
                }}>
                <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                  <SelectValue
                    placeholder="Select a campaign"
                  >
                    {campaigns?.find(c => c.id === ((triggerConfig.campaign_ids as string[]) || [])[0])?.name || ""}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {isCampaignsLoading ? (
                    <SelectItem disabled value="loading">
                      Loading campaigns...
                    </SelectItem>
                  ) : campaignsError ? (
                    <SelectItem disabled value="error">
                      Error loading campaigns
                    </SelectItem>
                  ) : !campaigns || campaigns.length === 0 ? (
                    <SelectItem disabled value="no-campaigns">
                      No campaigns available
                    </SelectItem>
                  ) : (
                    campaigns.map((campaign) => (
                      <SelectItem key={campaign.id} value={campaign.id}>
                        {campaign.name}
                      </SelectItem>
                    ))
                  )}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label
                htmlFor="campaign-activity"
                className="text-sm font-medium">
                And lead's latest campaign activity is
              </Label>
              <Select
                value={(triggerConfig.activity_type as string) || ""}
                onValueChange={(value) => {
                  const newTriggerConfig = {
                    ...triggerConfig,
                    activity_type: value,
                  };
                  setConfig({ ...config, trigger_config: newTriggerConfig });
                  handleConfigUpdate("trigger_config", newTriggerConfig);
                }}>
                <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                  <SelectValue
                    placeholder="Select activity type"
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="just_joined">
                    Just joined a campaign
                  </SelectItem>
                  <SelectItem value="in_active_campaign">
                    In an active campaign
                  </SelectItem>
                  <SelectItem value="opened_email">
                    Opened an email or LinkedIn message
                  </SelectItem>
                  <SelectItem value="clicked_link">
                    Clicked on a link
                  </SelectItem>
                  <SelectItem value="received_1_no_response">
                    Received 1 message without response
                  </SelectItem>
                  <SelectItem value="received_2_no_response">
                    Received 2 messages without response
                  </SelectItem>
                  <SelectItem value="sent_positive_response">
                    Sent a positive response
                  </SelectItem>
                  <SelectItem value="sent_negative_response">
                    Sent a negative response
                  </SelectItem>
                  <SelectItem value="unsubscribed">Unsubscribed</SelectItem>
                  <SelectItem value="out_of_office">Out of office</SelectItem>
                  <SelectItem value="has_question">Has a question</SelectItem>
                  <SelectItem value="completed_campaign">
                    Completed campaign
                  </SelectItem>
                  <SelectItem value="mql_score_threshold">
                    Has MQL score threshold
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            {(triggerConfig.activity_type as string) ===
              "mql_score_threshold" && (
              <div className="flex space-x-2">
                <div className="flex-1">
                  <Label
                    htmlFor="score-operator"
                    className="text-sm font-medium">
                    Operator
                  </Label>
                  <Select
                    value={(triggerConfig.score_operator as string) || ""}
                    onValueChange={(value) => {
                      handleConfigUpdate("trigger_config", {
                        ...triggerConfig,
                        score_operator: value,
                      });
                    }}>
                    <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                      <SelectValue
                        placeholder="Select operator"
                      />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="greater_than">Greater than</SelectItem>
                      <SelectItem value="less_than">Less than</SelectItem>
                      <SelectItem value="greater_equal">
                        Greater than or equal
                      </SelectItem>
                      <SelectItem value="less_equal">
                        Less than or equal
                      </SelectItem>
                      <SelectItem value="equals">Equals</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex-1">
                  <Label htmlFor="score-value" className="text-sm font-medium">
                    Score Value
                  </Label>
                  <Input
                    type="number"
                    value={(triggerConfig.score_value as number) || ""}
                    onChange={(e) => {
                      handleConfigUpdate("trigger_config", {
                        ...triggerConfig,
                        score_value: parseInt(e.target.value) || 0,
                      });
                    }}
                    placeholder="Enter score"
                    className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
                  />
                </div>
              </div>
            )}
          </div>
        );

      case "crm_field_changed":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="crm-field" className="text-sm font-medium">
                CRM Field
              </Label>
              <Input
                value={(triggerConfig.field_name as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("trigger_config", {
                    ...triggerConfig,
                    field_name: e.target.value,
                  })
                }
                placeholder="e.g., status, lead_score"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
            <div>
              <Label htmlFor="field-value" className="text-sm font-medium">
                Changed To
              </Label>
              <Input
                value={(triggerConfig.field_value as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("trigger_config", {
                    ...triggerConfig,
                    field_value: e.target.value,
                  })
                }
                placeholder="New value"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );

      case "score_threshold":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="score-type" className="text-sm font-medium">
                Score Type
              </Label>
              <Select
                value={(triggerConfig.score_type as string) || ""}
                onValueChange={(value) => {
                  handleConfigUpdate("trigger_config", {
                    ...triggerConfig,
                    score_type: value,
                  });
                }}>
                <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                  <SelectValue
                    placeholder="Select score type"
                  />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="engagement">Engagement</SelectItem>
                  <SelectItem value="intent">Intent</SelectItem>
                  <SelectItem value="fit">Fit</SelectItem>
                  <SelectItem value="activity">Activity</SelectItem>
                  <SelectItem value="negative">Negative</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex space-x-2">
              <div className="flex-1">
                <Label
                  htmlFor="threshold-operator"
                  className="text-sm font-medium">
                  Operator
                </Label>
                                  <Select
                    value={String(triggerConfig.operator || "")}
                    onValueChange={(value) => {
                      handleConfigUpdate("trigger_config", {
                        ...triggerConfig,
                        operator: value,
                      });
                    }}>
                  <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                    <SelectValue
                      placeholder="Select operator"
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="greater_than">Greater than</SelectItem>
                    <SelectItem value="less_than">Less than</SelectItem>
                    <SelectItem value="greater_equal">
                      Greater than or equal
                    </SelectItem>
                    <SelectItem value="less_equal">
                      Less than or equal
                    </SelectItem>
                    <SelectItem value="equals">Equals</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Label
                  htmlFor="threshold-value"
                  className="text-sm font-medium">
                  Threshold
                </Label>
                <Input
                  type="number"
                  value={(triggerConfig.threshold as number) || ""}
                  onChange={(e) => {
                    handleConfigUpdate("trigger_config", {
                      ...triggerConfig,
                      threshold: parseInt(e.target.value) || 0,
                    });
                  }}
                  placeholder="Enter threshold"
                  className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
                />
              </div>
            </div>
          </div>
        );

      case "time_delay":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="delay_hours" className="text-sm font-medium">
                Delay (hours)
              </Label>
              <Input
                type="number"
                value={(triggerConfig.delay_hours as number) || ""}
                onChange={(e) =>
                  handleConfigUpdate("trigger_config", {
                    ...triggerConfig,
                    delay_hours: parseInt(e.target.value) || 0,
                  })
                }
                placeholder="0"
                min="0"
                max="168"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
              <p className="mt-1 text-xs text-gray-500">
                Maximum 7 days (168 hours)
              </p>
            </div>
          </div>
        );

      case "crm_comparison":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="crm-field" className="text-sm font-medium">
                CRM Field
              </Label>
              <Input
                value={(triggerConfig.field_name as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("trigger_config", {
                    ...triggerConfig,
                    field_name: e.target.value,
                  })
                }
                placeholder="e.g., company_size, industry"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
            <div className="flex space-x-2">
              <div className="flex-1">
                <Label
                  htmlFor="comparison-operator"
                  className="text-sm font-medium">
                  Operator
                </Label>
                <Select
                  value={(triggerConfig.operator as string) || ""}
                  onValueChange={(value) => {
                    handleConfigUpdate("trigger_config", {
                      ...triggerConfig,
                      operator: value,
                    });
                  }}>
                  <SelectTrigger className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary bg-background text-white mt-1 h-10 border-2 text-sm font-medium">
                    <SelectValue
                      placeholder="Select operator"
                    />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="equals">Equals</SelectItem>
                    <SelectItem value="not_equals">Not equals</SelectItem>
                    <SelectItem value="contains">Contains</SelectItem>
                    <SelectItem value="not_contains">
                      Does not contain
                    </SelectItem>
                    <SelectItem value="in">In list</SelectItem>
                    <SelectItem value="not_in">Not in list</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex-1">
                <Label
                  htmlFor="comparison-value"
                  className="text-sm font-medium">
                  Value
                </Label>
                <Input
                  value={(triggerConfig.value as string) || ""}
                  onChange={(e) =>
                    handleConfigUpdate("trigger_config", {
                      ...triggerConfig,
                      value: e.target.value,
                    })
                  }
                  placeholder="Enter value"
                  className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
                />
              </div>
            </div>
          </div>
        );

      default:
        return (
          <div className="text-muted-foreground">
            No specific properties available for this trigger type.
          </div>
        );
    }
  };

  const renderActionProperties = () => {
    switch (nodeData?.subtype) {
      case "add_to_campaign":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="campaign_id" className="text-sm font-medium">
                Target Campaign
              </Label>
              {renderSelectField(
                "campaign_id",
                (campaigns || [])
                  .filter((c) => c.type === "Trigger-Based")
                  .map((campaign) => ({
                    value: campaign.id,
                    label: campaign.name,
                  })) || [],
                "Select a Trigger-Based campaign",
              )}
            </div>
            <div>
              <Label htmlFor="delay_hours" className="text-sm font-medium">
                Delay (hours)
              </Label>
              <Input
                type="number"
                value={(config.delay_hours as number) || ""}
                onChange={(e) =>
                  handleConfigUpdate(
                    "delay_hours",
                    parseInt(e.target.value) || 0,
                  )
                }
                placeholder="0"
                min="0"
                max="168"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
              <p className="mt-1 text-xs text-gray-500">
                Maximum 7 days (168 hours)
              </p>
            </div>
          </div>
        );

      case "update_score":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="score_type" className="text-sm font-medium">
                Score Type
              </Label>
              {renderSelectField(
                "score_type",
                [
                  { value: "engagement", label: "Engagement Score" },
                  { value: "intent", label: "Intent Score" },
                  { value: "fit", label: "Fit Score" },
                  { value: "activity", label: "Activity Score" },
                ],
                "Select score type",
              )}
            </div>
            <div>
              <Label htmlFor="score_change" className="text-sm font-medium">
                Score Change
              </Label>
              <Input
                type="number"
                value={(config.score_change as number) || ""}
                onChange={(e) =>
                  handleConfigUpdate(
                    "score_change",
                    parseInt(e.target.value) || 0,
                  )
                }
                placeholder="e.g., +10 or -5"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
            <div>
              <Label htmlFor="reason" className="text-sm font-medium">
                Reason
              </Label>
              <Input
                value={(config.reason as string) || ""}
                onChange={(e) => handleConfigUpdate("reason", e.target.value)}
                placeholder="Why is the score changing?"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );

      case "update_crm":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="field_name" className="text-sm font-medium">
                CRM Field
              </Label>
              {renderSelectField(
                "field_name",
                [
                  { value: "lead_status", label: "Lead Status" },
                  { value: "lead_score", label: "Lead Score" },
                  { value: "tags", label: "Tags" },
                  { value: "notes", label: "Notes" },
                  { value: "industry", label: "Industry" },
                  { value: "seniority_level", label: "Seniority Level" },
                  { value: "company_size", label: "Company Size" },
                ],
                "Select a field",
              )}
            </div>
            <div>
              <Label htmlFor="field_value" className="text-sm font-medium">
                New Value
              </Label>
              <Input
                value={(config.field_value as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("field_value", e.target.value)
                }
                placeholder="Enter new value"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );

      case "create_opportunity":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="opportunity_name" className="text-sm font-medium">
                Opportunity Name
              </Label>
              <Input
                value={(config.opportunity_name as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("opportunity_name", e.target.value)
                }
                placeholder="e.g., {{company_name}} - Demo Request"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
            <div>
              <Label htmlFor="stage" className="text-sm font-medium">
                Initial Stage
              </Label>
              {renderSelectField(
                "stage",
                [
                  { value: "prospecting", label: "Prospecting" },
                  { value: "qualification", label: "Qualification" },
                  { value: "proposal", label: "Proposal" },
                  { value: "negotiation", label: "Negotiation" },
                  { value: "closed_won", label: "Closed Won" },
                  { value: "closed_lost", label: "Closed Lost" },
                ],
                "Select initial stage",
              )}
            </div>
            <div>
              <Label htmlFor="estimated_value" className="text-sm font-medium">
                Estimated Value ($)
              </Label>
              <Input
                type="number"
                value={(config.estimated_value as number) || ""}
                onChange={(e) =>
                  handleConfigUpdate(
                    "estimated_value",
                    parseInt(e.target.value) || 0,
                  )
                }
                placeholder="Enter estimated deal value"
                min="0"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );

      case "webhook":
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="webhook_url" className="text-sm font-medium">
                Webhook URL
              </Label>
              <Input
                value={(config.webhook_url as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("webhook_url", e.target.value)
                }
                placeholder="https://your-system.com/webhook"
                type="url"
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 h-10 border-2 text-sm font-medium"
              />
            </div>
            <div>
              <Label htmlFor="method" className="text-sm font-medium">
                HTTP Method
              </Label>
              {renderSelectField(
                "method",
                [
                  { value: "POST", label: "POST" },
                  { value: "PUT", label: "PUT" },
                  { value: "PATCH", label: "PATCH" },
                ],
                "Select HTTP method",
              )}
            </div>
            <div>
              <Label htmlFor="headers" className="text-sm font-medium">
                Headers (JSON)
              </Label>
              <Textarea
                value={(config.headers as string) || ""}
                onChange={(e) => handleConfigUpdate("headers", e.target.value)}
                placeholder='{"Authorization": "Bearer token", "Content-Type": "application/json"}'
                rows={3}
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );

      default:
        return (
          <div className="space-y-4">
            <div>
              <Label htmlFor="action_data" className="text-sm font-medium">
                Action Configuration
              </Label>
              <Textarea
                value={(config.action_data as string) || ""}
                onChange={(e) =>
                  handleConfigUpdate("action_data", e.target.value)
                }
                placeholder="Enter action configuration..."
                rows={3}
                className="border-muted-foreground/30 hover:border-muted-foreground/50 focus:border-primary mt-1 border-2 text-sm font-medium"
              />
            </div>
          </div>
        );
    }
  };

  const renderConditionProperties = () => {
    const conditionConfig = (config.condition as Record<string, unknown>) || {};

    const handleConditionChange = (newConditionConfig: ConditionConfig) => {
      handleConfigUpdate("condition", newConditionConfig);
    };

    return (
      <ConditionConfigurator
        config={conditionConfig as unknown as ConditionConfig}
        onConfigChange={handleConditionChange}
      />
    );
  };

  return (
    <div className="bg-background border-border h-full w-[480px] overflow-y-auto border-l p-4">
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-lg font-semibold">
          {(nodeData?.label as string) || "Node Properties"}
        </h3>
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleDelete}
            className="text-red-600 hover:text-red-700">
            <Trash2 className="mr-1 h-4 w-4" />
            Delete
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="hover:bg-accent">
            <X className="mr-1 h-4 w-4" />
            Close
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm">
            {nodeData?.subtype === "campaign_completed" &&
              "🎯 Campaign Trigger"}
            {nodeData?.subtype === "crm_field_changed" && "🔄 CRM Field Change"}
            {nodeData?.subtype === "score_threshold" && "📊 Score Threshold"}
            {nodeData?.subtype === "add_to_campaign" && "📧 Add to Campaign"}
            {nodeData?.subtype === "update_score" && "⚡ Update Score"}
            {nodeData?.subtype === "update_crm" && "💼 Update CRM"}
            {nodeData?.subtype === "create_opportunity" &&
              "💰 Create Opportunity"}
            {nodeData?.subtype === "webhook" && "🔗 Webhook"}
            {![
              "campaign_completed",
              "crm_field_changed",
              "score_threshold",
              "add_to_campaign",
              "update_score",
              "update_crm",
              "create_opportunity",
              "webhook",
            ].includes((nodeData?.subtype as string) || "") && "Configuration"}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Type-specific Properties */}
          {selectedNode?.type === "trigger" && renderTriggerProperties()}
          {selectedNode?.type === "action" && renderActionProperties()}
          {selectedNode?.type === "condition" && renderConditionProperties()}

          {/* Common Properties */}
          <div className="flex items-center space-x-2">
            <Switch
              checked={(config.is_active as boolean) !== false}
              onCheckedChange={(checked) =>
                handleConfigUpdate("is_active", checked)
              }
            />
            <Label htmlFor="is_active" className="text-sm font-medium">
              Active
            </Label>
          </div>
        </CardContent>
      </Card>

      <div className="bg-muted/50 mt-6 rounded-lg p-4">
        <h4 className="mb-2 flex items-center text-sm font-medium">💡 Tips:</h4>
        <ul className="text-muted-foreground space-y-1 text-xs">
          <li>• Use variables like {"{{company_name}}"} in text fields</li>
          <li>• Set delays to avoid overwhelming leads</li>
          <li>• Test workflows with small groups first</li>
        </ul>
      </div>

      <AlertDialog open={showDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete node?</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this node? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setShowDelete(false)}>
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}

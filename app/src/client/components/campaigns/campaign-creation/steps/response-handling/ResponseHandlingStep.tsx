"use client";

import React, { useState, useEffect } from "react";
import { useCampaignCreationContext } from "@/client/components/campaigns/campaign-creation/CampaignCreationContext";
import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { Button } from "@/client/components/ui/button";
import { Textarea } from "@/client/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/client/components/ui/select";
import { Switch } from "@/client/components/ui/switch";
import { Label } from "@/client/components/ui/label";
import {
  Plus,
  Trash2,
  Edit3,
  AlertTriangle,
  CheckCircle,
  UserX,
  MessageSquare,
  Bot,
  Shield,
  Clock,
  ChevronDown,
  ChevronRight,
} from "lucide-react";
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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import toast from "react-hot-toast";
import { ResponseHandlingRule, ResponseType } from "@reachpilot-ai/db";
import { useUpdateCampaignMetadataField } from "@/client/api/mutations/campaign";
import { isLinkedInCampaignType } from "@reachpilot-ai/db";
import { ResponseHandlingDisabled } from "./ResponseHandlingDisabled";

// Response type configurations with icons and descriptions
const RESPONSE_TYPES: Record<
  string,
  {
    label: string;
    description: string;
    icon: React.ReactNode;
    category: "negative" | "positive" | "neutral" | "system";
    allowMultiple?: boolean; // Whether users can create multiple rules of this type
  }
> = {
  out_of_office: {
    label: "Out of Office",
    description: "Automated out-of-office replies",
    icon: <Clock className="h-4 w-4" />,
    category: "system",
    allowMultiple: false,
  },
  bounce: {
    label: "Bounce",
    description: "Email delivery failed",
    icon: <AlertTriangle className="h-4 w-4" />,
    category: "system",
    allowMultiple: false,
  },
  negative_not_interested: {
    label: "Not Interested",
    description: "Polite decline or not interested",
    icon: <UserX className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: false,
  },
  negative_nasty_unsubscribe: {
    label: "Unsubscribe like text",
    description: "Angry or rude unsubscribe request",
    icon: <Shield className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: false,
  },
  unsubscribe: {
    label: "Unsubscribe",
    description: "Standard unsubscribe request",
    icon: <UserX className="h-4 w-4" />,
    category: "negative",
    allowMultiple: false,
  },
  neutral_wrong_person: {
    label: "Wrong Person",
    description: "Not the right contact person",
    icon: <MessageSquare className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: false,
  },
  neutral_come_back_later: {
    label: "Come Back Later",
    description: "Ask to follow up in future",
    icon: <Clock className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: false,
  },
  positive_interested: {
    label: "Interested",
    description: "Shows interest in the offer",
    icon: <CheckCircle className="h-4 w-4" />,
    category: "positive",
    allowMultiple: false,
  },
  positive_with_question: {
    label: "Positive Questions/Statements",
    description: "Interested prospects with questions or positive statements",
    icon: <MessageSquare className="h-4 w-4" />,
    category: "positive",
    allowMultiple: true,
  },
  positive_wants_cta: {
    label: "Wants CTA/Demo",
    description: "Interested in learning more, wants CTA or demo",
    icon: <CheckCircle className="h-4 w-4" />,
    category: "positive",
    allowMultiple: true,
  },
  neutral_with_question: {
    label: "Neutral Questions/Statements",
    description: "Questions or statements with unclear interest level",
    icon: <MessageSquare className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: true,
  },
  other: {
    label: "Last option: AI research and response",
    description:
      "If nothing matched, AI will research a website and respond appropriately",
    icon: <Bot className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: true,
  },
  question_not_matched: {
    label: "Question (No Match)",
    description: "Questions that don't match any defined patterns",
    icon: <MessageSquare className="h-4 w-4" />,
    category: "neutral",
    allowMultiple: false,
  },
};

const InfoSteps = [
  {
    title: "Priority Order",
    description:
      "Rules are processed from priority 1 (highest) to lowest. First matching rule wins.",
  },
  {
    title: "Smart Pattern Matching",
    description:
      "AI uses intent matching to identify similar questions (not exact text) → Uses your guidance to craft contextual responses",
  },
  {
    title: "Manual Responses",
    description: "Send predefined messages for specific response types",
  },
  {
    title: "AI Research",
    description: "Let AI analyze and craft appropriate responses automatically",
  },
  {
    title: "Owner Notification",
    description:
      "Campaign owner is CC'd on all responses for visibility and follow-up",
  },
  {
    title: "Click any rule",
    description: "to edit it and change its priority or settings in the dialog",
  },
];

export function ResponseHandlingStep() {
  const {
    data: { campaign },
    state: { isViewOnly },
  } = useCampaignCreationContext();

  const isLinkedInCampaign = isLinkedInCampaignType(campaign.type);

  const [rules, setRules] = useState<ResponseHandlingRule[]>([]);
  const [editingRule, setEditingRule] = useState<ResponseHandlingRule | null>(
    null,
  );
  const [deleteConfirmRule, setDeleteConfirmRule] =
    useState<ResponseHandlingRule | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [newRuleData, setNewRuleData] = useState<Partial<ResponseHandlingRule>>(
    {},
  );
  const [formErrors, setFormErrors] = useState<{
    question_pattern?: string;
    custom_message?: string;
  }>({});
  const [editFormErrors, setEditFormErrors] = useState<{
    question_pattern?: string;
    custom_message?: string;
  }>({});

  // Add state for collapsible sections
  const [expandedSections, setExpandedSections] = useState({
    negative: false,
    engagement: false,
    ai: false,
  });

  const { mutateAsync: updateCampaignMetadataField } =
    useUpdateCampaignMetadataField();

  const isResponseHandlingEnabled =
    campaign?.metadata?.wizard?.steps?.responseHandling
      ?.enableResponseHandling ?? false;

  // Function to enable response handling
  const onClickEnableResponseHandling = async () => {
    try {
      // Enable response handling and all rules in one API call
      const updatedRules = rules?.map((rule) => ({
        ...rule,
        is_enabled: true,
      }));

      await updateCampaignMetadataField({
        campaignId: campaign.id,
        field: "wizard.steps.responseHandling",
        value: {
          enableResponseHandling: true,
          rules: updatedRules,
        },
      });
      setRules(updatedRules);
    } catch (_error) {
      toast.error("Failed to enable response handling");
    }
  };

  const onClickDisableResponseHandling = async () => {
    try {
      const updatedRules = rules?.map((rule) => ({
        ...rule,
        is_enabled: false,
      }));

      await updateCampaignMetadataField({
        campaignId: campaign.id,
        field: "wizard.steps.responseHandling",
        value: {
          enableResponseHandling: false,
          rules: updatedRules,
        },
      });
      setRules(updatedRules);
    } catch (_error) {
      toast.error("Failed to disable response handling");
    }
  };

  // Load existing rules from campaign metadata
  useEffect(() => {
    try {
      const existingRules =
        campaign.metadata?.wizard?.steps?.responseHandling?.rules;
      if (existingRules && existingRules.length > 0) {
        setRules(existingRules);
      } else {
        setRules([]);
      }
    } catch (_error) {
      toast.error("Failed to load response handling rules");
      setRules([]);
    }
  }, [campaign.metadata?.wizard?.steps?.responseHandling?.rules]);

  // Save rules to database
  const saveRulesToDatabase = async (rulesToSave: ResponseHandlingRule[]) => {
    try {
      await updateCampaignMetadataField({
        campaignId: campaign.id,
        field: "wizard.steps.responseHandling.rules",
        value: rulesToSave,
      });
    } catch (_error) {
      toast.error("Failed to save response handling rules");
    }
  };

  const handleSaveRules = async () => {
    setIsSaving(true);
    try {
      await saveRulesToDatabase(rules);
      toast.success("Response handling rules saved successfully");
    } catch (_error) {
      toast.error("Failed to save response handling rules");
    } finally {
      setIsSaving(false);
    }
  };

  const handleEditRule = (rule: ResponseHandlingRule) => {
    setEditingRule({ ...rule });
    setShowEditDialog(true);
  };

  const handleSaveEdit = async () => {
    if (!editingRule) {
      return;
    }

    if (!validateEditForm()) {
      return;
    }

    setIsSaving(true);
    try {
      // Find the rule that currently has the same priority
      const conflictingRule = rules.find(
        (rule) =>
          rule.priority === editingRule.priority && rule.id !== editingRule.id,
      );

      // Update the rules array with the modified rule and adjust other priorities
      const updatedRules = rules.map((rule) => {
        if (rule.id === editingRule.id) {
          return editingRule;
        }
        // If this rule has a priority >= the new priority, increment it
        if (conflictingRule && rule.priority >= editingRule.priority) {
          return { ...rule, priority: rule.priority + 1 };
        }
        return rule;
      });

      // Sort by priority to ensure correct order
      const sortedRules = updatedRules.sort((a, b) => a.priority - b.priority);

      setRules(sortedRules);
      await saveRulesToDatabase(sortedRules);

      setEditingRule(null);
      setShowEditDialog(false);
      setEditFormErrors({});
      toast.success("Changes saved successfully");
    } catch (_error) {
      toast.error("Failed to save changes");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRule = (rule: ResponseHandlingRule) => {
    setDeleteConfirmRule(rule);
  };

  const confirmDeleteRule = async () => {
    if (!deleteConfirmRule) {
      return;
    }

    const updatedRules = rules.filter(
      (rule) => rule.response_type !== deleteConfirmRule.response_type,
    );
    setRules(updatedRules);
    try {
      await saveRulesToDatabase(updatedRules);
      toast.success("Rule deleted and saved");
    } catch (_error) {
      toast.error("Failed to delete rule");
    }
    setDeleteConfirmRule(null);
  };

  const handleCreateRule = () => {
    if (editingRule) {
      return; // Prevent multiple creates or editing conflicts
    }

    // Reset new rule data and show dialog
    setNewRuleData({
      response_type: "positive_with_question", // Default to regular engagement rule
      response_mode: "pattern_match", // Default to pattern match for question/answer
      actions: { cc_owner: true, update_crm: true }, // Default to CC owner and update CRM
      priority: rules.length + 1,
      question_pattern: "",
      custom_message: "",
      cta_url: "",
    });
    setShowCreateDialog(true);
  };

  const validateForm = () => {
    const errors: {
      question_pattern?: string;
      custom_message?: string;
    } = {};

    if (newRuleData.response_mode !== "dont_respond") {
      if (!newRuleData.question_pattern?.trim()) {
        errors.question_pattern =
          "Please describe what the statement/question should be about";
      }
      if (!newRuleData.custom_message?.trim()) {
        errors.custom_message = "Please provide a canned answer";
      }
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateRuleFromDialog = async () => {
    if (!validateForm()) {
      return;
    }

    const newRule: ResponseHandlingRule = {
      id: `custom-${Date.now()}`,
      response_type: "positive_with_question",
      response_mode: newRuleData.response_mode || "pattern_match",
      actions: newRuleData.actions || { cc_owner: true, update_crm: true },
      priority: newRuleData.priority || rules.length + 1,
      question_pattern: newRuleData.question_pattern,
      custom_message: newRuleData.custom_message,
      cta_url: newRuleData.cta_url,
      is_enabled: true,
    };

    // Find any rules that need their priority adjusted
    const updatedRules = rules.map((rule) => {
      if (rule.priority >= newRule.priority) {
        return { ...rule, priority: rule.priority + 1 };
      }
      return rule;
    });

    // Add new rule and sort by priority
    const newRules = [...updatedRules, newRule];
    const sortedRules = newRules.sort((a, b) => a.priority - b.priority);

    setRules(sortedRules);
    try {
      await saveRulesToDatabase(sortedRules);
      toast.success(
        `New ${newRuleData.response_mode === "dont_respond" ? "no-response" : "engagement"} rule created and saved`,
      );
    } catch (_error) {
      toast.error("Failed to create rule");
    }
    setShowCreateDialog(false);
    setNewRuleData({});
  };

  const renderRuleCard = (
    rule: ResponseHandlingRule,
    _index: number,
    stableKey?: string,
  ) => {
    const responseConfig = RESPONSE_TYPES[rule.response_type as ResponseType];
    const isAIRule = rule.response_type === "other";

    // For LinkedIn campaigns, customize the AI rule label
    const ruleLabel = isAIRule
      ? "AI research and response"
      : responseConfig?.label || rule.response_type;

    return (
      <div
        key={stableKey || `display-${rule.response_type}`}
        className={`group relative ${
          isAIRule
            ? "border-2 border-blue-500/30 bg-gradient-to-br from-blue-900/40 via-purple-900/30 to-cyan-900/20 hover:border-blue-400/50 hover:shadow-xl hover:shadow-blue-500/20"
            : "border border-zinc-700/50 bg-gradient-to-br from-zinc-900/90 to-zinc-800/50 hover:border-zinc-600/70 hover:shadow-lg hover:shadow-zinc-900/20"
        } cursor-pointer rounded-xl p-6 backdrop-blur-sm transition-all duration-200`}
        onClick={() => !isViewOnly && handleEditRule(rule)}>
        {/* Special AI glow effect */}
        {isAIRule && (
          <>
            <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-blue-400/5 via-purple-400/5 to-cyan-400/5" />
            <div className="pointer-events-none absolute -inset-1 rounded-xl bg-gradient-to-r from-blue-500/20 via-purple-500/20 to-cyan-500/20 opacity-30 blur-sm transition-opacity group-hover:opacity-50" />
          </>
        )}

        {/* Subtle inner glow for regular cards */}
        {!isAIRule && (
          <div className="pointer-events-none absolute inset-0 rounded-xl bg-gradient-to-br from-zinc-700/5 to-transparent" />
        )}

        {/* Header */}
        <div className="relative mb-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-3">
              <div
                className={`rounded-lg border p-2 transition-colors ${
                  isAIRule
                    ? "border-blue-400/40 bg-gradient-to-br from-blue-500/20 to-purple-500/20 group-hover:border-blue-300/60"
                    : "border-zinc-700/30 bg-zinc-800/50 group-hover:border-zinc-600/50"
                }`}>
                {isAIRule ? (
                  <Bot className="h-4 w-4 text-blue-400" />
                ) : (
                  responseConfig?.icon
                )}
              </div>
              <div>
                <span
                  className={`font-medium ${isAIRule ? "text-blue-100" : "text-zinc-100"}`}>
                  {ruleLabel}
                </span>
                <div className="mt-1 flex items-center gap-2">
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                      isAIRule
                        ? "border-blue-500/30 bg-blue-900/30 text-blue-300"
                        : "border-zinc-600/30 bg-zinc-700/30 text-zinc-400"
                    }`}>
                    Priority {rule.priority}
                  </span>
                  {isAIRule && (
                    <span className="inline-flex items-center rounded-md border border-cyan-500/30 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-300">
                      ✨ AI Powered
                    </span>
                  )}
                  <span
                    className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                      rule.is_enabled
                        ? "border-blue-500/30 bg-blue-900/30 text-blue-300"
                        : "border-red-500/30 bg-red-900/30 text-red-300"
                    }`}>
                    {rule.is_enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
            <Switch
              disabled={isViewOnly}
              checked={rule.is_enabled}
              onCheckedChange={(checked) => {
                const updatedRule = { ...rule, is_enabled: checked };
                const updatedRules = rules.map((r) =>
                  r.id === rule.id ? updatedRule : r,
                );
                setRules(updatedRules);
                saveRulesToDatabase(updatedRules);
              }}
              className="mr-2"
            />
            <button
              onClick={() => handleEditRule(rule)}
              disabled={isViewOnly}
              className="rounded-lg border border-zinc-700/30 bg-zinc-800/50 p-2 text-zinc-400 transition-all duration-200 hover:border-zinc-600/50 hover:bg-zinc-700/50 hover:text-zinc-300 disabled:opacity-50">
              <Edit3 className="h-3.5 w-3.5" />
            </button>
            {!["bounce", "unsubscribe", "out_of_office", "other"].includes(
              rule.response_type,
            ) && (
              <button
                onClick={() => handleDeleteRule(rule)}
                disabled={isViewOnly}
                className="rounded-lg border border-zinc-700/30 bg-zinc-800/50 p-2 text-zinc-400 transition-all duration-200 hover:border-red-600/30 hover:bg-red-900/30 hover:text-red-400 disabled:opacity-50">
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Rule Logic */}
        <div className="relative space-y-4 text-sm">
          {/* IF Section */}
          <div
            className={`rounded-lg border p-4 ${
              isAIRule
                ? "border-blue-600/30 bg-gradient-to-r from-blue-900/20 to-purple-900/20"
                : "border-zinc-700/20 bg-zinc-800/30"
            }`}>
            {rule.question_pattern ? (
              <p className={isAIRule ? "text-blue-100" : "text-zinc-200"}>
                <span
                  className={`font-medium ${isAIRule ? "text-blue-50" : "text-zinc-100"}`}>
                  If statement/question is similar to:
                </span>
                <span
                  className={`ml-1 ${isAIRule ? "text-blue-200" : "text-zinc-300"}`}>
                  {rule.question_pattern}
                </span>
              </p>
            ) : rule.response_type === "question_not_matched" ? (
              <p className={isAIRule ? "text-blue-100" : "text-zinc-200"}>
                <span
                  className={`font-medium ${isAIRule ? "text-blue-50" : "text-zinc-100"}`}>
                  If question doesn't match any patterns:
                </span>
                <span
                  className={`ml-1 ${isAIRule ? "text-blue-200" : "text-zinc-300"}`}>
                  Use AI research
                </span>
              </p>
            ) : (
              <p className={isAIRule ? "text-blue-100" : "text-zinc-200"}>
                <span
                  className={`font-medium ${isAIRule ? "text-blue-50" : "text-zinc-100"}`}>
                  {isAIRule
                    ? "If no other rules match:"
                    : `If it's a ${responseConfig?.label?.toLowerCase() || rule.response_type}:`}
                </span>
              </p>
            )}
          </div>

          {/* THEN Section */}
          <div
            className={`rounded-lg border p-4 ${
              isAIRule
                ? "border-purple-600/30 bg-gradient-to-r from-purple-900/20 to-cyan-900/20"
                : "border-zinc-700/20 bg-zinc-800/30"
            }`}>
            <span
              className={`font-medium ${isAIRule ? "text-purple-100" : "text-zinc-100"}`}>
              Then:{" "}
            </span>
            <span className={isAIRule ? "text-purple-200" : "text-zinc-300"}>
              {isAIRule
                ? "🤖 AI researches the website and crafts a personalized response"
                : [
                    rule.actions.stop_campaign && "Stop campaign",
                    rule.actions.unsubscribe && "Unsubscribe",
                    rule.response_mode === "dont_respond" && "Don't respond",
                    (rule.response_mode === "pattern_match" ||
                      rule.response_mode === "ai_research") &&
                      "AI research & respond",
                    rule.actions.cc_owner && "CC owner",
                    rule.actions.update_crm && "Update CRM",
                  ]
                    .filter(Boolean)
                    .join(", ") || "Do nothing"}
            </span>
          </div>

          {/* GUIDANCE Section */}
          {rule.custom_message && (
            <div className="rounded-lg border border-blue-700/20 bg-gradient-to-br from-blue-900/10 to-blue-800/5 p-4">
              <p className="mb-2 text-xs font-medium text-blue-400/80">
                {rule.response_mode === "pattern_match"
                  ? "Custom Answer (Guidance):"
                  : "AI Guidance:"}
              </p>
              <p className="text-sm leading-relaxed text-zinc-200">
                {rule.custom_message}
              </p>
              <p className="mt-2 text-xs text-blue-400/60">
                AI uses this as inspiration and guidance, adapting the response
                to match the prospect's specific context and question
              </p>
              {rule.cta_url && (
                <div className="mt-3 border-t border-blue-700/20 pt-3">
                  <p className="mb-1 text-xs font-medium text-blue-400/80">
                    Website URL:
                  </p>
                  <p className="break-all rounded bg-blue-900/20 px-2 py-1 font-mono text-sm text-blue-300">
                    {rule.cta_url}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* RESEARCH WEBSITE Section */}
          {rule.research_website && (
            <div className="rounded-lg border border-purple-700/20 bg-gradient-to-br from-purple-900/10 to-purple-800/5 p-4">
              <p className="mb-1 text-xs font-medium text-purple-400/80">
                Research Website:
              </p>
              <p className="mb-2 break-all rounded bg-purple-900/20 px-2 py-1 font-mono text-sm text-purple-300">
                {rule.research_website}
              </p>
              <p className="text-xs text-purple-400/60">
                AI will research this website to understand your business and
                craft appropriate responses
              </p>
            </div>
          )}
        </div>
      </div>
    );
  };

  const validateEditForm = () => {
    if (!editingRule) {
      return false;
    }

    const errors: {
      question_pattern?: string;
      custom_message?: string;
    } = {};

    if (
      editingRule.response_mode !== "dont_respond" &&
      editingRule.response_type !== "other"
    ) {
      if (!editingRule.question_pattern?.trim()) {
        errors.question_pattern =
          "Please describe what the statement/question should be about";
      }
      if (!editingRule.custom_message?.trim()) {
        errors.custom_message = "Please provide a canned answer";
      }
    }

    setEditFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const toggleSection = (section: "negative" | "engagement" | "ai") => {
    setExpandedSections((prev) => ({
      ...prev,
      [section]: !prev[section],
    }));
  };

  return (
    <div className="min-h-screen bg-black pb-20">
      <div className="relative">
        <CampaignCreationHeader
          title="Response Handling Rules"
          subtext={
            "Set up intelligent response handling rules. Provide guidance for common topics and AI will craft personalized responses based on what prospects actually say."
          }
        />

        {isResponseHandlingEnabled && (
          <div className="absolute right-16 top-4">
            <Button
              onClick={onClickDisableResponseHandling}
              disabled={isViewOnly}
              variant="outline"
              size="sm"
              className="mt-3 border-zinc-700/50 bg-zinc-800/80 text-zinc-300 hover:border-zinc-600/70 hover:bg-zinc-800 hover:text-white">
              Disable Response Handling
            </Button>
          </div>
        )}
      </div>

      {!isResponseHandlingEnabled ? (
        <div className="mx-auto max-w-4xl px-6 pt-8">
          <ResponseHandlingDisabled
            onClickEnable={onClickEnableResponseHandling}
            isViewOnly={isViewOnly}
          />
        </div>
      ) : (
        <div className="mx-auto max-w-4xl px-6 pt-8">
          {/* Action Bar */}
          <div className="mb-8 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                onClick={handleCreateRule}
                disabled={isViewOnly || !!editingRule}
                className="border-0 bg-blue-600 text-white hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Rule
              </Button>
              <Button
                onClick={handleSaveRules}
                disabled={isViewOnly || isSaving}
                variant="outline"
                className="border-zinc-700 hover:bg-zinc-800">
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-xs text-zinc-500">
                Rules are processed in priority order (1 = highest priority)
              </div>
              <div className="flex items-center gap-4">
                {!isLinkedInCampaign && (
                  <div className="flex items-center gap-2">
                    <div className="h-2 w-2 rounded-full bg-red-400" />
                    <span className="text-sm text-zinc-400">
                      {
                        rules.filter((rule) => {
                          const responseConfig =
                            RESPONSE_TYPES[rule.response_type as ResponseType];
                          return (
                            responseConfig?.category === "negative" ||
                            responseConfig?.category === "system"
                          );
                        }).length
                      }{" "}
                      negative
                    </span>
                  </div>
                )}
                <div className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full bg-blue-400" />
                  <span className="text-sm text-zinc-400">
                    {
                      rules.filter((rule) => {
                        const responseConfig =
                          RESPONSE_TYPES[rule.response_type as ResponseType];
                        return (
                          responseConfig?.category === "positive" ||
                          responseConfig?.category === "neutral" ||
                          rule.response_type === "other"
                        );
                      }).length
                    }{" "}
                    engagement
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Rules List */}
          <div className="space-y-8">
            {/* Negative Responses Section */}
            {!isLinkedInCampaign && (
              <div className="rounded-lg border border-zinc-800 bg-zinc-900/30">
                <button
                  onClick={() => toggleSection("negative")}
                  className="flex w-full items-center justify-between p-6 transition-colors hover:bg-zinc-800/50">
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 rounded-full border border-red-500/30 bg-red-500/20"></div>
                    <h3 className="text-xl font-semibold text-zinc-200">
                      Negative Responses
                    </h3>
                    <span className="text-sm text-zinc-500">
                      System handled - stops campaign
                    </span>
                  </div>
                  {expandedSections.negative ? (
                    <ChevronDown className="h-5 w-5 text-zinc-400" />
                  ) : (
                    <ChevronRight className="h-5 w-5 text-zinc-400" />
                  )}
                </button>

                {expandedSections.negative && (
                  <div className="space-y-4 px-6 pb-6">
                    {rules
                      .filter((rule) => {
                        const responseConfig =
                          RESPONSE_TYPES[rule.response_type as ResponseType];
                        return (
                          responseConfig?.category === "negative" ||
                          responseConfig?.category === "system"
                        );
                      })
                      .sort((a, b) => a.priority - b.priority)
                      .map((rule, index) => {
                        const stableKey = `negative-rule-${index}-${rule.priority}`;
                        return renderRuleCard(rule, index, stableKey);
                      })}
                  </div>
                )}
              </div>
            )}

            {/* Engagement Responses Section */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30">
              <button
                onClick={() => toggleSection("engagement")}
                className="flex w-full items-center justify-between p-6 transition-colors hover:bg-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 rounded-full border border-blue-500/30 bg-blue-500/20"></div>
                  <h3 className="text-xl font-semibold text-zinc-200">
                    Engagement Responses
                  </h3>
                  <span className="text-sm text-zinc-500">
                    AI research & respond - continues conversation
                  </span>
                </div>
                {expandedSections.engagement ? (
                  <ChevronDown className="h-5 w-5 text-zinc-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-zinc-400" />
                )}
              </button>

              {expandedSections.engagement && (
                <div className="space-y-4 px-6 pb-6">
                  {rules
                    .filter((rule) => {
                      const responseConfig =
                        RESPONSE_TYPES[rule.response_type as ResponseType];
                      if (
                        isLinkedInCampaign &&
                        rule.response_type === "negative_nasty_unsubscribe"
                      ) {
                        return false;
                      }

                      return (
                        (responseConfig?.category === "positive" ||
                          responseConfig?.category === "neutral") &&
                        rule.response_type !== "other"
                      );
                    })
                    .sort((a, b) => a.priority - b.priority)
                    .map((rule, index) => {
                      const stableKey = `engagement-rule-${index}-${rule.priority}`;
                      return renderRuleCard(rule, index, stableKey);
                    })}
                </div>
              )}
            </div>

            {/* AI Responses Section */}
            <div className="rounded-lg border border-zinc-800 bg-zinc-900/30">
              <button
                onClick={() => toggleSection("ai")}
                className="flex w-full items-center justify-between p-6 transition-colors hover:bg-zinc-800/50">
                <div className="flex items-center gap-3">
                  <div className="h-4 w-4 rounded-full border border-cyan-500/30 bg-cyan-500/20"></div>
                  <h3 className="text-xl font-semibold text-zinc-200">
                    AI Responses
                  </h3>
                  <span className="text-sm text-zinc-500">
                    AI research & intelligent fallback responses
                  </span>
                </div>
                {expandedSections.ai ? (
                  <ChevronDown className="h-5 w-5 text-zinc-400" />
                ) : (
                  <ChevronRight className="h-5 w-5 text-zinc-400" />
                )}
              </button>

              {expandedSections.ai && (
                <div className="space-y-4 px-6 pb-6">
                  {rules
                    .filter((rule) => rule.response_type === "other")
                    .sort((a, b) => a.priority - b.priority)
                    .map((rule, index) => {
                      const stableKey = `ai-rule-${index}-${rule.priority}`;
                      return renderRuleCard(rule, index, stableKey);
                    })}
                </div>
              )}
            </div>
          </div>

          {/* Info Section */}
          <div className="mt-12 rounded-lg border border-zinc-800 bg-zinc-900/50 p-6">
            <div className="mb-4 flex items-start gap-3">
              <Bot className="mt-0.5 h-5 w-5 text-blue-400" />
              <div>
                <h3 className="mb-2 font-medium text-blue-400">
                  How Response Handling Works
                </h3>
                <div className="space-y-3 text-sm text-zinc-300">
                  {InfoSteps?.map((step, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="font-medium text-blue-400">
                        {index + 1}.
                      </span>
                      <p>
                        <strong>{step?.title}:</strong> {step?.description}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Special AI Rule Note */}
          <div className="mt-6 rounded-lg border border-cyan-500/30 bg-gradient-to-br from-cyan-900/20 via-blue-900/20 to-purple-900/20 p-6">
            <div className="flex items-start gap-3">
              <Bot className="mt-0.5 h-5 w-5 text-cyan-400" />
              <div>
                <h3 className="mb-2 text-base font-semibold text-cyan-400">
                  🤖 AI Research & Response System
                </h3>
                <p className="mb-3 text-sm leading-relaxed text-zinc-300">
                  When no specific rules match a prospect's response, the{" "}
                  <strong className="text-cyan-300">AI Research system</strong>{" "}
                  activates. It researches your website to understand your
                  business, then crafts intelligent, contextual responses.
                </p>
                <div className="rounded-lg border border-cyan-700/20 bg-cyan-900/10 p-3">
                  <p className="mb-1 text-xs font-medium text-cyan-300">
                    How it works:
                  </p>
                  <ul className="ml-3 space-y-1 text-xs text-cyan-200/80">
                    <li>• Analyzes the prospect's question or statement</li>
                    <li>• Researches your website for relevant information</li>
                    <li>
                      • Crafts a personalized response using what it learned
                    </li>
                    <li>
                      • Continues conversations naturally with follow-up
                      responses
                    </li>
                  </ul>
                </div>
                <p className="mt-2 text-xs text-cyan-400/70">
                  💡 <strong>Pro tip:</strong> Set AI Research rules to lower
                  priority (higher numbers) so they act as intelligent fallbacks
                  after your specific rules.
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={!!deleteConfirmRule}
        onOpenChange={() => setDeleteConfirmRule(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Response Rule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete the rule for "
              {deleteConfirmRule &&
                RESPONSE_TYPES[deleteConfirmRule.response_type as ResponseType]
                  .label}
              "? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDeleteRule}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Create Rule Dialog */}
      <Dialog
        open={showCreateDialog}
        onOpenChange={(open) => {
          setShowCreateDialog(open);
          if (!open) {
            setNewRuleData({});
            setFormErrors({});
          }
        }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader className="space-y-4 pb-2">
            <div className="flex items-center gap-3">
              <div className="rounded-lg border border-blue-500/20 bg-blue-500/10 p-2.5">
                <Plus className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <DialogTitle className="text-xl font-semibold">
                  Add Custom Response Rule
                </DialogTitle>
              </div>
            </div>
            <DialogDescription className="leading-relaxed text-zinc-300">
              Create a rule to handle specific types of responses. You can
              either set up pattern matching with custom responses, or configure
              it to take actions without responding.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-6 py-4">
            {/* Response Mode Section */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-zinc-200">
                Response Mode
              </Label>
              <div className="flex items-center space-x-2 rounded-lg border border-zinc-700/50 bg-zinc-900/50 p-3">
                <Switch
                  checked={newRuleData.response_mode === "dont_respond"}
                  onCheckedChange={(checked) =>
                    setNewRuleData((prev) => ({
                      ...prev,
                      response_mode: checked ? "dont_respond" : "pattern_match",
                    }))
                  }
                />
                <Label className="text-sm font-medium">Do not respond</Label>
                <span className="ml-2 text-xs text-zinc-400">
                  {newRuleData.response_mode === "dont_respond"
                    ? "No response will be sent"
                    : "AI will respond using pattern matching"}
                </span>
              </div>
            </div>

            <div>
              <Label>Additional Actions</Label>
              <div className="mt-2 grid grid-cols-2 gap-3">
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newRuleData.actions?.stop_campaign || false}
                    onCheckedChange={(checked) =>
                      setNewRuleData((prev) => ({
                        ...prev,
                        actions: { ...prev.actions, stop_campaign: checked },
                      }))
                    }
                  />
                  <Label className="text-sm">Stop Campaign</Label>
                </div>
                {!campaign.type.toLowerCase().includes("linkedin") && (
                  <>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={newRuleData.actions?.unsubscribe || false}
                        onCheckedChange={(checked) =>
                          setNewRuleData((prev) => ({
                            ...prev,
                            actions: { ...prev.actions, unsubscribe: checked },
                          }))
                        }
                      />
                      <Label className="text-sm">Unsubscribe</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Switch
                        checked={newRuleData.actions?.cc_owner || false}
                        onCheckedChange={(checked) =>
                          setNewRuleData((prev) => ({
                            ...prev,
                            actions: { ...prev.actions, cc_owner: checked },
                          }))
                        }
                      />
                      <Label className="text-sm">CC Owner</Label>
                    </div>{" "}
                  </>
                )}
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={newRuleData.actions?.update_crm || false}
                    onCheckedChange={(checked) =>
                      setNewRuleData((prev) => ({
                        ...prev,
                        actions: { ...prev.actions, update_crm: checked },
                      }))
                    }
                  />
                  <Label className="text-sm">Update Salesforce/HubSpot</Label>
                </div>
              </div>
            </div>

            {/* Priority Section */}
            <div>
              <Label className="mb-3 block text-sm font-medium text-zinc-200">
                Priority
              </Label>
              <Select
                value={
                  newRuleData.priority?.toString() ||
                  (rules.length + 1).toString()
                }
                onValueChange={(value) =>
                  setNewRuleData((prev) => ({
                    ...prev,
                    priority: parseInt(value),
                  }))
                }>
                <SelectTrigger className="py-3">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from(
                    { length: Math.max(rules.length + 1, 100) },
                    (_, i) => i + 1,
                  ).map((num) => (
                    <SelectItem key={num} value={num.toString()}>
                      Priority {num}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <p className="mt-1 text-xs text-zinc-400">
                Lower numbers have higher priority (1 = highest priority)
              </p>
            </div>

            {/* Pattern Matching Section - Only show if NOT "do not respond" */}
            {newRuleData.response_mode !== "dont_respond" && (
              <>
                <div>
                  <Label className="text-base font-semibold">
                    If it matches something similar (but not exact)
                  </Label>
                  <div className="mb-3 mt-2 rounded-lg border border-blue-700/20 bg-blue-900/10 p-3">
                    <p className="mb-2 text-sm text-blue-200">
                      AI uses intent matching to identify questions related to
                      this topic, even if the wording is different.
                    </p>
                    <p className="text-xs text-blue-300/80">
                      <strong>Examples:</strong> If you enter "pricing", AI will
                      match "What does this cost?", "How much do you charge?",
                      "What's your pricing structure?", "Is there a free
                      trial?", etc.
                    </p>
                  </div>
                  <Textarea
                    value={newRuleData.question_pattern || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewRuleData((prev) => ({
                        ...prev,
                        question_pattern: value,
                      }));
                      if (value.trim()) {
                        setFormErrors((prev) => ({
                          ...prev,
                          question_pattern: undefined,
                        }));
                      }
                    }}
                    onBlur={() => {
                      if (!newRuleData.question_pattern?.trim()) {
                        setFormErrors((prev) => ({
                          ...prev,
                          question_pattern:
                            "Please describe what the statement/question should be about",
                        }));
                      }
                    }}
                    placeholder="e.g., 'pricing', 'security features', 'implementation timeline'"
                    rows={2}
                    className={`w-full rounded-md border ${
                      formErrors.question_pattern
                        ? "border-red-500"
                        : "border-zinc-700"
                    } bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-400`}
                  />
                  {formErrors.question_pattern && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.question_pattern}
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-base font-semibold">
                    Custom Answer (Guidance)
                  </Label>
                  <div className="mb-3 mt-2 rounded-lg border border-purple-700/20 bg-purple-900/10 p-3">
                    <p className="mb-2 text-sm text-purple-200">
                      AI uses this as inspiration and guidance, not exact text.
                      It will adapt the response based on what the prospect
                      actually said and their specific context.
                    </p>
                    <p className="text-xs text-purple-300/80">
                      <strong>Example:</strong> Your guidance: "Our pricing
                      starts at $99/month with enterprise discounts available."
                      → AI might respond: "Thanks for asking about pricing,
                      Sarah! For a company like TechCorp, we typically start at
                      $99/month and offer enterprise discounts for larger teams.
                      Would you like me to share a detailed breakdown?"
                    </p>
                  </div>
                  <Textarea
                    value={newRuleData.custom_message || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setNewRuleData((prev) => ({
                        ...prev,
                        custom_message: value,
                      }));
                      if (value.trim()) {
                        setFormErrors((prev) => ({
                          ...prev,
                          custom_message: undefined,
                        }));
                      }
                    }}
                    onBlur={() => {
                      if (!newRuleData.custom_message?.trim()) {
                        setFormErrors((prev) => ({
                          ...prev,
                          custom_message:
                            "Please provide guidance for the response",
                        }));
                      }
                    }}
                    placeholder="Enter guidance that AI will use to craft a personalized response..."
                    rows={4}
                    className={`w-full rounded-md border ${
                      formErrors.custom_message
                        ? "border-red-500"
                        : "border-zinc-700"
                    } bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-400`}
                  />
                  {formErrors.custom_message && (
                    <p className="mt-1 text-xs text-red-500">
                      {formErrors.custom_message}
                    </p>
                  )}
                </div>
              </>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowCreateDialog(false);
                setFormErrors({});
              }}>
              Cancel
            </Button>
            <Button
              onClick={handleCreateRuleFromDialog}
              disabled={
                newRuleData.response_mode !== "dont_respond" &&
                (!newRuleData.question_pattern?.trim() ||
                  !newRuleData.custom_message?.trim())
              }>
              Create Rule
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Rule Dialog */}
      <Dialog
        open={showEditDialog}
        onOpenChange={(open) => {
          setShowEditDialog(open);
          if (!open) {
            setEditingRule(null);
            setEditFormErrors({});
          }
        }}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader className="space-y-4 pb-2">
            {editingRule && (
              <>
                <div className="flex w-full items-center justify-between gap-3">
                  <div
                    className={`rounded-lg border p-2.5 transition-colors ${
                      editingRule.response_type === "other"
                        ? "border-blue-400/40 bg-gradient-to-br from-blue-500/20 to-purple-500/20"
                        : "border-zinc-700/30 bg-zinc-800/50"
                    }`}>
                    {editingRule.response_type === "other" ? (
                      <Bot className="h-5 w-5 text-blue-400" />
                    ) : (
                      RESPONSE_TYPES[editingRule.response_type]?.icon
                    )}
                  </div>
                  <div>
                    <DialogTitle className="text-xl font-semibold">
                      {editingRule.response_type === "other"
                        ? "AI Research & Response Rule"
                        : `Edit ${RESPONSE_TYPES[editingRule.response_type]?.label} Rule`}
                    </DialogTitle>
                    {editingRule.response_type === "other" && (
                      <div className="mt-1 flex items-center gap-2">
                        <span className="inline-flex items-center rounded-md border border-cyan-500/30 bg-gradient-to-r from-purple-500/20 to-cyan-500/20 px-2 py-0.5 text-xs font-medium text-cyan-300">
                          ✨ AI Powered
                        </span>
                        <span className="text-xs text-zinc-400">
                          Priority {editingRule.priority}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="ml-auto mr-6 flex items-center gap-2">
                    <Label className="text-sm">Enabled</Label>
                    <Switch
                      checked={editingRule.is_enabled}
                      onCheckedChange={(checked) => {
                        setEditingRule({ ...editingRule, is_enabled: checked });
                      }}
                    />
                  </div>
                </div>

                <DialogDescription className="leading-relaxed text-zinc-300">
                  {editingRule.response_type === "other"
                    ? "The AI will research your website and craft intelligent, professional responses for all LinkedIn interactions."
                    : RESPONSE_TYPES[editingRule.response_type]?.description}
                </DialogDescription>
              </>
            )}
          </DialogHeader>

          {editingRule && (
            <div className="space-y-6 py-4">
              {/* Response Mode Section */}
              <div>
                <Label className="mb-3 block text-sm font-medium text-zinc-200">
                  Response Mode
                </Label>
                <div className="flex items-center space-x-2 rounded-lg border border-zinc-700/50 bg-zinc-900/50 p-3">
                  <Switch
                    checked={editingRule.response_mode === "dont_respond"}
                    onCheckedChange={(checked) => {
                      const updatedRule = {
                        ...editingRule,
                        response_mode: checked
                          ? ("dont_respond" as const)
                          : ("pattern_match" as const),
                      };
                      setEditingRule(updatedRule);
                    }}
                  />
                  <Label className="text-sm font-medium">Do not respond</Label>
                  <span className="ml-2 text-xs text-zinc-400">
                    {editingRule.response_mode === "dont_respond"
                      ? "No response will be sent"
                      : "AI will respond using pattern matching"}
                  </span>
                </div>
              </div>

              {editingRule.response_type !== "other" && (
                <div>
                  <Label className="mb-3 block text-sm font-medium text-zinc-200">
                    Priority
                  </Label>
                  <Select
                    value={editingRule.priority.toString()}
                    onValueChange={(value) => {
                      const updatedRule = {
                        ...editingRule,
                        priority: parseInt(value),
                      };
                      setEditingRule(updatedRule);
                    }}>
                    <SelectTrigger className="py-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from(
                        { length: Math.max(rules.length + 1, 100) },
                        (_, i) => i + 1,
                      ).map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          Priority {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              <div>
                <Label>Additional Actions</Label>
                <div className="mt-2 grid grid-cols-2 gap-3">
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={editingRule.actions.stop_campaign || false}
                      onCheckedChange={(checked) => {
                        const updatedRule = {
                          ...editingRule,
                          actions: {
                            ...editingRule.actions,
                            stop_campaign: checked,
                          },
                        };
                        setEditingRule(updatedRule);
                      }}
                    />
                    <Label className="text-sm">Stop Campaign</Label>
                  </div>
                  {!campaign.type.toLowerCase().includes("linkedin") && (
                    <>
                      {" "}
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={editingRule.actions.unsubscribe || false}
                          onCheckedChange={(checked) => {
                            const updatedRule = {
                              ...editingRule,
                              actions: {
                                ...editingRule.actions,
                                unsubscribe: checked,
                              },
                            };
                            setEditingRule(updatedRule);
                          }}
                        />
                        <Label className="text-sm">Unsubscribe</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Switch
                          checked={editingRule.actions.cc_owner || false}
                          onCheckedChange={(checked) => {
                            const updatedRule = {
                              ...editingRule,
                              actions: {
                                ...editingRule.actions,
                                cc_owner: checked,
                              },
                            };
                            setEditingRule(updatedRule);
                          }}
                        />
                        <Label className="text-sm">CC Owner</Label>
                      </div>
                    </>
                  )}
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={editingRule.actions.update_crm || false}
                      onCheckedChange={(checked) => {
                        const updatedRule = {
                          ...editingRule,
                          actions: {
                            ...editingRule.actions,
                            update_crm: checked,
                          },
                        };
                        setEditingRule(updatedRule);
                      }}
                    />
                    <Label className="text-sm">Update Salesforce/HubSpot</Label>
                  </div>
                </div>
              </div>

              {editingRule.response_type === "other" && (
                <div>
                  <Label className="text-base font-semibold">
                    Research Website URL
                  </Label>
                  <div className="mb-3 mt-2 rounded-lg border border-cyan-700/20 bg-gradient-to-r from-cyan-900/10 to-blue-900/10 p-3">
                    <p className="mb-2 text-sm text-cyan-200">
                      AI will research this website to understand your business,
                      products, and services, then craft intelligent responses
                      based on what it learns.
                    </p>
                    <p className="text-xs text-cyan-300/80">
                      <strong>Example:</strong> When a prospect asks "How does
                      your integration work?", AI researches your website for
                      technical details and responds with specific information
                      about your API, supported platforms, and implementation
                      process.
                    </p>
                  </div>
                  <input
                    type="url"
                    className="w-full rounded-md border border-zinc-700 bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-400"
                    value={editingRule.research_website || ""}
                    onChange={(e) => {
                      const updatedRule: ResponseHandlingRule = {
                        ...editingRule,
                        research_website: e.target.value,
                      };
                      setEditingRule(updatedRule);
                    }}
                    placeholder="https://your-website.com"
                  />
                </div>
              )}

              {/* Priority Section for AI Research Rule */}
              {editingRule.response_type === "other" && (
                <div>
                  <Label className="mb-3 block text-base font-semibold text-zinc-200">
                    Priority (Rule Order)
                  </Label>
                  <div className="mb-3 mt-2 rounded-lg border border-orange-700/20 bg-orange-900/10 p-3">
                    <p className="mb-2 text-sm text-orange-200">
                      AI Research rules should typically have lower priority
                      (higher numbers) since they act as a fallback when no
                      specific rules match.
                    </p>
                    <p className="text-xs text-orange-300/80">
                      <strong>Best Practice:</strong> Set specific FAQ rules to
                      priorities 1-10, then set AI Research to priority 99 so it
                      handles any questions not covered by your specific rules.
                    </p>
                  </div>
                  <Select
                    value={editingRule.priority.toString()}
                    onValueChange={(value) => {
                      const updatedRule = {
                        ...editingRule,
                        priority: parseInt(value),
                      };
                      setEditingRule(updatedRule);
                    }}>
                    <SelectTrigger className="py-3">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Array.from(
                        { length: Math.max(rules.length + 1, 100) },
                        (_, i) => i + 1,
                      ).map((num) => (
                        <SelectItem key={num} value={num.toString()}>
                          Priority {num}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}

              {/* Pattern Matching Section - Only show if NOT "do not respond" */}
              {editingRule.response_mode !== "dont_respond" &&
                editingRule.response_type !== "other" && (
                  <>
                    <div>
                      <Label className="text-base font-semibold">
                        If it matches something similar (but not exact)
                      </Label>
                      <div className="mb-3 mt-2 rounded-lg border border-blue-700/20 bg-blue-900/10 p-3">
                        <p className="mb-2 text-sm text-blue-200">
                          AI uses intent matching to identify questions related
                          to this topic, even if the wording is different.
                        </p>
                        <p className="text-xs text-blue-300/80">
                          <strong>Examples:</strong> If you enter "pricing", AI
                          will match "What does this cost?", "How much do you
                          charge?", "What's your pricing structure?", "Is there
                          a free trial?", etc.
                        </p>
                      </div>
                      <Textarea
                        value={editingRule.question_pattern || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setEditingRule({
                            ...editingRule,
                            question_pattern: value,
                          });
                          if (value.trim()) {
                            setEditFormErrors((prev) => ({
                              ...prev,
                              question_pattern: undefined,
                            }));
                          }
                        }}
                        onBlur={() => {
                          if (!editingRule.question_pattern?.trim()) {
                            setEditFormErrors((prev) => ({
                              ...prev,
                              question_pattern:
                                "Please describe what the statement/question should be about",
                            }));
                          }
                        }}
                        placeholder="e.g., 'pricing', 'security features', 'implementation timeline'"
                        rows={2}
                        className={`w-full rounded-md border ${
                          editFormErrors.question_pattern
                            ? "border-red-500"
                            : "border-zinc-700"
                        } bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-400`}
                      />
                      {editFormErrors.question_pattern && (
                        <p className="mt-1 text-xs text-red-500">
                          {editFormErrors.question_pattern}
                        </p>
                      )}
                    </div>

                    <div>
                      <Label className="text-base font-semibold">
                        Custom Answer (Guidance)
                      </Label>
                      <div className="mb-3 mt-2 rounded-lg border border-purple-700/20 bg-purple-900/10 p-3">
                        <p className="mb-2 text-sm text-purple-200">
                          AI uses this as inspiration and guidance, not exact
                          text. It will adapt the response based on what the
                          prospect actually said and their specific context.
                        </p>
                        <p className="text-xs text-purple-300/80">
                          <strong>Example:</strong> Your guidance: "Our pricing
                          starts at $99/month with enterprise discounts
                          available." → AI might respond: "Thanks for asking
                          about pricing, Sarah! For a company like TechCorp, we
                          typically start at $99/month and offer enterprise
                          discounts for larger teams. Would you like me to share
                          a detailed breakdown?"
                        </p>
                      </div>
                      <Textarea
                        value={editingRule.custom_message || ""}
                        onChange={(e) => {
                          const value = e.target.value;
                          setEditingRule({
                            ...editingRule,
                            custom_message: value,
                          });
                          if (value.trim()) {
                            setEditFormErrors((prev) => ({
                              ...prev,
                              custom_message: undefined,
                            }));
                          }
                        }}
                        onBlur={() => {
                          if (!editingRule.custom_message?.trim()) {
                            setEditFormErrors((prev) => ({
                              ...prev,
                              custom_message:
                                "Please provide guidance for the response",
                            }));
                          }
                        }}
                        placeholder="Enter guidance that AI will use to craft a personalized response..."
                        rows={3}
                        className={`w-full rounded-md border ${
                          editFormErrors.custom_message
                            ? "border-red-500"
                            : "border-zinc-700"
                        } bg-zinc-900 px-3 py-2 text-zinc-100 placeholder-zinc-400`}
                      />
                      {editFormErrors.custom_message && (
                        <p className="mt-1 text-xs text-red-500">
                          {editFormErrors.custom_message}
                        </p>
                      )}
                    </div>
                  </>
                )}
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setShowEditDialog(false);
                setEditFormErrors({});
              }}>
              Cancel
            </Button>
            <Button
              onClick={handleSaveEdit}
              disabled={
                isSaving ||
                (editingRule?.response_mode !== "dont_respond" &&
                  editingRule?.response_type !== "other" &&
                  (!editingRule?.question_pattern?.trim() ||
                    !editingRule?.custom_message?.trim()))
              }>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

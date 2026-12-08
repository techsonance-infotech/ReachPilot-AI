"use client";

import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Input } from "@/client/components/ui/input";
import { Switch } from "@/client/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/client/components/ui/table";
import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { cn } from "@/client/utils/cn";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Check, Search, Shield, Plus, RefreshCw } from "lucide-react";
import { useState } from "react";
import toast from "react-hot-toast";
import { Spinner } from "../../ui/spinner";
import { CreateCustomPlanDialog } from "./CreateCustomPlanDialog";
import { PlanSwitchDialog } from "./PlanSwitchDialog";

interface SubscriptionCredits {
  [key: string]: number | boolean;
}

interface SubscriptionCreditsResponse {
  credits: SubscriptionCredits | null;
  subscriptionId: string;
  planName?: string | null;
  planId?: string | null;
  message?: string;
}

interface BulkUpdateCreditsRequest {
  subscriptionId: string;
  updates: Array<{
    creditType: string;
    value: number | boolean;
  }>;
}

export function SubscriptionCreditsPage() {
  const { isSuperAdmin, isLoading: isCheckingAdmin } = useSuperAdmin();
  const [searchId, setSearchId] = useState("");
  const [editValues, setEditValues] = useState<Record<string, string>>({});
  const [showCreatePlanDialog, setShowCreatePlanDialog] = useState(false);
  const [showPlanSwitchDialog, setShowPlanSwitchDialog] = useState(false);

  const [hasSearched, setHasSearched] = useState(false);

  // Fetch subscription credits
  const {
    data: creditsData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["subscription-credits", searchId, hasSearched],
    queryFn: async (): Promise<SubscriptionCreditsResponse> => {
      if (!searchId.trim()) {
        return {
          credits: null,
          subscriptionId: "",
          message: "Please enter an ID to search",
        };
      }

      const response = await fetch(
        `/api/super-admin/subscription-credits?id=${encodeURIComponent(searchId)}`,
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(
          error.message || "Failed to fetch subscription credits",
        );
      }
      return response.json();
    },
    enabled: isSuperAdmin && hasSearched && searchId.trim().length > 0,
    retry: false,
  });

  // Bulk update credits mutation
  const bulkUpdateCredits = useMutation({
    mutationFn: async (data: BulkUpdateCreditsRequest) => {
      // Make individual API calls for each update
      const promises = data.updates.map((update) =>
        fetch("/api/super-admin/subscription-credits/update", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            subscriptionId: data.subscriptionId,
            creditType: update.creditType,
            value: update.value,
          }),
        }),
      );

      const responses = await Promise.all(promises);

      // Check if any failed
      for (const response of responses) {
        if (!response.ok) {
          const error = await response.json();
          throw new Error(
            error.message || "Failed to update subscription credits",
          );
        }
      }

      return { success: true };
    },
    onSuccess: async () => {
      await refetch();

      toast.success("All subscription credits updated successfully");
      // Reset edit values to match the new data
      if (creditsData?.credits) {
        initializeEditValues(creditsData.credits);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleSearch = () => {
    if (!searchId.trim()) {
      toast.error("Please enter a workspace ID or subscription ID");
      return;
    }
    setHasSearched(true);
  };

  // Initialize edit values when credits data is loaded
  const initializeEditValues = (credits: SubscriptionCredits) => {
    const initialValues: Record<string, string> = {};
    Object.entries(credits).forEach(([key, value]) => {
      initialValues[key] = String(value);
    });
    setEditValues(initialValues);
  };

  // Initialize edit values when credits data changes
  if (creditsData?.credits && Object.keys(editValues).length === 0) {
    initializeEditValues(creditsData.credits);
  }

  const handleValueChange = (field: string, value: string) => {
    setEditValues((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  // Reset search state when search ID changes
  const handleSearchIdChange = (value: string) => {
    setSearchId(value);
    setHasSearched(false);
    setEditValues({});
  };

  const handleBulkUpdate = async () => {
    if (!creditsData?.subscriptionId || !creditsData?.credits) {
      return;
    }

    // Calculate differences and prepare updates
    const updates: Array<{ creditType: string; value: number | boolean }> = [];

    Object.entries(creditsData.credits).forEach(([key, originalValue]) => {
      const editValue = editValues[key];
      if (!editValue) {
        return;
      }

      const booleanFields = [
        "chat_support",
        "export_capabilities",
        "advanced_analytics",
        "hubspot_integration",
        "salesforce_integration",
      ];

      let valueToSend: number | boolean;

      if (booleanFields.includes(key)) {
        // For boolean fields, send the new boolean value directly
        valueToSend = editValue === "true";

        // Only include if there's a change
        if (valueToSend !== originalValue) {
          updates.push({
            creditType: key,
            value: valueToSend,
          });
        }
      } else {
        const newValue = parseFloat(editValue);
        if (isNaN(newValue)) {
          toast.error(`Invalid number for ${formatCreditName(key)}`);
          return;
        }

        // Validate that we're not decreasing credits
        if (newValue < (originalValue as number)) {
          toast.error(
            `Cannot decrease ${formatCreditName(key)} below current value (${originalValue})`,
          );
          return;
        }

        // For numeric fields, send the DIFFERENCE (new value - original value)
        const difference = newValue - (originalValue as number);

        // Only include if there's a positive difference
        if (difference > 0) {
          updates.push({
            creditType: key,
            value: difference,
          });
        }
      }
    });

    if (updates.length === 0) {
      return;
    }

    await bulkUpdateCredits.mutateAsync({
      subscriptionId: creditsData.subscriptionId,
      updates,
    });

    setEditValues({});
  };

  // Check if there are any pending changes
  const hasChanges = creditsData?.credits
    ? Object.entries(creditsData.credits).some(([key, value]) => {
        const editValue = editValues[key];
        return editValue && editValue !== String(value);
      })
    : false;

  const formatCreditName = (key: string): string => {
    return key
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const isBooleanField = (key: string): boolean => {
    const booleanFields = [
      "chat_support",
      "export_capabilities",
      "advanced_analytics",
      "hubspot_integration",
      "salesforce_integration",
    ];
    return booleanFields.includes(key);
  };

  const getCreditDescription = (key: string): string => {
    const descriptions: Record<string, string> = {
      // Core Credits
      email_credits:
        "Used for sending outbound emails in campaigns. Each email sent consumes 1 credit. This is the primary credit for email outreach campaigns.",
      campaign_credits:
        "Used for creating new campaigns. Each campaign creation consumes 1 credit. Deleting a campaign releases the credit back to your plan.",
      workspace_credits:
        "Used for creating additional workspaces. Each workspace creation consumes 1 credit. Enables team collaboration and organization separation. Deleting a workspace releases the credit back to your plan.",
      seat_credits:
        "Used for adding team members to your workspace. Each team member who joins the workspace consumes 1 credit. Inviting members is free, but credits are used when they accept and become workspace members.",

      // Lead Management Credits
      lead_search_credits:
        "Used for searching and finding leads through Apollo's lead database. Each Apollo search API call consumes 1 credit regardless of results returned (up to 100 leads per search). Used when generating buyer personas for campaigns and searching for prospects through the Apollo integration. Can fall back to bundle credits when exhausted.",
      lead_enrichment_credits:
        "Used for enriching contact information through multiple providers (IcyPeas, Findymail, Apollo). Each successfully enriched contact consumes 1 credit regardless of which provider found the data. Enrichment adds email addresses, phone numbers, company details, and other contact data. Can fall back to bundle credits when exhausted.",
      customer_fit_credits:
        "Used for AI-powered lead fit analysis in campaign creation. Each individual lead analyzed consumes 1 credit. Analyzes leads against intent signals to provide fit scores (0-100) and explanations. Optional feature in campaign wizard. Can fall back to bundle credits when exhausted.",
      visitor_reveal_credits:
        "Used for revealing anonymous website visitors and identifying potential leads from your website traffic.",

      // Video & Content Credits
      video_credits:
        "Used for generating personalized video content for email campaigns. Each successfully created video consumes 1 credit.",

      // Email Infrastructure Credits
      // DEFINE CREDIT COST
      email_warmup_credits:
        "Used for Leadwarm email warmup service integration. Each mailbox enrolled in email warmup consumes 1 credit. Leadwarm gradually increases sending volume and improves deliverability by building sender reputation and avoiding spam folders.",
      one_time_setup_credits:
        "Used for one-time setup services like mailbox configuration, domain setup, and integration installations.",
      dedicated_ip_credits:
        "Used for dedicated IP addresses to improve email deliverability and sender reputation control.",

      // AI & Research Credits
      ai_research_credits:
        "Used for AI-powered research and content generation, including personalized message creation and prospect research. Costs 1 credit per 3 LLM calls.",

      // LinkedIn Credits
      linkedin_credits: "--",
      linkedin_campaigns:
        "Used for creating LinkedIn outreach campaigns. Each LinkedIn campaign creation consumes 1 credit. Deleting a campaign releases the credit back to your plan.",
      linkedin_seats:
        "Used for LinkedIn account seat management. Each LinkedIn account connected to your workspace consumes 1 credit. This is the primary credit for managing LinkedIn account access and is checked before allowing new LinkedIn account connections.",
      linkedin_connects_per_day:
        "Daily limit for LinkedIn connection requests. Controls how many connection requests can be sent every day.",
      linkedin_messages_per_day:
        "Daily limit for LinkedIn messages. Controls how many messages can be sent to connections every day.",
      linkedin_interacts_per_day:
        "Daily limit for LinkedIn interactions like profile views, post likes, and other engagement activities.",
      linkedin_follows_per_day:
        "Daily limit for LinkedIn follows. Controls how many profiles can be followed every day.",
      linkedin_leadsearch_per_day:
        "Daily limit for LinkedIn lead searches. Controls lead discovery through LinkedIn every day.",
      linkedin_lead_credits: "--",

      // Bundle & Miscellaneous Credits
      bundle_credits:
        "Flexible credits that can be used across multiple features like lead search, enrichment, videos, and AI research when one of these credits is exhausted.",
      uploaded_contacts_per_month:
        "Monthly limit for uploading contact lists. Resets monthly and controls how many contacts can be imported from CSV files.",
      reachpilot_leads_per_month:
        "Monthly limit for leads generated through ReachPilot-AI's native lead generation tools.",
      reachpilot_emails_per_month:
        "Monthly limit for emails sent through ReachPilot-AI's managed email infrastructure.",
      ab_tests:
        "Used for creating A/B tests in campaigns. Each A/B test setup consumes 1 credit. Allows testing different response variations. Deleting a test releases the credit back to your plan.",

      // Feature Access (Boolean)
      chat_support:
        "Enables access to priority chat support with faster response times and dedicated support channels.",
      export_capabilities:
        "Enables data export functionality including CSV exports of leads and campaign results.",
      advanced_analytics:
        "Enables access to advanced analytics dashboards and detailed campaign performance metrics.",
      hubspot_integration:
        "Enables integration with HubSpot CRM for seamless lead management and campaign synchronization.",
      salesforce_integration:
        "Enables integration with Salesforce CRM for enterprise-level lead management and workflow automation.",
    };

    return descriptions[key] || "Credit usage details not available.";
  };

  // Show loading state while checking admin status
  if (isCheckingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Spinner className="mx-auto mb-3" size="lg" />
          <p className="text-muted-foreground">Checking permissions...</p>
        </div>
      </div>
    );
  }

  // Show access denied if not super admin
  if (!isSuperAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="pt-6">
            <div className="text-center">
              <Shield className="text-destructive mx-auto mb-4 h-12 w-12" />
              <h2 className="text-foreground mb-2 text-xl font-semibold">
                Access Denied
              </h2>
              <p className="text-muted-foreground">
                You must be a super admin to access this page.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <>
      <TitleHeader
        title="Subscription Credits Management"
        subtext="Manage subscription credits for workspaces and subscriptions. Only super admins can access this feature."
      />

      <div className="mx-auto max-w-6xl px-12 pb-6">
        <div className="my-6 flex w-full gap-4">
          <Input
            placeholder="Enter workspace ID or subscription ID"
            value={searchId}
            onChange={(e) => handleSearchIdChange(e.target.value)}
            className="h-9 flex-1"
            containerProps={{ className: "w-full max-w-xs" }}
            onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          />
          <Button onClick={handleSearch} disabled={isLoading}>
            <Search className="mr-2 h-4 w-4" />
            {isLoading ? "Searching..." : "Search"}
          </Button>
        </div>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="text-foreground">
                Subscription Credits
              </CardTitle>
              {creditsData?.subscriptionId && (
                <Button
                  size="sm"
                  onClick={() => setShowPlanSwitchDialog(true)}
                  className="flex items-center gap-2">
                  <RefreshCw className="h-4 w-4" />
                  Switch Plan
                </Button>
              )}
            </div>
          </CardHeader>
          <CardContent className="px-0">
            {!hasSearched ? (
              <div className="px-6 py-8 text-center">
                <p className="text-muted-foreground">
                  Enter a workspace ID or subscription ID above and click Search
                  to view credits.
                </p>
              </div>
            ) : isLoading ? (
              <div className="px-6 py-8 text-center">
                <Spinner className="mx-auto mb-3" size="lg" />
                <p className="text-muted-foreground">
                  Loading subscription credits...
                </p>
              </div>
            ) : !creditsData?.credits ? (
              <div className="px-6 py-8 text-center">
                <p className="text-muted-foreground">
                  {creditsData?.message ||
                    "No subscription credits found for the provided ID."}
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center gap-2 px-6">
                  {creditsData.planName && (
                    <Badge
                      variant="outline"
                      className="border-blue-500/15 bg-blue-500/10 text-blue-400">
                      Plan Name: {creditsData.planName}
                    </Badge>
                  )}
                  <Badge variant="outline">
                    Subscription ID: {creditsData.subscriptionId}
                  </Badge>
                </div>

                <div className="max-h-[500px] overflow-y-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="pl-6">Credit Type</TableHead>
                        <TableHead>Initial Value</TableHead>
                        <TableHead className="pr-6">New Value</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(creditsData.credits).map(
                        ([key, value]) => {
                          const editValue = editValues[key] ?? 0;

                          const hasChanged = editValue !== String(value);

                          return (
                            <TableRow
                              key={key}
                              className={cn(
                                "hover:bg-foreground/5 transition",
                                {
                                  "bg-amber-500/10 hover:bg-amber-500/10":
                                    hasChanged,
                                },
                              )}>
                              <TableCell className="pl-6 font-medium">
                                <div className="space-y-2">
                                  <div className="font-medium">
                                    {formatCreditName(key)}
                                  </div>
                                  {!isBooleanField(key) && (
                                    <div>
                                      <span className="text-xs font-medium text-amber-600">
                                        Min: {creditsData.credits?.[key] || 0}
                                      </span>
                                    </div>
                                  )}
                                  {isBooleanField(key) && (
                                    <div>
                                      <span className="text-xs font-medium text-amber-600">
                                        Boolean feature changes only apply when
                                        creating a custom plan, not when
                                        updating subscription credits. This is
                                        because system always looks into plan to
                                        check whether the feature is enabled or
                                        disabled.
                                      </span>
                                    </div>
                                  )}
                                  <div className="text-muted-foreground max-w-md text-xs leading-relaxed">
                                    {getCreditDescription(key)}
                                  </div>
                                </div>
                              </TableCell>
                              <TableCell>
                                <span className="text-muted-foreground">
                                  {typeof value === "boolean" ? (
                                    <Badge
                                      className={cn(
                                        "bg-blue-500/10 text-blue-500 hover:bg-blue-500/10",
                                        {
                                          "bg-white/5 text-white/50 hover:bg-white/5":
                                            !value,
                                        },
                                      )}>
                                      {value ? "Enabled" : "Disabled"}
                                    </Badge>
                                  ) : (
                                    value.toLocaleString()
                                  )}
                                </span>
                              </TableCell>
                              <TableCell>
                                <div className="flex items-center gap-2 pr-6">
                                  {isBooleanField(key) ? (
                                    <Switch
                                      className="data-[state=unchecked]:bg-white/10"
                                      checked={editValue === "true"}
                                      onCheckedChange={(checked) =>
                                        handleValueChange(key, String(checked))
                                      }
                                    />
                                  ) : (
                                    <Input
                                      type="number"
                                      value={editValue}
                                      onChange={(e) =>
                                        handleValueChange(key, e.target.value)
                                      }
                                      className="w-32"
                                      min={creditsData.credits?.[key] as number}
                                      placeholder={`Min: ${creditsData.credits?.[key] || 0}`}
                                    />
                                  )}
                                </div>
                              </TableCell>
                            </TableRow>
                          );
                        },
                      )}
                    </TableBody>
                  </Table>
                </div>

                <div className="mt-6 flex justify-between px-6">
                  <div className="flex flex-col items-start">
                    <Button
                      variant="outline"
                      className="px-0"
                      onClick={() => {
                        if (creditsData?.credits) {
                          initializeEditValues(creditsData.credits);
                        }
                      }}
                      disabled={bulkUpdateCredits.isPending || !hasChanges}>
                      Reset All Changes
                    </Button>
                  </div>

                  <div className="flex gap-4">
                    <div className="flex w-min flex-col items-center">
                      <Button
                        onClick={() => setShowCreatePlanDialog(true)}
                        disabled={bulkUpdateCredits.isPending}
                        className="min-w-[180px]">
                        <Plus className="mr-2 h-4 w-4" />
                        Save Current Credits as New Plan
                      </Button>
                      <p className="text-muted-foreground mt-2 text-xs">
                        Create a new custom plan with the current credit
                        configuration and assign it to this subscription. This
                        will maintain the same credit allocation across all
                        future billing cycles.
                      </p>
                    </div>
                    <div className="flex w-min flex-col items-center">
                      <Button
                        onClick={handleBulkUpdate}
                        disabled={bulkUpdateCredits.isPending || !hasChanges}
                        className="min-w-[140px]">
                        {bulkUpdateCredits.isPending ? (
                          <>
                            <div className="mr-2 h-4 w-4 animate-spin rounded-full border-b-2 border-white"></div>
                            Updating...
                          </>
                        ) : (
                          <>
                            <Check className="mr-2 h-4 w-4" />
                            Save Credit Changes for This Subscription
                          </>
                        )}
                      </Button>
                      <p className="text-muted-foreground mt-2 text-pretty text-xs">
                        Apply all credit modifications to this specific
                        subscription. Changes will only affect the current
                        billing cycle and reset on renewal.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <CreateCustomPlanDialog
        isOpen={showCreatePlanDialog}
        onClose={() => setShowCreatePlanDialog(false)}
        subscriptionId={creditsData?.subscriptionId || ""}
        modifiedCredits={
          creditsData?.credits
            ? {
                ...creditsData.credits,
                ...Object.fromEntries(
                  Object.entries(editValues).map(([key, value]) => {
                    const booleanFields = [
                      "chat_support",
                      "export_capabilities",
                      "advanced_analytics",
                      "hubspot_integration",
                      "salesforce_integration",
                    ];

                    if (booleanFields.includes(key)) {
                      return [key, value === "true"];
                    } else {
                      const numValue = parseFloat(value);
                      return [key, isNaN(numValue) ? 0 : numValue];
                    }
                  }),
                ),
              }
            : undefined
        }
        onSuccess={async () => {
          await refetch();
          setEditValues({});
        }}
      />

      <PlanSwitchDialog
        isOpen={showPlanSwitchDialog}
        onClose={() => setShowPlanSwitchDialog(false)}
        subscriptionId={creditsData?.subscriptionId || ""}
        currentPlanName={creditsData?.planName || undefined}
        currentPlanId={creditsData?.planId || undefined}
        onPlanSwitched={async () => {
          await refetch();
          setEditValues({}); // Clear edit values to prevent highlighting new plan credits
        }}
      />
    </>
  );
}

"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { CrmHeader } from "@/client/components/common/CrmHeader";
import {
  ArrowLeft,
  ExternalLink,
  Mail,
  Phone,
  Building2,
  User,
  Calendar,
  Activity,
  ChevronLeft,
  ChevronRight,
  Loader,
  Edit3,
  Save,
  X,
  MessageSquarePlus,
  AlertTriangle,
  DollarSign,
  Target,
  Users,
} from "lucide-react";
import { format } from "date-fns";
import apiClient from "@/client/services/api";
import { Spinner } from "@/client/components/ui/spinner";

interface Opportunity {
  id: string;
  name: string;
  amount?: number;
  currency: string;
  stage: string;
  probability: number;
  expected_close_date?: string;
  actual_close_date?: string;
  lead_source?: string;
  opportunity_type?: string;
  description?: string;
  next_step?: string;
  account_name: string;
  account_domain?: string;
  account_industry?: string;
  crm_account_id?: string;
  contact_count?: number;
  tags: string[];
  created_at: string;
  updated_at: string;
}

interface OpportunityLead {
  id: string;
  role: string | null;
  is_primary_contact: boolean;
  lead: {
    id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    full_name: string | null;
    job_title: string | null;
    lead_status: string | null;
  };
}

interface Activity {
  id: string;
  activity_type?: string;
  subject?: string;
  description?: string;
  activity_date?: string;
  created_at: string;
  updated_at?: string;
  source_type: "opportunity" | "lead" | "note";
  source_lead?: {
    id: string;
    email: string;
    full_name: string;
    job_title?: string;
  };
  crm_lead_id?: string;
  crm_opportunity_id?: string;
  workspace_id?: string;
  outcome?: string;
  // Note-specific fields
  content?: string;
  lead_id?: string;
  crm_user_id?: string;
  crm_users?: {
    display_name: string;
  };
}

interface AssociatedLead {
  id: string;
  email: string;
  full_name: string;
  first_name?: string;
  last_name?: string;
  job_title?: string;
}

interface Account {
  id: string;
  domain: string;
  name: string;
  company_name?: string;
  industry?: string;
  company_size?: string;
  account_status?: string;
  account_type?: string;
  location?: string;
  contact_count: number;
  created_at: string;
}

interface Stage {
  id: string;
  name: string;
  probability: number;
  position: number;
  is_closed_won: boolean;
  is_closed_lost: boolean;
  stage_color?: string;
}

interface ActivityData {
  opportunity_id: string;
  opportunity_name: string;
  opportunity_stage: string;
  opportunity_amount: number;
  opportunity_probability: number;
  account_name: string;
  activities: Activity[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  associated_leads: AssociatedLead[];
}

interface TimelineItem {
  id: string;
  type: string;
  timestamp: string;
  data: Activity;
}

const ActivityFilter = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) => {
  const filters = [
    { value: "all", label: "All Activity", icon: Activity },
    { value: "emails", label: "Emails", icon: Mail },
    { value: "calls", label: "Calls", icon: Phone },
    { value: "meetings", label: "Meetings", icon: Calendar },
    { value: "notes", label: "Notes", icon: MessageSquarePlus },
  ];

  return (
    <div className="flex flex-wrap gap-2">
      {filters.map((filter) => {
        const Icon = filter.icon;
        return (
          <button
            key={filter.value}
            onClick={() => onChange(filter.value)}
            className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-all duration-200 ${
              value === filter.value
                ? "border border-emerald-500/30 bg-emerald-500/20 text-emerald-400"
                : "border border-zinc-600/50 bg-zinc-700/50 text-zinc-400 hover:bg-zinc-600/50 hover:text-zinc-300"
            }`}>
            <Icon className="h-3.5 w-3.5" />
            {filter.label}
          </button>
        );
      })}
    </div>
  );
};

export default function OpportunityDetailsPage() {
  const params = useParams();
  const id = (params?.id as string) ?? "";
  const router = useRouter();
  const queryClient = useQueryClient();

  const [activityFilter, setActivityFilter] = useState("all");

  // Reset to page 1 when filter changes
  const handleFilterChange = (newFilter: string) => {
    setActivityFilter(newFilter);
    setCurrentPage(1);
  };
  const [currentPage, setCurrentPage] = useState(1);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editForm, setEditForm] = useState({
    name: "",
    amount: 0,
    stage: "",
    probability: 0,
    expected_close_date: "",
    description: "",
    crm_account_id: "",
  });

  const [selectedLeads, setSelectedLeads] = useState<
    Array<{
      lead_id: string;
      role: string;
      is_primary_contact: boolean;
    }>
  >([]);

  const [_availableLeads, _setAvailableLeads] = useState<AssociatedLead[]>([]);

  // Use existing currentPage state for activity timeline pagination
  const pageSize = 10;

  // Fetch opportunity details
  const {
    data: opportunity,
    isLoading: isLoadingOpportunity,
    error: opportunityError,
  } = useQuery<Opportunity>({
    queryKey: ["opportunity", id],
    queryFn: async () => {
      return apiClient.get(`/crm/opportunity/${id}`);
    },
  });

  // Fetch opportunity leads
  const { data: opportunityLeads = [], isLoading: isLoadingLeads } = useQuery<
    OpportunityLead[]
  >({
    queryKey: ["opportunity-leads", id],
    queryFn: async () => {
      return apiClient.get(`/crm/opportunity-leads/${id}`);
    },
  });

  // Fetch opportunity activity with pagination
  const {
    data: activity,
    isLoading: isLoadingActivity,
    error: activityError,
  } = useQuery<ActivityData>({
    queryKey: ["opportunity-activity", id, currentPage, pageSize],
    queryFn: async () => {
      return apiClient.get(
        `/crm/opportunity-activity/${id}?page=${currentPage}&pageSize=${pageSize}`,
      );
    },
  });

  // Fetch accounts for edit form
  const { data: accountsData } = useQuery<{ accounts: Account[] }>({
    queryKey: ["accounts"],
    queryFn: async () => {
      return apiClient.get("/crm/accounts?pageSize=1000");
    },
    enabled: isEditMode,
  });

  // Fetch stages for edit form
  const { data: stagesData } = useQuery<Stage[]>({
    queryKey: ["opportunity-stages"],
    queryFn: async () => {
      return apiClient.get("/crm/opportunity-stages");
    },
    enabled: isEditMode,
  });

  // Fetch account leads when editing
  const { data: accountLeadsData } = useQuery<AssociatedLead[]>({
    queryKey: ["account-leads", editForm.crm_account_id],
    queryFn: async () => {
      if (!editForm.crm_account_id) {
        return [];
      }
      return apiClient.get(`/crm/account-leads/${editForm.crm_account_id}`);
    },
    enabled: isEditMode && !!editForm.crm_account_id,
  });

  // Update opportunity mutation
  const updateOpportunityMutation = useMutation({
    mutationFn: async (updates: Partial<Opportunity>) => {
      return apiClient.put(`/crm/opportunity/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunity", id] });
      queryClient.invalidateQueries({
        queryKey: ["opportunity-activity", id],
      });
      queryClient.invalidateQueries({
        queryKey: ["opportunity-leads", id],
      });
      setIsEditMode(false);
      setSelectedLeads([]);
    },
  });

  // Update opportunity leads mutation
  const updateOpportunityLeadsMutation = useMutation({
    mutationFn: async (leadUpdates: {
      toAdd: Array<{
        lead_id: string;
        role: string;
        is_primary_contact: boolean;
      }>;
      toRemove: string[];
    }) => {
      // Always remove first, then add (for updates to work correctly)
      if (leadUpdates.toRemove.length > 0) {
        await apiClient.delete(`/crm/opportunity-leads/${id}`, {
          data: { leadIds: leadUpdates.toRemove },
        });
      }

      // Then add new/updated leads
      if (leadUpdates.toAdd.length > 0) {
        await apiClient.post(`/crm/opportunity-leads/${id}`, {
          leads: leadUpdates.toAdd,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["opportunity-leads", id],
      });
      queryClient.invalidateQueries({
        queryKey: ["opportunity-activity", id, currentPage, pageSize],
      });
    },
  });

  const isLoading = isLoadingOpportunity || isLoadingActivity || isLoadingLeads;
  const error = opportunityError || activityError;

  const formatCurrency = (amount?: number, currency?: string) => {
    if (!amount) {
      return "$0";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency || "USD",
    }).format(amount);
  };

  const formatDate = (date?: string) => {
    if (!date) {
      return "Not set";
    }
    return format(new Date(date), "MMM d, yyyy");
  };

  const getStageColor = (stage: string) => {
    switch (stage.toLowerCase()) {
      case "prospecting":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "qualification":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "needs analysis":
        return "bg-purple-500/20 text-purple-400 border-purple-500/30";
      case "proposal":
        return "bg-orange-500/20 text-orange-400 border-orange-500/30";
      case "negotiation":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "closed won":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "closed lost":
        return "bg-gray-500/20 text-gray-400 border-gray-500/30";
      default:
        return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  // Create timeline from backend-paginated activities (already sorted and filtered)
  const createUnifiedTimeline = (): TimelineItem[] => {
    if (!activity?.activities) {
      return [];
    }

    // Backend already returns sorted, paginated activities with proper timestamps
    // Just convert to timeline format - no additional sorting/filtering needed
    const timeline = activity.activities.map((act) => ({
      id: act.id,
      type:
        act.source_type === "note" ? "note" : act.activity_type || "activity",
      timestamp:
        act.activity_date || act.created_at || new Date().toISOString(),
      data: act, // Preserves source_type and source_lead from backend
    }));

    return timeline;
  };

  const filterTimeline = (timeline: TimelineItem[]): TimelineItem[] => {
    if (activityFilter === "all") {
      return timeline;
    }

    return timeline.filter((item) => {
      switch (activityFilter) {
        case "emails":
          return item.type === "email";
        case "calls":
          return item.type === "call";
        case "meetings":
          return item.type === "meeting";
        case "notes":
          return item.type === "note";
        default:
          return true;
      }
    });
  };

  const handleEditClick = () => {
    if (opportunity) {
      setEditForm({
        name: opportunity.name || "",
        amount: opportunity.amount || 0,
        stage: opportunity.stage || "",
        probability: opportunity.probability || 0,
        expected_close_date: opportunity.expected_close_date
          ? new Date(opportunity.expected_close_date)
              .toISOString()
              .split("T")[0]
          : "",
        description: opportunity.description || "",
        crm_account_id: opportunity.crm_account_id || "",
      });

      // Populate selected leads from current opportunity leads
      const currentSelectedLeads = opportunityLeads.map((oppLead) => ({
        lead_id: oppLead.lead.id,
        role: oppLead.role || "contact",
        is_primary_contact: oppLead.is_primary_contact,
      }));
      setSelectedLeads(currentSelectedLeads);
    }
    setIsEditMode(true);
  };

  const handleSaveEdit = async () => {
    if (!editForm.name.trim()) {
      return;
    }

    const updates = {
      name: editForm.name.trim(),
      amount: editForm.amount || undefined,
      stage: editForm.stage,
      probability: editForm.probability,
      expected_close_date: editForm.expected_close_date || undefined,
      description: editForm.description || undefined,
      crm_account_id: editForm.crm_account_id || undefined,
    };

    // Save opportunity details first
    await updateOpportunityMutation.mutateAsync(updates);

    // Calculate lead changes
    const currentLeadIds = opportunityLeads.map((ol) => ol.lead.id);
    const newLeadIds = selectedLeads.map((sl) => sl.lead_id);

    const toAdd = selectedLeads.filter(
      (sl) => !currentLeadIds.includes(sl.lead_id),
    );
    const toRemove = currentLeadIds.filter((id) => !newLeadIds.includes(id));

    // Find leads that need updates (role or primary contact changes)
    const toUpdate = selectedLeads.filter((sl) => {
      const currentLead = opportunityLeads.find(
        (ol) => ol.lead.id === sl.lead_id,
      );
      if (!currentLead) {
        return false; // This lead is new, handled by toAdd
      }

      // Check if role or primary contact status changed
      return (
        currentLead.role !== sl.role ||
        currentLead.is_primary_contact !== sl.is_primary_contact
      );
    });

    // For leads that need updates, we'll remove and re-add them with new details
    // This works with the existing API endpoints
    const toRemoveAndReAdd = toUpdate.map((sl) => sl.lead_id);
    const allToRemove = [...toRemove, ...toRemoveAndReAdd];
    const allToAdd = [...toAdd, ...toUpdate];

    // Update lead associations if there are changes
    if (allToAdd.length > 0 || allToRemove.length > 0) {
      await updateOpportunityLeadsMutation.mutateAsync({
        toAdd: allToAdd,
        toRemove: allToRemove,
      });
    }
  };

  const handleLeadSelection = (leadId: string, checked: boolean) => {
    if (checked) {
      setSelectedLeads((prev) => [
        ...prev,
        {
          lead_id: leadId,
          role: "contact",
          is_primary_contact: false,
        },
      ]);
    } else {
      setSelectedLeads((prev) => prev.filter((sl) => sl.lead_id !== leadId));
    }
  };

  const updateLeadRole = (leadId: string, role: string) => {
    setSelectedLeads((prev) =>
      prev.map((sl) => (sl.lead_id === leadId ? { ...sl, role } : sl)),
    );
  };

  const togglePrimaryContact = (leadId: string) => {
    setSelectedLeads((prev) =>
      prev.map((sl) => ({
        ...sl,
        is_primary_contact:
          sl.lead_id === leadId ? !sl.is_primary_contact : false,
      })),
    );
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error || !opportunity || !activity) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <div className="text-center">
          <AlertTriangle className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h1 className="mb-2 text-xl font-semibold text-white">
            Opportunity Not Found
          </h1>
          <p className="mb-4 text-zinc-400">
            The opportunity you're looking for doesn't exist or you don't have
            permission to view it.
          </p>
          <button
            onClick={() => router.push("/crm/opportunities")}
            className="mx-auto flex items-center gap-2 text-emerald-400 transition-colors hover:text-emerald-300">
            <ArrowLeft className="h-4 w-4" />
            Back to Opportunities
          </button>
        </div>
      </div>
    );
  }

  // Backend handles pagination, so we just need to display the returned data
  const allTimelineItems = filterTimeline(createUnifiedTimeline());
  const paginatedItems = allTimelineItems; // Backend already paginates, no slicing needed
  const startIndex = activity?.pagination
    ? (activity.pagination.page - 1) * activity.pagination.pageSize
    : 0;
  const hasNextPage = activity?.pagination?.hasNext || false;
  const hasPrevPage = activity?.pagination?.hasPrev || false;
  const totalPages = activity?.pagination?.totalPages || 1;

  return (
    <div className="min-h-screen bg-[#050507]">
      <CrmHeader
        title={opportunity.name}
        subtext={`Complete activity timeline for ${opportunity.account_name}`}
      />

      <div className="container mx-auto max-w-6xl px-6 py-8">
        {/* Back Button and Actions */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push("/crm/opportunities")}
            className="flex items-center gap-2 text-zinc-400 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to Opportunities
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleEditClick}
              className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white">
              <Edit3 className="h-3.5 w-3.5" />
              Edit
            </button>
          </div>
        </div>

        {/* Two Panel Layout */}
        <div className="flex gap-6">
          {/* Left Panel - Opportunity Information (33%) */}
          <div className="w-1/3 space-y-6">
            {/* Opportunity Profile Card */}
            <div className="overflow-hidden rounded-2xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/80 via-zinc-800/60 to-zinc-900/80 shadow-2xl backdrop-blur-sm">
              {/* Header with gradient background */}
              <div className="border-b border-zinc-700/50 bg-gradient-to-r from-emerald-500/20 via-blue-500/20 to-purple-500/20 p-6">
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="flex h-20 w-20 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 via-blue-400 to-purple-400 text-2xl font-bold text-white shadow-lg">
                      <Target className="h-10 w-10" />
                    </div>
                    <div className="absolute -bottom-2 -right-2 flex h-7 w-7 items-center justify-center rounded-xl border-2 border-zinc-800 bg-emerald-500">
                      <DollarSign className="h-4 w-4 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h1 className="mb-1 text-2xl font-bold text-white">
                      {opportunity.name}
                    </h1>
                    <div className="flex items-center gap-2 text-zinc-300">
                      <Building2 className="h-4 w-4" />
                      <span className="text-sm font-medium">
                        {opportunity.account_name}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Opportunity Information */}
              <div className="space-y-4 p-6">
                <div className="grid gap-3">
                  <div className="flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/20">
                      <DollarSign className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <div className="text-sm text-zinc-400">Value</div>
                      <div className="text-lg font-medium text-white">
                        {formatCurrency(
                          opportunity.amount,
                          opportunity.currency,
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/20">
                      <Target className="h-5 w-5 text-blue-400" />
                    </div>
                    <div>
                      <div className="text-sm text-zinc-400">
                        Stage & Probability
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded border px-2 py-1 text-xs font-medium ${getStageColor(opportunity.stage)}`}>
                          {opportunity.stage}
                        </span>
                        <span className="font-medium text-white">
                          {opportunity.probability}%
                        </span>
                      </div>
                    </div>
                  </div>

                  {opportunity.expected_close_date && (
                    <div className="flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-purple-500/20">
                        <Calendar className="h-5 w-5 text-purple-400" />
                      </div>
                      <div>
                        <div className="text-sm text-zinc-400">
                          Expected Close
                        </div>
                        <div className="font-medium text-white">
                          {formatDate(opportunity.expected_close_date)}
                        </div>
                      </div>
                    </div>
                  )}

                  {opportunity.opportunity_type && (
                    <div className="flex items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-orange-500/20">
                        <Activity className="h-5 w-5 text-orange-400" />
                      </div>
                      <div>
                        <div className="text-sm text-zinc-400">Type</div>
                        <div className="font-medium text-white">
                          {opportunity.opportunity_type}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* Associated Leads */}
                {opportunityLeads.length > 0 && (
                  <div className="border-t border-zinc-700/50 pt-4">
                    <div className="mb-3 flex items-center gap-2 text-sm text-zinc-400">
                      <Users className="h-4 w-4" />
                      Associated Leads ({opportunityLeads.length})
                    </div>
                    <div className="space-y-2">
                      {opportunityLeads.map((oppLead) => (
                        <div
                          key={oppLead.id}
                          className="group flex cursor-pointer items-center gap-3 rounded-lg border border-zinc-700/50 bg-zinc-800/40 p-3 transition-colors hover:bg-zinc-800/60"
                          onClick={() =>
                            router.push(`/crm/leads/${oppLead.lead.id}`)
                          }>
                          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                            <User className="h-4 w-4 text-emerald-400" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="truncate text-sm font-medium text-white transition-colors hover:text-emerald-400">
                              {oppLead.lead.full_name ||
                                `${oppLead.lead.first_name || ""} ${oppLead.lead.last_name || ""}`.trim() ||
                                oppLead.lead.email}
                            </div>
                            <div className="text-xs text-zinc-400">
                              {oppLead.lead.job_title &&
                                `${oppLead.lead.job_title} • `}
                              {oppLead.role && (
                                <span
                                  className={`${oppLead.is_primary_contact ? "text-emerald-400" : "text-zinc-400"}`}>
                                  {oppLead.role.replace("_", " ")}
                                  {oppLead.is_primary_contact && " (Primary)"}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="opacity-0 transition-opacity group-hover:opacity-100">
                            <ExternalLink className="h-4 w-4 text-zinc-400" />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Description */}
                {opportunity.description && (
                  <div className="border-t border-zinc-700/50 pt-4">
                    <div className="mb-2 text-sm text-zinc-400">
                      Description
                    </div>
                    <div className="text-sm leading-relaxed text-zinc-300">
                      {opportunity.description}
                    </div>
                  </div>
                )}

                {/* Tags */}
                {opportunity.tags && opportunity.tags.length > 0 && (
                  <div className="border-t border-zinc-700/50 pt-4">
                    <div className="mb-3 text-sm text-zinc-400">Tags</div>
                    <div className="flex flex-wrap gap-2">
                      {opportunity.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="rounded-lg border border-zinc-600/50 bg-zinc-700/50 px-2 py-1 text-xs text-zinc-300">
                          {tag}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Panel - Activity Timeline (67%) */}
          <div className="flex-1">
            {/* Activity Header and Filter */}
            <div className="mb-6 rounded-2xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/80 via-zinc-800/60 to-zinc-900/80 p-6 shadow-2xl backdrop-blur-sm">
              <div className="mb-4 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                    <Activity className="h-4 w-4 text-emerald-400" />
                  </div>
                  <h3 className="text-lg font-semibold text-white">
                    Activity Timeline
                  </h3>
                  <span className="text-sm text-zinc-400">
                    ({activity?.pagination?.total || 0} total activities)
                  </span>
                </div>
              </div>

              <ActivityFilter
                value={activityFilter}
                onChange={handleFilterChange}
              />
            </div>

            {/* Timeline Items */}
            <div className="space-y-4">
              {paginatedItems.length > 0 ? (
                paginatedItems.map((item) => {
                  const isFromLead = item.data.source_type === "lead";
                  const isNote = item.data.source_type === "note";
                  const ActivityIcon =
                    item.type === "email"
                      ? Mail
                      : item.type === "call"
                        ? Phone
                        : item.type === "meeting"
                          ? Calendar
                          : item.type === "note"
                            ? MessageSquarePlus
                            : Activity;

                  return (
                    <div
                      key={item.id}
                      className="rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/80 via-zinc-800/60 to-zinc-900/80 p-4 shadow-lg backdrop-blur-sm">
                      <div className="flex items-start gap-3">
                        <div
                          className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg ${
                            isNote
                              ? "bg-amber-500/20"
                              : isFromLead
                                ? "bg-blue-500/20"
                                : "bg-emerald-500/20"
                          }`}>
                          <ActivityIcon
                            className={`h-4 w-4 ${
                              isNote
                                ? "text-amber-400"
                                : isFromLead
                                  ? "text-blue-400"
                                  : "text-emerald-400"
                            }`}
                          />
                        </div>
                        <div className="flex-1">
                          <div className="mb-2 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-white">
                                {isNote
                                  ? "Note Added"
                                  : item.data.subject ||
                                    item.data.activity_type}
                              </h4>
                              {(isFromLead || isNote) && (
                                <span
                                  className={`rounded border px-2 py-0.5 text-xs ${
                                    isNote
                                      ? "border-amber-500/30 bg-amber-500/20 text-amber-400"
                                      : "border-blue-500/30 bg-blue-500/20 text-blue-400"
                                  }`}>
                                  {isNote ? "Note" : "Lead"}:
                                  <span
                                    className={`ml-1 cursor-pointer underline ${
                                      isNote
                                        ? "hover:text-amber-300"
                                        : "hover:text-blue-300"
                                    }`}
                                    onClick={() =>
                                      router.push(
                                        `/crm/leads/${item.data.source_lead?.id || item.data.lead_id}`,
                                      )
                                    }>
                                    {item.data.source_lead?.full_name ||
                                      item.data.source_lead?.email}
                                  </span>
                                </span>
                              )}
                              {isNote && item.data.crm_users && (
                                <span className="text-xs text-zinc-400">
                                  by {item.data.crm_users.display_name}
                                </span>
                              )}
                            </div>
                            <span className="text-xs text-zinc-400">
                              {format(
                                new Date(item.timestamp),
                                "MMM d, yyyy h:mm a",
                              )}
                            </span>
                          </div>
                          {/* Show content for notes, description for activities */}
                          {(item.data.content || item.data.description) && (
                            <p className="whitespace-pre-wrap text-sm text-zinc-300">
                              {item.data.content || item.data.description}
                            </p>
                          )}
                          {item.data.outcome && (
                            <p className="mt-1 text-xs text-zinc-400">
                              Outcome: {item.data.outcome}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="rounded-xl border border-zinc-700/50 bg-gradient-to-br from-zinc-800/80 via-zinc-800/60 to-zinc-900/80 p-8 text-center shadow-lg backdrop-blur-sm">
                  <Activity className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
                  <h3 className="mb-2 text-lg font-medium text-white">
                    No Activity Found
                  </h3>
                  <p className="text-zinc-400">
                    {activityFilter === "all"
                      ? "No activity has been recorded for this opportunity yet."
                      : `No ${activityFilter} activity found. Try changing the filter.`}
                  </p>
                </div>
              )}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="mt-6 flex items-center justify-between">
                <div className="text-sm text-zinc-400">
                  Showing {startIndex + 1} to{" "}
                  {Math.min(
                    startIndex + pageSize,
                    activity?.pagination?.total || 0,
                  )}{" "}
                  of {activity?.pagination?.total || 0} activities
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(1, prev - 1))
                    }
                    disabled={!hasPrevPage}
                    className="flex items-center gap-1 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                    <ChevronLeft className="h-3.5 w-3.5" />
                    Previous
                  </button>
                  <span className="text-sm text-zinc-400">
                    Page {currentPage} of {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(totalPages, prev + 1))
                    }
                    disabled={!hasNextPage}
                    className="flex items-center gap-1 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                    Next
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Opportunity Modal */}
      {isEditMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-800">
            <div className="p-6">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-xl font-semibold text-white">
                  Edit Opportunity
                </h2>
                <button
                  onClick={() => {
                    setIsEditMode(false);
                    setSelectedLeads([]);
                  }}
                  className="text-zinc-400 transition-colors hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  handleSaveEdit();
                }}
                className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Opportunity Name *
                    </label>
                    <input
                      type="text"
                      value={editForm.name}
                      onChange={(e) =>
                        setEditForm({ ...editForm, name: e.target.value })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Amount
                    </label>
                    <input
                      type="number"
                      value={editForm.amount || ""}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          amount: parseFloat(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      min="0"
                      step="0.01"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Stage *
                    </label>
                    <select
                      value={editForm.stage}
                      onChange={(e) => {
                        const selectedStage = (stagesData || []).find(
                          (s: Stage) => s.name === e.target.value,
                        );
                        setEditForm({
                          ...editForm,
                          stage: e.target.value,
                          probability:
                            selectedStage?.probability || editForm.probability,
                        });
                      }}
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      required>
                      <option value="">Select stage</option>
                      {(stagesData || []).map((stage: Stage) => (
                        <option key={stage.id} value={stage.name}>
                          {stage.name} ({stage.probability}%)
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Probability (%)
                    </label>
                    <input
                      type="number"
                      value={editForm.probability}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          probability: parseInt(e.target.value) || 0,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      min="0"
                      max="100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Account
                    </label>
                    <select
                      value={editForm.crm_account_id}
                      onChange={(e) => {
                        setEditForm({
                          ...editForm,
                          crm_account_id: e.target.value,
                        });
                        // Clear selected leads when account changes
                        if (e.target.value !== editForm.crm_account_id) {
                          setSelectedLeads([]);
                        }
                      }}
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      <option value="">Select account</option>
                      {(accountsData?.accounts || []).map(
                        (account: Account) => (
                          <option key={account.id} value={account.id}>
                            {account.name}
                          </option>
                        ),
                      )}
                    </select>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Expected Close Date
                    </label>
                    <input
                      type="date"
                      value={editForm.expected_close_date}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          expected_close_date: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Description
                  </label>
                  <textarea
                    value={editForm.description}
                    onChange={(e) =>
                      setEditForm({ ...editForm, description: e.target.value })
                    }
                    rows={3}
                    className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    placeholder="Enter opportunity description..."
                  />
                </div>

                {/* Lead Associations */}
                {(opportunityLeads.length > 0 ||
                  (editForm.crm_account_id && accountLeadsData)) && (
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-zinc-300">
                      Associated Leads ({selectedLeads.length} selected)
                    </label>
                    <div className="max-h-60 space-y-2 overflow-y-auto rounded-lg border border-zinc-600 bg-zinc-700/50 p-3">
                      {/* Currently Associated Leads */}
                      {opportunityLeads.map((oppLead) => {
                        const lead = oppLead.lead;
                        const isSelected = selectedLeads.some(
                          (sl) => sl.lead_id === lead.id,
                        );
                        const selectedLead = selectedLeads.find(
                          (sl) => sl.lead_id === lead.id,
                        );

                        return (
                          <div
                            key={`current-${lead.id}`}
                            className="flex items-center gap-3 rounded border border-zinc-600/50 bg-zinc-800/50 p-2">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={(e) =>
                                handleLeadSelection(lead.id, e.target.checked)
                              }
                              className="h-4 w-4 rounded border-zinc-600 bg-zinc-700 text-emerald-600 focus:ring-emerald-500"
                            />
                            <div className="min-w-0 flex-1">
                              <div className="flex items-center gap-2 truncate text-sm font-medium text-white">
                                <span
                                  className="cursor-pointer transition-colors hover:text-emerald-400"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/crm/leads/${lead.id}`);
                                  }}>
                                  {lead.full_name ||
                                    `${lead.first_name || ""} ${lead.last_name || ""}`.trim() ||
                                    lead.email}
                                </span>
                                <span className="rounded border border-emerald-500/30 bg-emerald-500/20 px-1.5 py-0.5 text-xs text-emerald-400">
                                  Currently Associated
                                </span>
                              </div>
                              <div className="truncate text-xs text-zinc-400">
                                {lead.job_title && `${lead.job_title} • `}
                                {lead.email}
                              </div>
                            </div>

                            {isSelected && (
                              <div className="flex items-center gap-2">
                                <select
                                  value={selectedLead?.role || "contact"}
                                  onChange={(e) =>
                                    updateLeadRole(lead.id, e.target.value)
                                  }
                                  className="rounded border border-zinc-600 bg-zinc-700 px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                                  <option value="decision_maker">
                                    Decision Maker
                                  </option>
                                  <option value="influencer">Influencer</option>
                                  <option value="champion">Champion</option>
                                  <option value="contact">Contact</option>
                                  <option value="gatekeeper">Gatekeeper</option>
                                </select>
                                <button
                                  type="button"
                                  onClick={() => togglePrimaryContact(lead.id)}
                                  className={`rounded px-2 py-1 text-xs transition-colors ${
                                    selectedLead?.is_primary_contact
                                      ? "border border-emerald-500/30 bg-emerald-500/20 text-emerald-400"
                                      : "border border-zinc-500/30 bg-zinc-600/50 text-zinc-400 hover:bg-zinc-600"
                                  }`}>
                                  Primary
                                </button>
                              </div>
                            )}
                          </div>
                        );
                      })}

                      {/* Additional Leads from Selected Account */}
                      {editForm.crm_account_id &&
                        accountLeadsData &&
                        accountLeadsData
                          .filter(
                            (lead: AssociatedLead) =>
                              !opportunityLeads.some(
                                (ol) => ol.lead.id === lead.id,
                              ),
                          )
                          .map((lead: AssociatedLead) => {
                            const isSelected = selectedLeads.some(
                              (sl) => sl.lead_id === lead.id,
                            );
                            const selectedLead = selectedLeads.find(
                              (sl) => sl.lead_id === lead.id,
                            );

                            return (
                              <div
                                key={`available-${lead.id}`}
                                className="flex items-center gap-3 rounded border border-zinc-600/30 bg-zinc-800/30 p-2">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) =>
                                    handleLeadSelection(
                                      lead.id,
                                      e.target.checked,
                                    )
                                  }
                                  className="h-4 w-4 rounded border-zinc-600 bg-zinc-700 text-emerald-600 focus:ring-emerald-500"
                                />
                                <div className="min-w-0 flex-1">
                                  <div className="flex items-center gap-2 truncate text-sm font-medium text-white">
                                    <span
                                      className="cursor-pointer transition-colors hover:text-emerald-400"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        router.push(`/crm/leads/${lead.id}`);
                                      }}>
                                      {lead.full_name ||
                                        `${lead.first_name || ""} ${lead.last_name || ""}`.trim() ||
                                        lead.email}
                                    </span>
                                    <span className="rounded border border-blue-500/30 bg-blue-500/20 px-1.5 py-0.5 text-xs text-blue-400">
                                      Available
                                    </span>
                                  </div>
                                  <div className="truncate text-xs text-zinc-400">
                                    {lead.job_title && `${lead.job_title} • `}
                                    {lead.email}
                                  </div>
                                </div>

                                {isSelected && (
                                  <div className="flex items-center gap-2">
                                    <select
                                      value={selectedLead?.role || "contact"}
                                      onChange={(e) =>
                                        updateLeadRole(lead.id, e.target.value)
                                      }
                                      className="rounded border border-zinc-600 bg-zinc-700 px-2 py-1 text-xs text-white focus:outline-none focus:ring-1 focus:ring-emerald-500">
                                      <option value="decision_maker">
                                        Decision Maker
                                      </option>
                                      <option value="influencer">
                                        Influencer
                                      </option>
                                      <option value="champion">Champion</option>
                                      <option value="contact">Contact</option>
                                      <option value="gatekeeper">
                                        Gatekeeper
                                      </option>
                                    </select>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        togglePrimaryContact(lead.id)
                                      }
                                      className={`rounded px-2 py-1 text-xs transition-colors ${
                                        selectedLead?.is_primary_contact
                                          ? "border border-emerald-500/30 bg-emerald-500/20 text-emerald-400"
                                          : "border border-zinc-500/30 bg-zinc-600/50 text-zinc-400 hover:bg-zinc-600"
                                      }`}>
                                      Primary
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                    </div>

                    {opportunityLeads.length === 0 &&
                      editForm.crm_account_id &&
                      (!accountLeadsData || accountLeadsData.length === 0) && (
                        <div className="py-4 text-center text-sm text-zinc-400">
                          No leads found for this account.
                        </div>
                      )}
                  </div>
                )}

                {!editForm.crm_account_id && (
                  <div className="text-sm text-zinc-400">
                    Select an account to associate leads with this opportunity.
                  </div>
                )}

                <div className="flex items-center gap-2 pt-4">
                  <button
                    type="submit"
                    disabled={
                      updateOpportunityMutation.isPending ||
                      updateOpportunityLeadsMutation.isPending ||
                      !editForm.name.trim() ||
                      !editForm.stage
                    }
                    className="flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-600/20 px-4 py-2 text-sm text-emerald-400 transition-all duration-200 hover:border-emerald-500/50 hover:bg-emerald-600/30 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50">
                    {updateOpportunityMutation.isPending ||
                    updateOpportunityLeadsMutation.isPending ? (
                      <Loader className="h-4 w-4 animate-spin" />
                    ) : (
                      <Save className="h-4 w-4" />
                    )}
                    {updateOpportunityMutation.isPending ||
                    updateOpportunityLeadsMutation.isPending
                      ? "Saving..."
                      : "Save Changes"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditMode(false);
                      setSelectedLeads([]);
                    }}
                    className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-4 py-2 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white">
                    <X className="h-4 w-4" />
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

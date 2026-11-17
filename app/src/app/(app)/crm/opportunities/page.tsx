"use client";

import React, { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CrmHeader } from "@/client/components/common/CrmHeader";
import {
  Target,
  Search,
  Plus,
  DollarSign,
  Calendar,
  Building2,
  Settings2,
  Edit3,
  Trash2,
  X,
  Save,
  GripVertical,
} from "lucide-react";
import apiClient from "@/client/services/api";
import { AxiosError } from "axios";
import {
  DndContext,
  DragEndEvent,
  DragStartEvent,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  closestCenter,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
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

interface OpportunityStage {
  id: string;
  name: string;
  probability: number;
  position: number;
  is_closed_won: boolean;
  is_closed_lost: boolean;
  stage_color?: string;
}

interface Account {
  id: string;
  name: string;
  domain?: string;
  industry?: string;
}

interface OpportunitiesResponse {
  opportunities: Opportunity[];
  opportunitiesByStage: Record<string, Opportunity[]>;
  stages: OpportunityStage[];
  total: number;
  page: number;
  pageSize: number;
}

const opportunitiesApi = {
  list: (page = 1, pageSize = 20, search = "", stage = "") => ({
    queryKey: ["opportunities", page, pageSize, search, stage],
    queryFn: async (): Promise<OpportunitiesResponse> => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(search && { search }),
        ...(stage && { stage }),
      });
      return apiClient.get(`/crm/opportunities?${params}`);
    },
  }),
};

const accountsApi = {
  list: () => ({
    queryKey: ["accounts"],
    queryFn: async (): Promise<{ accounts: Account[] }> => {
      return apiClient.get(`/crm/accounts?pageSize=1000`);
    },
  }),
};

export default function OpportunitiesPage() {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStage, _setSelectedStage] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isStageModalOpen, setIsStageModalOpen] = useState(false);
  const [editingStage, setEditingStage] = useState<OpportunityStage | null>(
    null,
  );
  const [newStageName, setNewStageName] = useState("");
  const [newStageProbability, setNewStageProbability] = useState(50);
  const [stageError, setStageError] = useState("");

  // Delete stage modal state
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [stageToDelete, setStageToDelete] = useState<OpportunityStage | null>(
    null,
  );
  const [targetStageForOpportunities, setTargetStageForOpportunities] =
    useState("");

  // Opportunity creation modal state
  const [isOpportunityModalOpen, setIsOpportunityModalOpen] = useState(false);
  const [newOpportunityName, setNewOpportunityName] = useState("");
  const [newOpportunityAmount, setNewOpportunityAmount] = useState<
    number | undefined
  >();
  const [newOpportunityStage, setNewOpportunityStage] = useState("");
  const [newOpportunityAccountId, setNewOpportunityAccountId] = useState("");
  const [newOpportunityExpectedCloseDate, setNewOpportunityExpectedCloseDate] =
    useState("");
  const [newOpportunityDescription, setNewOpportunityDescription] =
    useState("");

  // Opportunity edit modal state
  const [isEditOpportunityModalOpen, setIsEditOpportunityModalOpen] =
    useState(false);
  const [editingOpportunity, setEditingOpportunity] =
    useState<Opportunity | null>(null);
  const [editOpportunityName, setEditOpportunityName] = useState("");
  const [editOpportunityAmount, setEditOpportunityAmount] = useState<
    number | undefined
  >();
  const [editOpportunityStage, setEditOpportunityStage] = useState("");
  const [editOpportunityAccountId, setEditOpportunityAccountId] = useState("");
  const [
    editOpportunityExpectedCloseDate,
    setEditOpportunityExpectedCloseDate,
  ] = useState("");
  const [editOpportunityDescription, setEditOpportunityDescription] =
    useState("");

  // Lead association state
  const [selectedLeads, setSelectedLeads] = useState<
    Array<{ id: string; role: string; is_primary: boolean }>
  >([]);

  // Drag and drop state
  const [_activeOpportunity, setActiveOpportunity] =
    useState<Opportunity | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 3,
      },
    }),
  );

  const pageSize = 20;

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to first page on search
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Clear stage error when modal opens
  useEffect(() => {
    if (isStageModalOpen) {
      setStageError("");
    }
  }, [isStageModalOpen]);

  const { data, isLoading, error } = useQuery(
    opportunitiesApi.list(
      currentPage,
      pageSize,
      debouncedSearch,
      selectedStage,
    ),
  );

  // Fetch accounts for the dropdown
  const { data: accountsData } = useQuery(accountsApi.list());

  // Fetch leads for the selected account when editing
  const { data: accountLeads = [] } = useQuery<
    Array<{
      id: string;
      email: string;
      first_name: string | null;
      last_name: string | null;
      full_name: string | null;
      job_title: string | null;
      lead_status: string | null;
    }>
  >({
    queryKey: ["account-leads", editOpportunityAccountId],
    queryFn: async () => {
      if (!editOpportunityAccountId) {
        return [];
      }
      return apiClient.get(`/crm/account-leads/${editOpportunityAccountId}`);
    },
    enabled: !!editOpportunityAccountId && isEditOpportunityModalOpen,
  });

  // Fetch existing leads for the opportunity when editing
  const { data: opportunityLeads = [] } = useQuery<
    Array<{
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
    }>
  >({
    queryKey: ["opportunity-leads", editingOpportunity?.id],
    queryFn: async () => {
      if (!editingOpportunity?.id) {
        return [];
      }
      return apiClient.get(`/crm/opportunity-leads/${editingOpportunity.id}`);
    },
    enabled: !!editingOpportunity?.id && isEditOpportunityModalOpen,
  });

  // Stage management mutations
  const createStageMutation = useMutation({
    mutationFn: ({
      name,
      probability,
      position,
    }: {
      name: string;
      probability: number;
      position: number;
    }) =>
      apiClient.post("/crm/opportunity-stages", {
        name,
        probability,
        position,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      setIsStageModalOpen(false);
      setNewStageName("");
      setNewStageProbability(50);
      setStageError("");
    },
    onError: (error: unknown) => {
      // Get the error message from the API response
      let errorMessage = "Failed to create stage. Please try again.";

      if (error instanceof AxiosError) {
        errorMessage =
          error.response?.data?.message ||
          error.response?.data?.error ||
          error.message ||
          errorMessage;
      }

      setStageError(errorMessage);
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: ({
      id,
      name,
      probability,
    }: {
      id: string;
      name: string;
      probability: number;
    }) => apiClient.put(`/crm/opportunity-stage/${id}`, { name, probability }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      setEditingStage(null);
    },
  });

  const deleteStageMutation = useMutation({
    mutationFn: ({
      id,
      targetStageName,
    }: {
      id: string;
      targetStageName?: string;
    }) =>
      apiClient.delete(`/crm/opportunity-stage/${id}`, {
        data: { targetStageName },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
    },
  });

  // Opportunity mutations
  const createOpportunityMutation = useMutation({
    mutationFn: (opportunity: {
      name: string;
      amount?: number;
      stage: string;
      crm_account_id: string;
      expected_close_date?: string;
      description?: string;
    }) => apiClient.post("/crm/opportunities", opportunity),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setIsOpportunityModalOpen(false);
      setNewOpportunityName("");
      setNewOpportunityAmount(undefined);
      setNewOpportunityStage("");
      setNewOpportunityAccountId("");
      setNewOpportunityExpectedCloseDate("");
      setNewOpportunityDescription("");
    },
  });

  const updateOpportunityMutation = useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: { stage?: string; probability?: number };
    }) => apiClient.put(`/crm/opportunity/${id}`, updates),
    onMutate: async ({ id, updates }) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ["opportunities"] });

      // Snapshot the previous value
      const queryKey = [
        "opportunities",
        currentPage,
        pageSize,
        debouncedSearch,
        selectedStage,
      ];
      const previousData = queryClient.getQueryData(queryKey);

      // Optimistically update all matching queries
      queryClient.setQueriesData(
        { queryKey: ["opportunities"] },
        (old: OpportunitiesResponse | undefined) => {
          if (!old) {
            return old;
          }

          // Update the opportunity in the opportunities array
          const updatedOpportunities = old.opportunities.map(
            (opp: Opportunity) =>
              opp.id === id ? { ...opp, ...updates } : opp,
          );

          // Rebuild opportunitiesByStage with the updated data
          const updatedOpportunitiesByStage: Record<string, Opportunity[]> = {};
          updatedOpportunities.forEach((opp: Opportunity) => {
            if (!updatedOpportunitiesByStage[opp.stage]) {
              updatedOpportunitiesByStage[opp.stage] = [];
            }
            updatedOpportunitiesByStage[opp.stage].push(opp);
          });

          return {
            ...old,
            opportunities: updatedOpportunities,
            opportunitiesByStage: updatedOpportunitiesByStage,
          };
        },
      );

      return { previousData, queryKey };
    },
    onError: (_err, _variables, context) => {
      // Rollback on error
      if (context?.previousData && context?.queryKey) {
        queryClient.setQueryData(context.queryKey, context.previousData);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
    },
  });

  const editOpportunityMutation = useMutation({
    mutationFn: ({
      id,
      updates,
    }: {
      id: string;
      updates: {
        name?: string;
        amount?: number;
        stage?: string;
        crm_account_id?: string;
        expected_close_date?: string;
        description?: string;
      };
    }) => apiClient.put(`/crm/opportunity/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunities"] });
      setIsEditOpportunityModalOpen(false);
      setEditingOpportunity(null);
    },
  });

  const updateOpportunityLeadsMutation = useMutation({
    mutationFn: async ({
      opportunityId,
      leadsToAdd,
      leadsToRemove,
    }: {
      opportunityId: string;
      leadsToAdd: Array<{
        lead_id: string;
        role: string;
        is_primary_contact: boolean;
      }>;
      leadsToRemove: string[];
    }) => {
      // Remove leads first
      if (leadsToRemove.length > 0) {
        await apiClient.delete(`/crm/opportunity-leads/${opportunityId}`, {
          data: { leadIds: leadsToRemove },
        });
      }

      // Add new leads
      if (leadsToAdd.length > 0) {
        await apiClient.post(`/crm/opportunity-leads/${opportunityId}`, {
          leads: leadsToAdd,
        });
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["opportunity-leads"] });
    },
  });

  const opportunities = data?.opportunities || [];
  const opportunitiesByStage = data?.opportunitiesByStage || {};
  const stages = data?.stages || [];
  const _totalPages = Math.ceil((data?.total || 0) / pageSize);

  const handleCreateStage = () => {
    if (newStageName.trim()) {
      setStageError("");
      const maxPosition = Math.max(...stages.map((s) => s.position), 0);
      createStageMutation.mutate({
        name: newStageName.trim(),
        probability: newStageProbability,
        position: maxPosition + 1,
      });
    }
  };

  const handleUpdateStage = (stage: OpportunityStage) => {
    if (stage.name.trim()) {
      updateStageMutation.mutate({
        id: stage.id,
        name: stage.name.trim(),
        probability: stage.probability,
      });
    }
  };

  const handleDeleteStage = (stage: OpportunityStage) => {
    setStageToDelete(stage);
    setTargetStageForOpportunities(stage?.name);
    setIsDeleteModalOpen(true);
  };

  const confirmDeleteStage = () => {
    if (!stageToDelete) {
      return;
    }

    const opportunitiesInStage = opportunitiesByStage[stageToDelete.name] || [];

    if (opportunitiesInStage.length > 0 && !targetStageForOpportunities) {
      // Don't proceed if there are opportunities but no target stage selected
      return;
    }

    deleteStageMutation.mutate(
      {
        id: stageToDelete.id,
        targetStageName: targetStageForOpportunities || undefined,
      },
      {
        onSuccess: () => {
          setIsDeleteModalOpen(false);
          setStageToDelete(null);
          setTargetStageForOpportunities("");
        },
      },
    );
  };

  const handleEditOpportunity = (opportunity: Opportunity) => {
    // Navigate to the opportunity details page instead of opening modal
    router.push(`/crm/opportunities/${opportunity.id}`);
  };

  const handleSaveOpportunity = async () => {
    if (!editingOpportunity || !editOpportunityName.trim()) {
      return;
    }

    // Save opportunity details
    await editOpportunityMutation.mutateAsync({
      id: editingOpportunity.id,
      updates: {
        name: editOpportunityName.trim(),
        amount: editOpportunityAmount,
        stage: editOpportunityStage,
        crm_account_id: editOpportunityAccountId || undefined,
        expected_close_date: editOpportunityExpectedCloseDate || undefined,
        description: editOpportunityDescription || undefined,
      },
    });

    // Handle lead associations
    const currentLeadIds = opportunityLeads.map((ol) => ol.lead.id);
    const selectedLeadIds = selectedLeads.map((sl) => sl.id);

    const leadsToAdd = selectedLeads
      .filter((sl) => !currentLeadIds.includes(sl.id))
      .map((sl) => ({
        lead_id: sl.id,
        role: sl.role,
        is_primary_contact: sl.is_primary,
      }));

    const leadsToRemove = currentLeadIds.filter(
      (id) => !selectedLeadIds.includes(id),
    );

    if (leadsToAdd.length > 0 || leadsToRemove.length > 0) {
      await updateOpportunityLeadsMutation.mutateAsync({
        opportunityId: editingOpportunity.id,
        leadsToAdd,
        leadsToRemove,
      });
    }
  };

  // Update selected leads when opportunity leads are fetched
  React.useEffect(() => {
    if (opportunityLeads.length > 0) {
      setSelectedLeads(
        opportunityLeads.map((ol) => ({
          id: ol.lead.id,
          role: ol.role || "contact",
          is_primary: ol.is_primary_contact || false,
        })),
      );
    }
  }, [opportunityLeads]);

  const handleCreateOpportunity = () => {
    if (
      newOpportunityName.trim() &&
      newOpportunityStage &&
      newOpportunityAccountId
    ) {
      createOpportunityMutation.mutate({
        name: newOpportunityName.trim(),
        amount: newOpportunityAmount,
        stage: newOpportunityStage,
        crm_account_id: newOpportunityAccountId,
        expected_close_date: newOpportunityExpectedCloseDate || undefined,
        description: newOpportunityDescription.trim() || undefined,
      });
    }
  };

  // Drag and drop handlers
  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const opportunity = opportunities.find((opp) => opp.id === active.id);
    setActiveOpportunity(opportunity || null);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveOpportunity(null);

    if (!over) {
      return;
    }

    const opportunityId = active.id as string;
    const newStage = over.id as string;

    // Find the opportunity and its current stage
    const opportunity = opportunities.find((opp) => opp.id === opportunityId);
    if (!opportunity || opportunity.stage === newStage) {
      return;
    }

    // Find the stage probability for the new stage
    const stage = stages.find((s) => s.name === newStage);
    const newProbability = stage?.probability || 0;

    // Update the opportunity stage
    updateOpportunityMutation.mutate({
      id: opportunityId,
      updates: {
        stage: newStage,
        probability: newProbability,
      },
    });
  };

  const formatCurrency = (amount?: number, currency = "USD") => {
    if (!amount) {
      return "$0";
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: currency,
    }).format(amount);
  };

  const getTotalValue = () => {
    return opportunities.reduce((total, opp) => total + (opp.amount || 0), 0);
  };

  const getWeightedValue = () => {
    return opportunities.reduce((total, opp) => {
      const amount = opp.amount || 0;
      const probability = opp.probability / 100;
      return total + amount * probability;
    }, 0);
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) {
      return "No date";
    }
    return new Date(dateString).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
    });
  };

  // Draggable Opportunity Card Component
  const DraggableOpportunityCard = ({
    opportunity,
  }: {
    opportunity: Opportunity;
  }) => {
    const {
      attributes,
      listeners,
      setNodeRef,
      transform,
      transition,
      isDragging,
    } = useSortable({
      id: opportunity.id,
    });

    const [isMouseDown, setIsMouseDown] = React.useState(false);
    const [startPosition, setStartPosition] = React.useState({ x: 0, y: 0 });
    const [hasMoved, setHasMoved] = React.useState(false);

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.5 : 1,
    };

    const handleMouseDown = (e: React.MouseEvent) => {
      setIsMouseDown(true);
      setStartPosition({ x: e.clientX, y: e.clientY });
      setHasMoved(false);
    };

    const handleMouseMove = (e: React.MouseEvent) => {
      if (isMouseDown) {
        const distance = Math.sqrt(
          Math.pow(e.clientX - startPosition.x, 2) +
            Math.pow(e.clientY - startPosition.y, 2),
        );
        if (distance > 5) {
          // 5px threshold for drag detection
          setHasMoved(true);
        }
      }
    };

    const handleMouseUp = (_e: React.MouseEvent) => {
      setIsMouseDown(false);
      if (!hasMoved && !isDragging) {
        // This was a click, not a drag
        handleEditOpportunity(opportunity);
      }
      setHasMoved(false);
    };

    return (
      <div
        ref={setNodeRef}
        style={style}
        {...attributes}
        {...listeners}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        className={`cursor-pointer rounded-xl border bg-zinc-800/80 p-4 transition-all duration-200 hover:border-emerald-500/40 hover:bg-zinc-800 hover:shadow-lg ${
          isDragging
            ? "z-50 scale-105 cursor-grabbing shadow-2xl"
            : "hover:shadow-emerald-500/10"
        }`}>
        <div className="mb-3 flex items-start justify-between">
          <h4 className="line-clamp-2 text-sm font-semibold leading-tight text-white">
            {opportunity.name}
          </h4>
          <GripVertical className="ml-2 h-4 w-4 flex-shrink-0 text-zinc-500 transition-colors hover:text-zinc-400" />
        </div>

        <div className="space-y-2 text-xs text-zinc-400">
          <div className="flex items-center gap-2">
            <Building2 className="h-3.5 w-3.5 text-zinc-500" />
            <span className="truncate font-medium text-zinc-300">
              {opportunity.account_name}
            </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <DollarSign className="h-3.5 w-3.5 text-emerald-400" />
              <span className="font-bold text-emerald-400">
                {formatCurrency(opportunity.amount, opportunity.currency)}
              </span>
            </div>
            <span className="rounded-full bg-zinc-700/50 px-2 py-0.5 text-xs font-medium text-zinc-300">
              {opportunity.probability}%
            </span>
          </div>

          <div className="flex items-center gap-2">
            <Calendar className="h-3.5 w-3.5 text-zinc-500" />
            <span className="text-zinc-400">
              {formatDate(opportunity.expected_close_date)}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // Droppable Stage Column Component
  const DroppableStageColumn = ({
    stage,
    opportunities,
    formatCurrency,
  }: {
    stage: OpportunityStage;
    opportunities: Opportunity[];
    formatCurrency: (amount?: number, currency?: string) => string;
  }) => {
    const { setNodeRef, isOver } = useDroppable({
      id: stage.name,
    });

    return (
      <div className="w-80 flex-shrink-0">
        <div
          className={`rounded-xl border bg-zinc-900/90 shadow-lg transition-all duration-200 ${
            isOver
              ? "border-emerald-500/50 bg-emerald-900/20 shadow-emerald-500/20"
              : "border-zinc-700/50 hover:border-zinc-600/50"
          }`}>
          {/* Stage Header */}
          <div className="rounded-t-xl border-b border-zinc-700/50 bg-zinc-800/30 p-5">
            <div className="mb-2 flex items-center gap-3">
              <div className="h-3 w-3 rounded-full bg-emerald-500 shadow-sm"></div>
              <h3 className="text-base font-semibold text-white">
                {stage.name}
              </h3>
            </div>
            <div className="text-lg font-bold text-emerald-400">
              {formatCurrency(
                opportunities.reduce((sum, opp) => sum + (opp.amount || 0), 0),
              )}
            </div>
            <div className="mt-1 text-sm text-zinc-400">
              {opportunities.length} deal{opportunities.length !== 1 ? "s" : ""}
            </div>
          </div>

          {/* Drop Zone for Opportunities */}
          <div
            ref={setNodeRef}
            className="min-h-[calc(90vh-280px)] space-y-3 p-4">
            <SortableContext
              items={opportunities.map((opp) => opp.id)}
              strategy={verticalListSortingStrategy}>
              {opportunities.map((opportunity) => (
                <DraggableOpportunityCard
                  key={opportunity.id}
                  opportunity={opportunity}
                />
              ))}
            </SortableContext>

            {/* Empty state drop zone indicator */}
            {opportunities.length === 0 && isOver && (
              <div className="rounded-lg border-2 border-dashed border-emerald-500/50 bg-emerald-500/5 p-8 text-center">
                <span className="text-sm font-medium text-emerald-400">
                  Drop opportunity here
                </span>
              </div>
            )}
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#050507]">
      {/* Fixed Header Section */}
      <div className="top-0 z-10 border-b border-zinc-800/50 bg-zinc-900/20 px-6 py-6">
        <div className="max-w-full overflow-hidden">
          <CrmHeader
            title="Opportunities"
            subtext="Manage your sales pipeline and track opportunities through your sales stages"
            search={
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search opportunities..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-400 transition-all duration-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            }
            actions={
              <div className="flex items-center gap-4">
                {/* Stats Cards */}
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2">
                    <Target className="h-4 w-4 text-emerald-400" />
                    <span className="text-sm text-zinc-300">Total:</span>
                    <span className="text-sm font-semibold text-white">
                      {data?.total || 0}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2">
                    <DollarSign className="h-4 w-4 text-green-400" />
                    <span className="text-sm text-zinc-300">Value:</span>
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(getTotalValue())}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2">
                    <DollarSign className="h-4 w-4 text-yellow-400" />
                    <span className="text-sm text-zinc-300">Weighted:</span>
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(getWeightedValue())}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 rounded-lg border border-zinc-700/50 bg-zinc-800/50 px-3 py-2">
                    <Calendar className="h-4 w-4 text-blue-400" />
                    <span className="text-sm text-zinc-300">Avg:</span>
                    <span className="text-sm font-semibold text-white">
                      {formatCurrency(
                        opportunities.length > 0
                          ? getTotalValue() / opportunities.length
                          : 0,
                      )}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex flex-shrink-0 items-center gap-3">
                  <button
                    onClick={() => setIsStageModalOpen(true)}
                    className="flex items-center gap-2 rounded-lg border border-zinc-600 bg-zinc-700/80 px-4 py-2.5 text-sm font-medium text-white transition-all duration-200 hover:border-zinc-500 hover:bg-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-500/20">
                    <Settings2 className="h-4 w-4" />
                    Manage Stages
                  </button>
                  <button
                    onClick={() => setIsOpportunityModalOpen(true)}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <Plus className="h-4 w-4" />
                    New Opportunity
                  </button>
                </div>
              </div>
            }
          />
        </div>
      </div>

      {/* Scrollable Content Below Header */}
      <div className="px-6 py-6">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-16">
            <Spinner size="lg" />
            <p className="mt-4 text-sm text-zinc-400">
              Loading opportunities...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-8 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
              <div className="h-6 w-6 rounded-full bg-red-500"></div>
            </div>
            <h3 className="mb-2 text-lg font-semibold text-red-400">
              Failed to load opportunities
            </h3>
            <p className="text-red-300">
              Please try again or contact support if the problem persists.
            </p>
          </div>
        ) : opportunities.length === 0 ? (
          <div className="rounded-xl border border-zinc-700/50 bg-zinc-800/30 p-16 text-center">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-zinc-700/50">
              <Target className="h-8 w-8 text-zinc-400" />
            </div>
            <h3 className="mb-3 text-xl font-semibold text-white">
              No opportunities found
            </h3>
            <p className="mx-auto mb-6 max-w-md text-base text-zinc-400">
              {searchTerm || selectedStage
                ? "Try adjusting your search terms or clearing filters."
                : "Create your first opportunity to start tracking your sales pipeline."}
            </p>
            <button
              onClick={() => setIsOpportunityModalOpen(true)}
              className="mx-auto flex items-center gap-2 rounded-lg bg-emerald-600 px-6 py-3 text-sm font-medium text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
              <Plus className="h-4 w-4" />
              Create Opportunity
            </button>
          </div>
        ) : (
          /* Horizontal Scrollable Kanban Board */
          <div className="grid space-y-4">
            <div className="overflow-x-auto">
              <DndContext
                sensors={sensors}
                collisionDetection={closestCenter}
                onDragStart={handleDragStart}
                onDragEnd={handleDragEnd}>
                <div
                  className="flex gap-6 pb-6"
                  style={{ minWidth: "max-content" }}>
                  {stages.map((stage) => (
                    <DroppableStageColumn
                      key={stage.id}
                      stage={stage}
                      opportunities={opportunitiesByStage[stage.name] || []}
                      formatCurrency={formatCurrency}
                    />
                  ))}
                </div>
              </DndContext>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      <div>
        {/* Edit Opportunity Modal */}
        {isEditOpportunityModalOpen && editingOpportunity && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Edit Opportunity
                </h3>
                <button
                  onClick={() => {
                    setIsEditOpportunityModalOpen(false);
                    setEditingOpportunity(null);
                  }}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Opportunity Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Opportunity Name *
                  </label>
                  <input
                    type="text"
                    value={editOpportunityName}
                    onChange={(e) => setEditOpportunityName(e.target.value)}
                    placeholder="Enter opportunity name..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Amount */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Amount
                  </label>
                  <input
                    type="number"
                    value={editOpportunityAmount || ""}
                    onChange={(e) =>
                      setEditOpportunityAmount(
                        e.target.value ? Number(e.target.value) : undefined,
                      )
                    }
                    placeholder="Enter amount..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Account */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Account *
                  </label>
                  <select
                    value={editOpportunityAccountId}
                    onChange={(e) =>
                      setEditOpportunityAccountId(e.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none">
                    <option value="">Select an account...</option>
                    {(accountsData?.accounts || []).map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} {account.domain && `(${account.domain})`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stage */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Stage *
                  </label>
                  <select
                    value={editOpportunityStage}
                    onChange={(e) => setEditOpportunityStage(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none">
                    <option value="">Select a stage...</option>
                    {stages.map((stage) => (
                      <option key={stage.id} value={stage.name}>
                        {stage.name} ({stage.probability}%)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Expected Close Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Expected Close Date
                  </label>
                  <input
                    type="date"
                    value={editOpportunityExpectedCloseDate}
                    onChange={(e) =>
                      setEditOpportunityExpectedCloseDate(e.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Description
                  </label>
                  <textarea
                    value={editOpportunityDescription}
                    onChange={(e) =>
                      setEditOpportunityDescription(e.target.value)
                    }
                    placeholder="Enter description..."
                    rows={3}
                    className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Associated Leads */}
                {editOpportunityAccountId && (
                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Associated Leads
                    </label>
                    <div className="space-y-2">
                      {accountLeads.length > 0 ? (
                        accountLeads.map((lead) => {
                          const isSelected = selectedLeads.some(
                            (sl) => sl.id === lead.id,
                          );
                          const selectedLead = selectedLeads.find(
                            (sl) => sl.id === lead.id,
                          );

                          return (
                            <div
                              key={lead.id}
                              className="flex items-center justify-between rounded-lg border border-zinc-700 bg-zinc-900 p-3">
                              <div className="flex items-center gap-3">
                                <input
                                  type="checkbox"
                                  checked={isSelected}
                                  onChange={(e) => {
                                    if (e.target.checked) {
                                      setSelectedLeads([
                                        ...selectedLeads,
                                        {
                                          id: lead.id,
                                          role: "contact",
                                          is_primary: false,
                                        },
                                      ]);
                                    } else {
                                      setSelectedLeads(
                                        selectedLeads.filter(
                                          (sl) => sl.id !== lead.id,
                                        ),
                                      );
                                    }
                                  }}
                                  className="rounded border-zinc-600 bg-zinc-800 text-emerald-600 focus:ring-emerald-500"
                                />
                                <div>
                                  <div className="text-sm font-medium text-white">
                                    {lead.full_name ||
                                      `${lead.first_name || ""} ${lead.last_name || ""}`.trim() ||
                                      lead.email}
                                  </div>
                                  <div className="text-xs text-zinc-400">
                                    {lead.job_title} • {lead.email}
                                  </div>
                                </div>
                              </div>

                              {isSelected && (
                                <div className="flex items-center gap-2">
                                  <select
                                    value={selectedLead?.role || "contact"}
                                    onChange={(e) => {
                                      setSelectedLeads(
                                        selectedLeads.map((sl) =>
                                          sl.id === lead.id
                                            ? { ...sl, role: e.target.value }
                                            : sl,
                                        ),
                                      );
                                    }}
                                    className="rounded border border-zinc-600 bg-zinc-800 px-2 py-1 text-xs text-white focus:border-emerald-500 focus:outline-none">
                                    <option value="contact">Contact</option>
                                    <option value="decision_maker">
                                      Decision Maker
                                    </option>
                                    <option value="influencer">
                                      Influencer
                                    </option>
                                    <option value="champion">Champion</option>
                                    <option value="gatekeeper">
                                      Gatekeeper
                                    </option>
                                  </select>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedLeads(
                                        selectedLeads.map((sl) =>
                                          sl.id === lead.id
                                            ? {
                                                ...sl,
                                                is_primary: !sl.is_primary,
                                              }
                                            : sl,
                                        ),
                                      );
                                    }}
                                    className={`rounded px-2 py-1 text-xs ${
                                      selectedLead?.is_primary
                                        ? "bg-emerald-600 text-white"
                                        : "bg-zinc-700 text-zinc-300 hover:bg-zinc-600"
                                    }`}>
                                    Primary
                                  </button>
                                </div>
                              )}
                            </div>
                          );
                        })
                      ) : (
                        <div className="py-4 text-center text-sm text-zinc-500">
                          No leads found for this account
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex gap-3">
                <button
                  onClick={() => {
                    setIsEditOpportunityModalOpen(false);
                    setEditingOpportunity(null);
                  }}
                  className="flex-1 rounded-lg border border-zinc-600 bg-transparent px-4 py-2 text-zinc-300 hover:bg-zinc-800">
                  Cancel
                </button>
                <button
                  onClick={handleSaveOpportunity}
                  disabled={
                    !editOpportunityName.trim() ||
                    !editOpportunityStage ||
                    !editOpportunityAccountId ||
                    editOpportunityMutation.isPending ||
                    updateOpportunityLeadsMutation.isPending
                  }
                  className="flex-1 rounded-lg bg-emerald-600 px-4 py-2 text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
                  {editOpportunityMutation.isPending ||
                  updateOpportunityLeadsMutation.isPending ? (
                    <div className="flex items-center justify-center gap-2">
                      <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                      Saving...
                    </div>
                  ) : (
                    "Save Changes"
                  )}
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Stage Management Modal */}
        {isStageModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Manage Opportunity Stages
                  </h2>
                  <button
                    onClick={() => setIsStageModalOpen(false)}
                    className="text-zinc-400 transition-colors hover:text-white">
                    <X className="h-5 w-5" />
                  </button>
                </div>

                {/* Add New Stage */}
                <div className="mb-6 rounded-lg border border-zinc-600 bg-zinc-900/50 p-4">
                  <h3 className="mb-4 text-lg font-medium text-white">
                    Add New Stage
                  </h3>
                  {stageError && (
                    <div className="mb-4 rounded-lg border border-red-500/20 bg-red-500/10 p-3">
                      <p className="text-sm text-red-400">{stageError}</p>
                    </div>
                  )}
                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div className="md:col-span-2">
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Stage Name
                      </label>
                      <input
                        type="text"
                        value={newStageName}
                        onChange={(e) => {
                          setNewStageName(e.target.value);
                          if (stageError) {
                            setStageError("");
                          }
                        }}
                        placeholder="Enter stage name"
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Probability (%)
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={newStageProbability}
                        onChange={(e) =>
                          setNewStageProbability(parseInt(e.target.value) || 0)
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>
                  <button
                    onClick={handleCreateStage}
                    disabled={
                      !newStageName.trim() || createStageMutation.isPending
                    }
                    className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-800">
                    {createStageMutation.isPending ? (
                      <Spinner size="sm" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                    {createStageMutation.isPending
                      ? "Creating..."
                      : "Add Stage"}
                  </button>
                </div>

                {/* Existing Stages */}
                <div>
                  <h3 className="mb-4 text-lg font-medium text-white">
                    Existing Stages
                  </h3>
                  <div className="space-y-2">
                    {stages.map((stage) => (
                      <div
                        key={stage.id}
                        className="flex items-center gap-3 rounded-lg border border-zinc-600 bg-zinc-900/30 p-3">
                        <GripVertical className="h-4 w-4 cursor-move text-zinc-400" />

                        {editingStage?.id === stage.id ? (
                          <>
                            <input
                              type="text"
                              value={editingStage.name}
                              onChange={(e) =>
                                setEditingStage({
                                  ...editingStage,
                                  name: e.target.value,
                                })
                              }
                              className="flex-1 rounded border border-zinc-600 bg-zinc-700 px-2 py-1 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                            <input
                              type="number"
                              min="0"
                              max="100"
                              value={editingStage.probability}
                              onChange={(e) =>
                                setEditingStage({
                                  ...editingStage,
                                  probability: parseInt(e.target.value) || 0,
                                })
                              }
                              className="w-20 rounded border border-zinc-600 bg-zinc-700 px-2 py-1 text-sm text-white focus:outline-none focus:ring-1 focus:ring-emerald-500"
                            />
                            <button
                              onClick={() => handleUpdateStage(editingStage)}
                              disabled={updateStageMutation.isPending}
                              className="text-emerald-400 hover:text-emerald-300 disabled:opacity-50">
                              <Save className="h-4 w-4" />
                            </button>
                            <button
                              onClick={() => setEditingStage(null)}
                              className="text-zinc-400 hover:text-white">
                              <X className="h-4 w-4" />
                            </button>
                          </>
                        ) : (
                          <>
                            <div className="flex-1">
                              <span className="font-medium text-white">
                                {stage.name}
                              </span>
                              <span className="ml-2 text-sm text-zinc-400">
                                ({stage.probability}%)
                              </span>
                            </div>
                            <button
                              onClick={() => setEditingStage(stage)}
                              className="text-zinc-400 hover:text-white">
                              <Edit3 className="h-4 w-4" />
                            </button>
                            {!stage.is_closed_won && !stage.is_closed_lost && (
                              <button
                                onClick={() => handleDeleteStage(stage)}
                                disabled={deleteStageMutation.isPending}
                                className="text-red-400 hover:text-red-300 disabled:opacity-50">
                                <Trash2 className="h-4 w-4" />
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Delete Stage Confirmation Modal */}
        {isDeleteModalOpen && stageToDelete && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-lg border border-zinc-700 bg-zinc-800 p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Delete Stage: {stageToDelete.name}
                </h3>
                <button
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setStageToDelete(null);
                    setTargetStageForOpportunities("");
                  }}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {(() => {
                const opportunitiesInStage =
                  opportunitiesByStage[stageToDelete.name] || [];
                const hasOpportunities = opportunitiesInStage.length > 0;
                const availableStages = stages.filter(
                  (s) => s.id !== stageToDelete.id,
                );

                return (
                  <div className="space-y-4">
                    {hasOpportunities ? (
                      <>
                        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3">
                          <p className="text-sm text-amber-400">
                            <strong>Warning:</strong> This stage contains{" "}
                            {opportunitiesInStage.length} opportunity
                            {opportunitiesInStage.length !== 1 ? "ies" : "y"}.
                          </p>
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium text-zinc-300">
                            Move opportunities to: *
                          </label>
                          <select
                            value={targetStageForOpportunities}
                            onChange={(e) =>
                              setTargetStageForOpportunities(e.target.value)
                            }
                            className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none">
                            <option value="">Select a stage...</option>
                            {availableStages.map((stage) => (
                              <option key={stage.id} value={stage.name}>
                                {stage.name} ({stage.probability}%)
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="rounded-lg bg-zinc-900/50 p-3">
                          <p className="text-xs text-zinc-400">
                            The following opportunities will be moved:
                          </p>
                          <ul className="mt-2 space-y-1">
                            {opportunitiesInStage.slice(0, 3).map((opp) => (
                              <li
                                key={opp.id}
                                className="text-xs text-zinc-300">
                                • {opp.name}
                              </li>
                            ))}
                            {opportunitiesInStage.length > 3 && (
                              <li className="text-xs text-zinc-500">
                                ... and {opportunitiesInStage.length - 3} more
                              </li>
                            )}
                          </ul>
                        </div>
                      </>
                    ) : (
                      <div className="rounded-lg border border-green-500/20 bg-green-500/10 p-3">
                        <p className="text-sm text-green-400">
                          This stage is empty and can be safely deleted.
                        </p>
                      </div>
                    )}

                    <div className="flex gap-3 pt-4">
                      <button
                        onClick={() => {
                          setIsDeleteModalOpen(false);
                          setStageToDelete(null);
                          setTargetStageForOpportunities("");
                        }}
                        className="flex-1 rounded-lg bg-zinc-700 px-4 py-2 text-zinc-400 transition-colors hover:bg-zinc-600">
                        Cancel
                      </button>
                      <button
                        onClick={confirmDeleteStage}
                        disabled={
                          deleteStageMutation.isPending ||
                          (hasOpportunities && !targetStageForOpportunities)
                        }
                        className="flex-1 rounded-lg bg-red-600 px-4 py-2 text-white transition-colors hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50">
                        {deleteStageMutation.isPending ? (
                          <div className="flex items-center justify-center gap-2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/20 border-t-white" />
                            Deleting...
                          </div>
                        ) : (
                          "Delete Stage"
                        )}
                      </button>
                    </div>
                  </div>
                );
              })()}
            </div>
          </div>
        )}

        {/* Opportunity Creation Modal */}
        {isOpportunityModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
            <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-900 p-6 shadow-xl">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Create New Opportunity
                </h3>
                <button
                  onClick={() => setIsOpportunityModalOpen(false)}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="space-y-4">
                {/* Opportunity Name */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Opportunity Name *
                  </label>
                  <input
                    type="text"
                    value={newOpportunityName}
                    onChange={(e) => setNewOpportunityName(e.target.value)}
                    placeholder="Enter opportunity name..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Account */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Account *
                  </label>
                  <select
                    value={newOpportunityAccountId}
                    onChange={(e) => setNewOpportunityAccountId(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none">
                    <option value="">Select an account...</option>
                    {(accountsData?.accounts || []).map((account) => (
                      <option key={account.id} value={account.id}>
                        {account.name} {account.domain && `(${account.domain})`}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Stage */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Stage *
                  </label>
                  <select
                    value={newOpportunityStage}
                    onChange={(e) => setNewOpportunityStage(e.target.value)}
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none">
                    <option value="">Select a stage...</option>
                    {stages.map((stage) => (
                      <option key={stage.id} value={stage.name}>
                        {stage.name} ({stage.probability}%)
                      </option>
                    ))}
                  </select>
                </div>

                {/* Amount */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Deal Amount
                  </label>
                  <input
                    type="number"
                    value={newOpportunityAmount || ""}
                    onChange={(e) =>
                      setNewOpportunityAmount(
                        e.target.value ? Number(e.target.value) : undefined,
                      )
                    }
                    placeholder="Enter amount..."
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Expected Close Date */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Expected Close Date
                  </label>
                  <input
                    type="date"
                    value={newOpportunityExpectedCloseDate}
                    onChange={(e) =>
                      setNewOpportunityExpectedCloseDate(e.target.value)
                    }
                    className="w-full rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white focus:border-emerald-500 focus:outline-none"
                  />
                </div>

                {/* Description */}
                <div>
                  <label className="mb-2 block text-sm font-medium text-zinc-300">
                    Description
                  </label>
                  <textarea
                    value={newOpportunityDescription}
                    onChange={(e) =>
                      setNewOpportunityDescription(e.target.value)
                    }
                    placeholder="Enter description..."
                    rows={3}
                    className="w-full resize-none rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-white placeholder:text-zinc-500 focus:border-emerald-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="mt-6 flex justify-end gap-3">
                <button
                  onClick={() => setIsOpportunityModalOpen(false)}
                  className="rounded-lg border border-zinc-700 bg-zinc-800 px-4 py-2 text-sm text-white hover:bg-zinc-700">
                  Cancel
                </button>
                <button
                  onClick={handleCreateOpportunity}
                  disabled={
                    !newOpportunityName.trim() ||
                    !newOpportunityStage ||
                    !newOpportunityAccountId ||
                    createOpportunityMutation.isPending
                  }
                  className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50">
                  {createOpportunityMutation.isPending ? (
                    <>
                      <Spinner size="sm" />
                      Creating...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" />
                      Create Opportunity
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

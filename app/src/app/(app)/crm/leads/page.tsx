"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CrmHeader } from "@/client/components/common/CrmHeader";
// Removed DataTable import - using custom table now
import {
  Search,
  Plus,
  Trash2,
  X,
  Eye,
  ExternalLink,
  Edit,
  MoreHorizontal,
  Settings,
} from "lucide-react";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Avatar, AvatarFallback } from "@/client/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/client/components/ui/dropdown-menu";
import { useRouter } from "next/navigation";
import { useColumnPreferences } from "@/client/hooks/useColumnPreferences";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import apiClient from "@/client/services/api";
import { Spinner } from "@/client/components/ui/spinner";
import { useDebounce } from "use-debounce";
import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Form, Formik } from "formik";
import { Input } from "@/client/components/forms/components/Input";
import { Select } from "@/client/components/forms/components/Select";

const addLeadSchema = z.object({
  firstName: z
    .string()
    .min(1, { message: "First Name is required" })
    .optional(),
  lastName: z.string().min(1, { message: "Last Name is required" }).optional(),
  email: z
    .string()
    .email({ message: "Invalid email address" })
    .min(1, { message: "Email is required" }),
  jobTitle: z.string().min(1, { message: "Job Title is required" }).optional(),
  phoneNumber: z
    .string()
    .regex(/^\+?[\d\s-]{10,15}$/, { message: "Invalid phone number format" })
    .optional(),
  linkedinURL: z
    .string()
    .url({ message: "Invalid URL format" })
    .refine((val) => val.includes("linkedin.com"), {
      message: "Must be a LinkedIn URL",
    })
    .optional(),
  leadStatus: z
    .enum(
      [
        "new",
        "contacted",
        "qualified",
        "proposal",
        "negotiation",
        "closed-won",
        "closed-lost",
        "nurturing",
      ],
      {
        errorMap: () => ({ message: "Invalid lead status" }),
      },
    )
    .default("new"),
  leadSource: z
    .string()
    .min(1, { message: "Lead Source is required" })
    .optional(),
  owner: z.string().min(1, { message: "Owner is required" }).optional(),
});

export type AddFormValues = z.infer<typeof addLeadSchema>;
const addLeadValidationSchema = toFormikValidationSchema(addLeadSchema);

interface Lead {
  id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  company_name: string;
  company_domain: string | null;
  company_industry: string | null;
  title: string | null;
  department: string | null;
  phone_number: string | null;
  mobile_number: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  lead_status: string | null;
  lead_score: number | null;
  lead_source: string | null;
  location: string | null;
  timezone: string | null;
  tags: string[];
  sources: string[];
  custom_fields: Record<string, unknown>;
  is_from_campaign: boolean;
  campaign_names: string[];
  owner_name: string | null;
  owner: string | null;
  created_at: string;
  updated_at: string;
}

interface LeadsResponse {
  leads: Lead[];
  total: number;
  page: number;
  pageSize: number;
}

interface CrmUser {
  id: string;
  display_name: string;
  job_title: string | null;
  user_id: string;
}

const leadsApi = {
  list: (page = 1, pageSize = 25, search = "") => ({
    queryKey: ["leads", page, pageSize, search],
    queryFn: async (): Promise<LeadsResponse> => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(search && { search }),
      });
      return apiClient.get(`/crm/leads?${params}`);
    },
  }),

  update: {
    mutationFn: async ({
      leadId,
      data,
    }: {
      leadId: string;
      data: Partial<Lead>;
    }) => {
      return apiClient.put(`/crm/leads/${leadId}`, data);
    },
  },

  create: {
    mutationFn: async (leadData: Partial<Lead>) => {
      return apiClient.post(`/crm/leads`, leadData);
    },
  },

  delete: {
    mutationFn: async ({ leadIds }: { leadIds: string[] }) => {
      return apiClient.patch(`/crm/leads`, { leadIds });
    },
  },

  deleteOne: {
    mutationFn: async (leadId: string) => {
      return apiClient.delete(`/crm/leads/${leadId}`);
    },
  },
};

const crmUsersApi = {
  list: () => ({
    queryKey: ["crm-users"],
    queryFn: async (): Promise<CrmUser[]> => {
      return apiClient.get(`/crm/crm-users`);
    },
  }),
};

export default function LeadsPage() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25); // Changed from 20 to 25
  const [search, setSearch] = useState("");
  const [debouncedSearch] = useDebounce(search, 1000);
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingLead, setEditingLead] = useState<Lead | null>(null);
  const [_newLead, setNewLead] = useState({
    first_name: "",
    last_name: "",
    full_name: "",
    email: "",
    job_title: "",
    phone_number: "",
    linkedin_url: "",
    lead_status: "new",
    lead_source: "",
    owner: "",
  });

  // Get current workspace and column preferences
  const { data: currentWorkspace } = useQuery(workspaceApi.current);
  const {
    columnSettings,
    updateColumnSettings,
    isLoading: isPreferencesLoading,
  } = useColumnPreferences(currentWorkspace?.id || "", "crm_leads");

  // Extract actual column visibility settings with fallback defaults
  const defaultColumnVisibility = {
    select: true,
    email: true,
    first_name: false,
    last_name: false,
    full_name: true,
    company_name: true,
    company_domain: false,
    company_industry: false,
    title: true,
    department: false,
    phone_number: true,
    mobile_number: false,
    linkedin_url: true,
    twitter_handle: false,
    lead_status: true,
    lead_score: true,
    lead_source: true,
    location: true,
    timezone: false,
    tags: false,
    sources: false,
    campaign: false,
    owner_name: true,
    created_at: true,
    updated_at: false,
    actions: true,
  };

  // Local state for optimistic updates
  const [localColumnVisibility, setLocalColumnVisibility] = useState<{
    [key: string]: boolean;
  }>({});

  // Use local state if available, otherwise use preferences, otherwise use defaults
  const columnVisibility =
    Object.keys(localColumnVisibility).length > 0
      ? localColumnVisibility
      : Object.keys(columnSettings).length > 0
        ? columnSettings
        : defaultColumnVisibility;

  // Function to update individual column
  const handleColumnToggle = async (key: string, checked: boolean) => {
    const newSettings = {
      ...columnVisibility,
      [key]: checked,
    };

    // Update local state immediately for optimistic UI update
    setLocalColumnVisibility(newSettings);

    try {
      await updateColumnSettings(newSettings);
      // Clear local state after successful update
      setLocalColumnVisibility({});
    } catch (_error) {
      // Revert local state on error - could show toast notification instead
      setLocalColumnVisibility({});
    }
  };

  const queryClient = useQueryClient();
  const router = useRouter();

  const { data: leadsData, isLoading } = useQuery(
    leadsApi.list(page, pageSize, debouncedSearch),
  );
  const { data: crmUsers } = useQuery(crmUsersApi.list());

  // Reset page to 1 when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const addLeadMutation = useMutation({
    ...leadsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setShowAddModal(false);
      setNewLead({
        first_name: "",
        last_name: "",
        full_name: "",
        email: "",
        job_title: "",
        phone_number: "",
        linkedin_url: "",
        lead_status: "new",
        lead_source: "",
        owner: "",
      });
    },
  });

  const updateLeadMutation = useMutation({
    ...leadsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setShowEditModal(false);
      setEditingLead(null);
    },
  });

  const deleteLeadsMutation = useMutation({
    ...leadsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
      setSelectedLeads([]);
      setPage(1); // Reset to first page after bulk delete
    },
  });

  const deleteMutation = useMutation({
    ...leadsApi.deleteOne,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["leads"] });
    },
  });

  const handleEditLead = (lead: Lead) => {
    setEditingLead(lead);
    setShowEditModal(true);
  };

  const _handleUpdateLead = () => {
    if (!editingLead) {
      return;
    }

    updateLeadMutation.mutate({
      leadId: editingLead.id,
      data: {
        first_name: editingLead.first_name,
        last_name: editingLead.last_name,
        email: editingLead.email,
        title: editingLead.title,
        phone_number: editingLead.phone_number,
        linkedin_url: editingLead.linkedin_url,
        lead_status: editingLead.lead_status,
        lead_score: editingLead.lead_score,
        lead_source: editingLead.lead_source,
        owner: editingLead.owner,
      },
    });
  };

  const handleDeleteLead = (id: string) => {
    if (confirm("Are you sure you want to delete this lead?")) {
      deleteMutation.mutate(id);
    }
  };

  const handleBulkDelete = () => {
    if (selectedLeads.length === 0) {
      return;
    }

    if (
      confirm(
        `Are you sure you want to delete ${selectedLeads.length} lead${selectedLeads.length > 1 ? "s" : ""}?`,
      )
    ) {
      deleteLeadsMutation.mutate({ leadIds: selectedLeads });
    }
  };

  const handleRowClick = (lead: Lead) => {
    router.push(`/crm/leads/${lead.id}`);
  };

  const getLeadStatusBadge = (status: string | null) => {
    const statusConfig = {
      new: {
        label: "New",
        variant: "default" as const,
        className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      },
      contacted: {
        label: "Contacted",
        variant: "secondary" as const,
        className: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
      },
      qualified: {
        label: "Qualified",
        variant: "default" as const,
        className: "bg-green-500/20 text-green-400 border-green-500/30",
      },
      proposal: {
        label: "Proposal",
        variant: "outline" as const,
        className: "bg-purple-500/20 text-purple-400 border-purple-500/30",
      },
      negotiation: {
        label: "Negotiation",
        variant: "outline" as const,
        className: "bg-orange-500/20 text-orange-400 border-orange-500/30",
      },
      "closed-won": {
        label: "Closed Won",
        variant: "default" as const,
        className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      },
      "closed-lost": {
        label: "Closed Lost",
        variant: "destructive" as const,
        className: "bg-red-500/20 text-red-400 border-red-500/30",
      },
      nurturing: {
        label: "Nurturing",
        variant: "secondary" as const,
        className: "bg-zinc-500/20 text-zinc-400 border-zinc-500/30",
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] || statusConfig.new;
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const getLeadScoreBadge = (score: number | null) => {
    if (score === null) {
      return <span className="text-zinc-400">—</span>;
    }

    const className =
      score >= 80
        ? "bg-green-500/20 text-green-400"
        : score >= 60
          ? "bg-yellow-500/20 text-yellow-400"
          : "bg-red-500/20 text-red-400";

    return <Badge className={className}>{score}</Badge>;
  };

  const getInitials = (
    firstName: string | null,
    lastName: string | null,
    email: string,
  ) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    return email[0].toUpperCase();
  };

  const leads = leadsData?.leads || [];

  // Removed allColumns definition - using custom table now

  if (isPreferencesLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const leadSourceOptions = [
    { value: "", label: "Select source" },
    { value: "website", label: "Website" },
    { value: "referral", label: "Referral" },
    { value: "social-media", label: "Social Media" },
    { value: "email-campaign", label: "Email Campaign" },
    { value: "cold-outreach", label: "Cold Outreach" },
    { value: "event", label: "Event" },
    { value: "partner", label: "Partner" },
    { value: "advertisement", label: "Advertisement" },
    { value: "direct", label: "Direct" },
    { value: "other", label: "Other" },
  ];

  const leadStatusOptions = [
    { value: "new", label: "New" },
    { value: "contacted", label: "Contacted" },
    { value: "qualified", label: "Qualified" },
    { value: "proposal", label: "Proposal" },
    { value: "negotiation", label: "Negotiation" },
    { value: "closed-won", label: "Closed Won" },
    { value: "closed-lost", label: "Closed Lost" },
    { value: "nurturing", label: "Nurturing" },
  ];

  const ownerOptions = [
    { value: "", label: "Select owner" },
    ...(crmUsers?.map((user) => ({
      value: user.id,
      label: user.display_name,
    })) || []),
  ];

  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      {/* Header Section */}
      <div className="border-b border-zinc-800/50 bg-zinc-900/20 px-6 py-6">
        <div className="max-w-full overflow-hidden">
          <CrmHeader
            title="Leads"
            subtext={`${leadsData?.total || 0} total leads`}
            search={
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-400 transition-all duration-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            }
            actions={
              <div className="flex items-center gap-4">
                {/* Action Buttons */}
                <div className="flex flex-shrink-0 items-center gap-3">
                  {/* Column Visibility Dropdown */}
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <button className="flex items-center gap-2 rounded-lg border border-zinc-600 bg-zinc-700/80 px-3 py-2 text-sm font-medium text-white transition-all duration-200 hover:border-zinc-500 hover:bg-zinc-600 focus:outline-none focus:ring-2 focus:ring-zinc-500/20">
                        <Settings className="h-4 w-4" />
                        Columns
                      </button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent
                      align="end"
                      className="max-h-80 w-48 overflow-y-auto border-zinc-700 bg-zinc-800">
                      {Object.entries(columnVisibility).map(
                        ([key, visible]) => (
                          <DropdownMenuCheckboxItem
                            key={key}
                            checked={Boolean(visible)}
                            onCheckedChange={(checked) =>
                              handleColumnToggle(key, Boolean(checked))
                            }
                            className="text-zinc-300 hover:bg-zinc-700 focus:bg-zinc-700">
                            {key
                              .replace(/_/g, " ")
                              .replace(/\b\w/g, (l) => l.toUpperCase())}
                          </DropdownMenuCheckboxItem>
                        ),
                      )}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <button
                    onClick={() => setShowAddModal(true)}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <Plus className="h-4 w-4" />
                    Add Lead
                  </button>
                </div>
              </div>
            }
          />
        </div>
      </div>

      {/* Content Below Header */}
      <div className="px-6 py-6">
        {/* Bulk Actions Row */}
        {selectedLeads.length > 0 && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
            <span className="text-sm text-zinc-300">
              {selectedLeads.length} lead{selectedLeads.length > 1 ? "s" : ""}{" "}
              selected
            </span>
            <Button
              onClick={handleBulkDelete}
              variant="destructive"
              size="sm"
              disabled={deleteLeadsMutation.isPending}
              className="ml-auto">
              {deleteLeadsMutation.isPending
                ? "Deleting..."
                : "Delete Selected"}
            </Button>
          </div>
        )}

        {/* Lead List */}
        <div className="grid space-y-4">
          <div className="overflow-x-auto rounded border border-zinc-800">
            <table
              className="min-w-max divide-y divide-zinc-800"
              style={{ width: "max-content" }}>
              {/* Table Header */}
              <thead className="bg-gradient-to-b from-[rgba(30,30,35,0.8)] to-[rgba(20,20,25,0.9)]">
                <tr>
                  {columnVisibility.select && (
                    <th className="min-w-[50px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Select
                    </th>
                  )}
                  {columnVisibility.email && (
                    <th className="min-w-[200px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Email
                    </th>
                  )}
                  {columnVisibility.first_name && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      First Name
                    </th>
                  )}
                  {columnVisibility.last_name && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Last Name
                    </th>
                  )}
                  {columnVisibility.full_name && (
                    <th className="min-w-[200px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Full Name
                    </th>
                  )}
                  {columnVisibility.company_name && (
                    <th className="min-w-[200px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Company Name
                    </th>
                  )}
                  {columnVisibility.company_domain && (
                    <th className="min-w-[180px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Company Domain
                    </th>
                  )}
                  {columnVisibility.company_industry && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Industry
                    </th>
                  )}
                  {columnVisibility.title && (
                    <th className="min-w-[180px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Job Title
                    </th>
                  )}
                  {columnVisibility.department && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Department
                    </th>
                  )}
                  {columnVisibility.phone_number && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Phone
                    </th>
                  )}
                  {columnVisibility.mobile_number && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Mobile
                    </th>
                  )}
                  {columnVisibility.linkedin_url && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      LinkedIn
                    </th>
                  )}
                  {columnVisibility.twitter_handle && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Twitter
                    </th>
                  )}
                  {columnVisibility.lead_status && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Status
                    </th>
                  )}
                  {columnVisibility.lead_score && (
                    <th className="min-w-[100px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Score
                    </th>
                  )}
                  {columnVisibility.lead_source && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Source
                    </th>
                  )}
                  {columnVisibility.location && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Location
                    </th>
                  )}
                  {columnVisibility.timezone && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Timezone
                    </th>
                  )}
                  {columnVisibility.tags && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Tags
                    </th>
                  )}
                  {columnVisibility.sources && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Sources
                    </th>
                  )}
                  {columnVisibility.campaign && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Campaign
                    </th>
                  )}
                  {columnVisibility.owner_name && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Owner
                    </th>
                  )}
                  {columnVisibility.created_at && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Created
                    </th>
                  )}
                  {columnVisibility.updated_at && (
                    <th className="min-w-[120px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Updated
                    </th>
                  )}
                  {columnVisibility.actions && (
                    <th className="min-w-[100px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Actions
                    </th>
                  )}
                </tr>
              </thead>

              {/* Table Body */}
              {isLoading ? (
                <tbody>
                  <tr>
                    <td
                      colSpan={
                        Object.values(columnVisibility).filter(Boolean).length
                      }
                      className="relative px-0 py-8 text-center">
                      <div className="flex h-64 items-center justify-center bg-transparent">
                        <Spinner size="lg" />
                      </div>
                    </td>
                  </tr>
                </tbody>
              ) : (
                <tbody className="divide-y divide-zinc-800">
                  {leads.length === 0 ? (
                    <tr>
                      <td
                        colSpan={
                          Object.values(columnVisibility).filter(Boolean).length
                        }
                        className="px-4 py-8 text-center text-zinc-400">
                        No leads found
                      </td>
                    </tr>
                  ) : (
                    leads.map((lead) => (
                      <tr
                        key={lead.id}
                        className="cursor-pointer hover:bg-[#3c3c461a]"
                        onClick={() => handleRowClick(lead)}>
                        {/* Select */}
                        {columnVisibility.select && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <input
                              type="checkbox"
                              checked={selectedLeads.includes(lead.id)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation();
                                if (e.target.checked) {
                                  setSelectedLeads([...selectedLeads, lead.id]);
                                } else {
                                  setSelectedLeads(
                                    selectedLeads.filter(
                                      (id) => id !== lead.id,
                                    ),
                                  );
                                }
                              }}
                              className="rounded border-zinc-600 bg-zinc-800 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                        )}

                        {/* Email */}
                        {columnVisibility.email && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.email}
                          </td>
                        )}

                        {/* First Name */}
                        {columnVisibility.first_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.first_name || "—"}
                          </td>
                        )}

                        {/* Last Name */}
                        {columnVisibility.last_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.last_name || "—"}
                          </td>
                        )}

                        {/* Full Name */}
                        {columnVisibility.full_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <div className="flex items-center space-x-3">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback className="bg-blue-600 text-xs text-white">
                                  {getInitials(
                                    lead.first_name,
                                    lead.last_name,
                                    lead.email,
                                  )}
                                </AvatarFallback>
                              </Avatar>
                              <span className="font-medium text-white">
                                {lead.full_name || "Unnamed"}
                              </span>
                            </div>
                          </td>
                        )}

                        {/* Company Name */}
                        {columnVisibility.company_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <div className="font-medium text-white">
                              {lead.company_name}
                            </div>
                          </td>
                        )}

                        {/* Company Domain */}
                        {columnVisibility.company_domain && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.company_domain || "—"}
                          </td>
                        )}

                        {/* Company Industry */}
                        {columnVisibility.company_industry && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.company_industry || "—"}
                          </td>
                        )}

                        {/* Job Title */}
                        {columnVisibility.title && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.title || "—"}
                          </td>
                        )}

                        {/* Department */}
                        {columnVisibility.department && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.department || "—"}
                          </td>
                        )}

                        {/* Phone */}
                        {columnVisibility.phone_number && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.phone_number || "—"}
                          </td>
                        )}

                        {/* Mobile */}
                        {columnVisibility.mobile_number && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.mobile_number || "—"}
                          </td>
                        )}

                        {/* LinkedIn */}
                        {columnVisibility.linkedin_url && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.linkedin_url ? (
                              <a
                                href={lead.linkedin_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                                onClick={(e) => e.stopPropagation()}>
                                <ExternalLink className="h-3 w-3" />
                                LinkedIn
                              </a>
                            ) : (
                              <span className="text-zinc-400">—</span>
                            )}
                          </td>
                        )}

                        {/* Twitter */}
                        {columnVisibility.twitter_handle && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.twitter_handle || "—"}
                          </td>
                        )}

                        {/* Status */}
                        {columnVisibility.lead_status && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {getLeadStatusBadge(lead.lead_status)}
                          </td>
                        )}

                        {/* Score */}
                        {columnVisibility.lead_score && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {getLeadScoreBadge(lead.lead_score)}
                          </td>
                        )}

                        {/* Source */}
                        {columnVisibility.lead_source && (
                          <td className="px-4 py-3 text-sm capitalize text-zinc-300">
                            {lead.lead_source || "—"}
                          </td>
                        )}

                        {/* Location */}
                        {columnVisibility.location && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.location || "—"}
                          </td>
                        )}

                        {/* Timezone */}
                        {columnVisibility.timezone && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.timezone || "—"}
                          </td>
                        )}

                        {/* Tags */}
                        {columnVisibility.tags && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.tags && lead.tags.length > 0
                              ? lead.tags.join(", ")
                              : "—"}
                          </td>
                        )}

                        {/* Sources */}
                        {columnVisibility.sources && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.sources && lead.sources.length > 0
                              ? lead.sources.join(", ")
                              : "—"}
                          </td>
                        )}

                        {/* Campaign */}
                        {columnVisibility.campaign && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.is_from_campaign ? "Yes" : "No"}
                          </td>
                        )}

                        {/* Owner */}
                        {columnVisibility.owner_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {lead.owner_name || "—"}
                          </td>
                        )}

                        {/* Created */}
                        {columnVisibility.created_at && (
                          <td className="px-4 py-3 text-sm text-zinc-400">
                            {new Date(lead.created_at).toLocaleDateString()}
                          </td>
                        )}

                        {/* Updated */}
                        {columnVisibility.updated_at && (
                          <td className="px-4 py-3 text-sm text-zinc-400">
                            {lead.updated_at
                              ? new Date(lead.updated_at).toLocaleDateString()
                              : "—"}
                          </td>
                        )}

                        {/* Actions */}
                        {columnVisibility.actions && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="text-zinc-400 hover:text-white"
                                  onClick={(e) => e.stopPropagation()}>
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent
                                align="end"
                                className="border-zinc-700 bg-zinc-800">
                                <DropdownMenuItem
                                  onClick={() => handleRowClick(lead)}
                                  className="text-zinc-300 hover:bg-zinc-700 focus:bg-zinc-700">
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleEditLead(lead)}
                                  className="text-zinc-300 hover:bg-zinc-700 focus:bg-zinc-700">
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleDeleteLead(lead.id)}
                                  className="text-red-400 hover:bg-zinc-700 focus:bg-zinc-700">
                                  <Trash2 className="mr-2 h-4 w-4" />
                                  Delete
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </td>
                        )}
                      </tr>
                    ))
                  )}
                </tbody>
              )}
            </table>
          </div>

          {/* Pagination Controls - Always Visible */}
          {leadsData && leadsData.total > 0 && (
            <div className="flex items-center justify-between border-t border-zinc-800 px-2 pt-4">
              <div className="text-sm text-zinc-400">
                Showing {(page - 1) * pageSize + 1} to{" "}
                {Math.min(page * pageSize, leadsData.total)} of{" "}
                {leadsData.total} leads
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page - 1)}
                  disabled={page === 1}
                  className="border-zinc-600 text-zinc-300 hover:bg-zinc-700">
                  Previous
                </Button>
                <div className="flex items-center gap-1">
                  {Array.from(
                    {
                      length: Math.min(
                        5,
                        Math.ceil(leadsData.total / pageSize),
                      ),
                    },
                    (_, i) => {
                      const pageNum = Math.max(1, page - 2) + i;
                      if (pageNum > Math.ceil(leadsData.total / pageSize)) {
                        return null;
                      }
                      return (
                        <Button
                          key={pageNum}
                          variant={pageNum === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setPage(pageNum)}
                          className={
                            pageNum === page
                              ? ""
                              : "border-zinc-600 text-zinc-300 hover:bg-zinc-700"
                          }>
                          {pageNum}
                        </Button>
                      );
                    },
                  )}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setPage(page + 1)}
                  disabled={page >= Math.ceil(leadsData.total / pageSize)}
                  className="border-zinc-600 text-zinc-300 hover:bg-zinc-700">
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Add Lead Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-xl border border-zinc-800/50 bg-[#1C1C1E] shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/50 p-6 pb-4">
                <h3 className="text-xl font-semibold text-white">
                  Add New Lead
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800/50 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form */}
              <div className="p-6 pt-4">
                <Formik
                  initialValues={{
                    firstName: "",
                    lastName: "",
                    email: "",
                    jobTitle: "",
                    phoneNumber: "",
                    linkedinURL: "",
                    leadStatus: "new",
                    leadSource: "",
                    owner: "",
                  }}
                  validationSchema={addLeadValidationSchema}
                  onSubmit={(values, { setSubmitting, resetForm }) => {
                    // Filter out empty strings and only send fields with actual values
                    const payload = {
                      first_name: values.firstName || undefined,
                      last_name: values.lastName || undefined,
                      email: values.email,
                      title: values.jobTitle || undefined,
                      phone_number: values.phoneNumber || undefined,
                      linkedin_url: values.linkedinURL || undefined,
                      lead_status: values.leadStatus || undefined,
                      lead_source: values.leadSource || undefined,
                      owner: values.owner || undefined,
                    };

                    // Remove undefined values
                    const cleanPayload = Object.fromEntries(
                      Object.entries(payload).filter(
                        ([_, value]) => value !== undefined,
                      ),
                    );

                    addLeadMutation.mutate(cleanPayload, {
                      onSuccess: () => {
                        setShowAddModal(false);
                        resetForm();
                        setSubmitting(false);
                      },
                      onError: () => {
                        setSubmitting(false);
                      },
                    });
                  }}>
                  {({ isSubmitting, setFieldValue, values }) => (
                    <Form className="space-y-5">
                      {/* Name Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="firstName"
                            label="First Name"
                            type="text"
                            placeholder="John"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Input
                            name="lastName"
                            label="Last Name"
                            type="text"
                            placeholder="Doe"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <Input
                          name="email"
                          label="Email"
                          type="email"
                          className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          placeholder="john@company.com"
                          required
                        />
                      </div>

                      {/* Job Title & Phone */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="jobTitle"
                            label="Job Title"
                            type="text"
                            placeholder="Software Engineer"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Input
                            name="phoneNumber"
                            label="Phone Number"
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* LinkedIn URL */}
                      <div>
                        <Input
                          name="linkedinURL"
                          label="LinkedIn URL"
                          type="url"
                          placeholder="https://linkedin.com/in/johndoe"
                          className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Status & Source */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Select
                            name="leadStatus"
                            label="Lead Status"
                            options={leadStatusOptions}
                            onChange={(selected: { value: string | null }) => {
                              setFieldValue(
                                "leadStatus",
                                selected ? selected.value : "new",
                              );
                            }}
                            value={leadStatusOptions.find(
                              (option) => option.value === values.leadStatus,
                            )}
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Select
                            name="leadSource"
                            label="Lead Source"
                            options={leadSourceOptions}
                            placeholder="Select source"
                            onChange={(selected: { value: string }) => {
                              setFieldValue(
                                "leadSource",
                                selected ? selected.value : "",
                              );
                            }}
                            value={leadSourceOptions.find(
                              (option) => option.value === values.leadSource,
                            )}
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Owner */}
                      <div>
                        <Select
                          name="owner"
                          label="Owner"
                          options={ownerOptions}
                          placeholder="Select owner"
                          onChange={(selected: { value: string }) => {
                            setFieldValue(
                              "owner",
                              selected ? selected.value : "",
                            );
                          }}
                          value={ownerOptions.find(
                            (option) => option.value === values.owner,
                          )}
                          className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => setShowAddModal(false)}
                          className="h-11 flex-1 rounded-lg border border-zinc-700 text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white">
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="h-11 flex-1 rounded-lg">
                          {isSubmitting ? (
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                              Adding...
                            </div>
                          ) : (
                            "Add Lead"
                          )}
                        </Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        )}

        {/* Edit Lead Modal */}
        {showEditModal && editingLead && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
            <div className="w-full max-w-lg rounded-xl border border-zinc-800/50 bg-[#1C1C1E] shadow-2xl">
              {/* Header */}
              <div className="flex items-center justify-between border-b border-zinc-800/50 p-6 pb-4">
                <h3 className="text-xl font-semibold text-white">Edit Lead</h3>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingLead(null);
                  }}
                  className="rounded-lg p-1.5 text-zinc-400 transition-colors hover:bg-zinc-800/50 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Form */}
              <div className="p-6 pt-4">
                <Formik
                  initialValues={{
                    firstName: editingLead.first_name || "",
                    lastName: editingLead.last_name || "",
                    email: editingLead.email || "",
                    jobTitle: editingLead.title || "",
                    phoneNumber: editingLead.phone_number || "",
                    linkedinURL: editingLead.linkedin_url || "",
                    leadStatus: editingLead.lead_status || "new",
                    leadSource: editingLead.lead_source || "",
                    owner: editingLead.owner || "",
                    leadScore: editingLead.lead_score || "",
                  }}
                  validationSchema={addLeadValidationSchema}
                  onSubmit={(values, { setSubmitting }) => {
                    // Filter out empty strings and only send fields with actual values
                    const payload = {
                      first_name: values.firstName || undefined,
                      last_name: values.lastName || undefined,
                      email: values.email,
                      title: values.jobTitle || undefined,
                      phone_number: values.phoneNumber || undefined,
                      linkedin_url: values.linkedinURL || undefined,
                      lead_status: values.leadStatus || undefined,
                      lead_source: values.leadSource || undefined,
                      owner: values.owner || undefined,
                      lead_score: values.leadScore
                        ? Number(values.leadScore)
                        : undefined,
                    };

                    // Remove undefined values
                    const cleanPayload = Object.fromEntries(
                      Object.entries(payload).filter(
                        ([_, value]) => value !== undefined,
                      ),
                    );

                    updateLeadMutation.mutate(
                      {
                        leadId: editingLead.id,
                        data: cleanPayload,
                      },
                      {
                        onSuccess: () => {
                          setShowEditModal(false);
                          setEditingLead(null);
                          setSubmitting(false);
                        },
                        onError: () => {
                          setSubmitting(false);
                        },
                      },
                    );
                  }}>
                  {({ isSubmitting, setFieldValue, values }) => (
                    <Form className="space-y-5">
                      {/* Name Row */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="firstName"
                            label="First Name"
                            type="text"
                            placeholder="John"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Input
                            name="lastName"
                            label="Last Name"
                            type="text"
                            placeholder="Doe"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Email */}
                      <div>
                        <Input
                          name="email"
                          label="Email"
                          type="email"
                          className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          placeholder="john@company.com"
                          required
                        />
                      </div>

                      {/* Job Title & Phone */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="jobTitle"
                            label="Job Title"
                            type="text"
                            placeholder="Software Engineer"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Input
                            name="phoneNumber"
                            label="Phone Number"
                            type="tel"
                            placeholder="+1 (555) 123-4567"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* LinkedIn URL */}
                      <div>
                        <Input
                          name="linkedinURL"
                          label="LinkedIn URL"
                          type="url"
                          placeholder="https://linkedin.com/in/johndoe"
                          className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                        />
                      </div>

                      {/* Status & Source */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Select
                            name="leadStatus"
                            label="Lead Status"
                            options={leadStatusOptions}
                            onChange={(selected: { value: string }) => {
                              setFieldValue(
                                "leadStatus",
                                selected ? selected.value : "new",
                              );
                            }}
                            value={leadStatusOptions.find(
                              (option) => option.value === values.leadStatus,
                            )}
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Select
                            name="leadSource"
                            label="Lead Source"
                            options={leadSourceOptions}
                            placeholder="Select source"
                            onChange={(selected: { value: string }) => {
                              setFieldValue(
                                "leadSource",
                                selected ? selected.value : "",
                              );
                            }}
                            value={leadSourceOptions.find(
                              (option) => option.value === values.leadSource,
                            )}
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Lead Score & Owner */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <Input
                            name="leadScore"
                            label="Lead Score"
                            type="number"
                            min="0"
                            max="100"
                            placeholder="0-100"
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                        <div>
                          <Select
                            name="owner"
                            label="Owner"
                            options={ownerOptions}
                            placeholder="Select owner"
                            onChange={(selected: { value: string }) => {
                              setFieldValue(
                                "owner",
                                selected ? selected.value : "",
                              );
                            }}
                            value={ownerOptions.find(
                              (option) => option.value === values.owner,
                            )}
                            className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                          />
                        </div>
                      </div>

                      {/* Action Buttons */}
                      <div className="flex gap-3 pt-2">
                        <Button
                          type="button"
                          variant="ghost"
                          onClick={() => {
                            setShowEditModal(false);
                            setEditingLead(null);
                          }}
                          className="h-11 flex-1 rounded-lg border border-zinc-700 text-zinc-300 transition-all hover:bg-zinc-800 hover:text-white">
                          Cancel
                        </Button>
                        <Button
                          type="submit"
                          disabled={isSubmitting}
                          className="h-11 flex-1 rounded-lg bg-blue-600 font-medium text-white transition-all hover:bg-blue-700">
                          {isSubmitting ? (
                            <div className="flex items-center gap-2">
                              <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                              Updating...
                            </div>
                          ) : (
                            "Update Lead"
                          )}
                        </Button>
                      </div>
                    </Form>
                  )}
                </Formik>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

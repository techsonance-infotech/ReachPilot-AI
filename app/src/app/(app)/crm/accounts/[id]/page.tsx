"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useParams, useRouter } from "next/navigation";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import {
  Building2,
  ArrowLeft,
  Mail,
  Phone,
  MapPin,
  ExternalLink,
  Search,
  Filter,
  UserCheck,
  Star,
  Briefcase,
  Hash,
  Eye,
  Edit,
  Loader,
  Trash2,
  Save,
  X,
  Calendar,
  DollarSign,
  Globe,
  Users,
  AlertCircle,
  ArrowRight,
} from "lucide-react";
import apiClient from "@/client/services/api";
import { Card, CardContent } from "@/client/components/ui/card";
import { Avatar, AvatarFallback } from "@/client/components/ui/avatar";
import { Badge } from "@/client/components/ui/badge";
import { Button } from "@/client/components/ui/button";
import { cn } from "@/client/utils/cn";
import { Spinner } from "@/client/components/ui/spinner";

interface Lead {
  id: string;
  email: string;
  first_name?: string;
  last_name?: string;
  full_name?: string;
  job_title?: string;
  department?: string;
  phone_number?: string;
  mobile_number?: string;
  linkedin_url?: string;
  lead_status?: string;
  lead_score?: number;
  lead_source?: string;
  location?: string;
  timezone?: string;
  sources: string[];
  tags: string[];
  custom_fields?: Record<string, unknown>;
  is_from_campaign?: boolean;
  campaign_names?: string[];
  created_at: string;
  updated_at: string;
}

interface Account {
  id: string;
  domain: string;
  company_name: string;
  industry?: string;
  company_size?: string;
  account_status?: string;
  account_type?: string;
  lead_source?: string;
  address_line1?: string;
  address_line2?: string;
  city?: string;
  state?: string;
  country?: string;
  postal_code?: string;
  phone_number?: string;
  website_url?: string;
  description?: string;
  annual_revenue?: number;
  location?: string;
  full_address?: string;
  contact_count: number;
  sources: string[];
  created_at: string;
  updated_at: string;
}

interface AccountWithLeadsResponse {
  account: Account;
  leads: Lead[];
  total: number;
  page: number;
  pageSize: number;
}

interface AccountDetails {
  id: string;
  domain: string;
  company_name: string;
  industry: string | null;
  company_size: string | null;
  account_status: string | null;
  account_type: string | null;
  lead_source: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  phone_number: string | null;
  website_url: string | null;
  description: string | null;
  annual_revenue: number | null;
  location: string | null;
  full_address: string | null;
  contact_count: number;
  sources: string[];
  owner: string | null;
  created_at: string;
  updated_at: string;
}

interface CrmUser {
  id: string;
  display_name: string;
  email: string | null;
  job_title: string | null;
  is_active: boolean;
}

const accountDetailsApi = {
  get: (accountId: string, page = 1, pageSize = 20, search = "") => ({
    queryKey: ["account", accountId, page, pageSize, search],
    queryFn: async (): Promise<AccountWithLeadsResponse> => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(search && { search }),
      });
      return apiClient.get(`/crm/accounts/${accountId}?${params}`);
    },
  }),
};

export default function AccountDetailsPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";
  const router = useRouter();
  const queryClient = useQueryClient();
  const [currentPage, setCurrentPage] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [isEditMode, setIsEditMode] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [deleteLeadAction, setDeleteLeadAction] = useState<"delete" | "orphan">(
    "orphan",
  );
  const pageSize = 20;

  // Form state for editing
  const [editForm, setEditForm] = useState({
    name: "",
    domain: "",
    industry: "",
    company_size: "",
    account_status: "",
    account_type: "",
    lead_source: "",
    address_line1: "",
    address_line2: "",
    city: "",
    state: "",
    country: "",
    postal_code: "",
    phone_number: "",
    website_url: "",
    description: "",
    annual_revenue: 0,
    owner: "",
  });

  // Debounce search
  React.useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchTerm);
      setCurrentPage(1); // Reset to first page on search
    }, 300);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const { data, isLoading, error } = useQuery(
    accountDetailsApi.get(id, currentPage, pageSize, debouncedSearch),
  );

  // Fetch account details for editing
  const { data: accountDetails } = useQuery({
    queryKey: ["account-details", id],
    queryFn: async (): Promise<AccountDetails> => {
      return apiClient.get(`/crm/account-details/${id}`);
    },
  });

  // Fetch CRM users for owner dropdown
  const { data: crmUsers } = useQuery({
    queryKey: ["crm-users"],
    queryFn: async (): Promise<CrmUser[]> => {
      return apiClient.get("/crm/crm-users");
    },
  });

  // Update account mutation
  const updateAccountMutation = useMutation({
    mutationFn: async (updatedAccount: Partial<typeof editForm>) => {
      return apiClient.put(`/crm/accounts/${id}`, updatedAccount);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["account", id] });
      queryClient.invalidateQueries({
        queryKey: ["account-details", id],
      });
      setIsEditMode(false);
    },
  });

  // Delete account mutation
  const deleteAccountMutation = useMutation({
    mutationFn: async (leadAction: "delete" | "orphan") => {
      return apiClient.delete(`/crm/accounts/${id}`, {
        data: { leadAction },
      });
    },
    onSuccess: () => {
      router.push("/crm/accounts");
    },
  });

  const account = data?.account;
  const leads = data?.leads || [];
  const totalPages = Math.ceil((data?.total || 0) / pageSize);

  // Initialize form when entering edit mode
  const handleEditClick = () => {
    if (accountDetails) {
      setEditForm({
        name: accountDetails.company_name || "",
        domain: accountDetails.domain || "",
        industry: accountDetails.industry || "",
        company_size: accountDetails.company_size || "",
        account_status: accountDetails.account_status || "",
        account_type: accountDetails.account_type || "",
        lead_source: accountDetails.lead_source || "",
        address_line1: accountDetails.address_line1 || "",
        address_line2: accountDetails.address_line2 || "",
        city: accountDetails.city || "",
        state: accountDetails.state || "",
        country: accountDetails.country || "",
        postal_code: accountDetails.postal_code || "",
        phone_number: accountDetails.phone_number || "",
        website_url: accountDetails.website_url || "",
        description: accountDetails.description || "",
        annual_revenue: accountDetails.annual_revenue || 0,
        owner: accountDetails.owner || "",
      });
    }
    setIsEditMode(true);
  };

  // Handle form submission
  const handleSaveEdit = () => {
    updateAccountMutation.mutate(editForm);
  };

  // Handle delete confirmation
  const handleDeleteConfirm = () => {
    deleteAccountMutation.mutate(deleteLeadAction);
  };

  const getInitials = (
    firstName?: string,
    lastName?: string,
    email?: string,
  ) => {
    if (firstName && lastName) {
      return `${firstName[0]}${lastName[0]}`.toUpperCase();
    }
    if (firstName) {
      return firstName[0].toUpperCase();
    }
    if (email) {
      return email[0].toUpperCase();
    }
    return "?";
  };

  const getDisplayName = (
    firstName?: string,
    lastName?: string,
    email?: string,
  ) => {
    if (firstName && lastName) {
      return `${firstName} ${lastName}`;
    }
    if (firstName) {
      return firstName;
    }
    if (email) {
      return email.split("@")[0];
    }
    return "N/A";
  };

  const getLeadStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "new":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "contacted":
        return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
      case "qualified":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "converted":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      case "unqualified":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      default:
        return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  const getLeadScoreColor = (score?: number) => {
    if (score === null || score === undefined) {
      return "bg-zinc-500/20 text-zinc-400";
    }
    if (score >= 80) {
      return "bg-green-500/20 text-green-400";
    }
    if (score >= 60) {
      return "bg-yellow-500/20 text-yellow-400";
    }
    if (score >= 40) {
      return "bg-orange-500/20 text-orange-400";
    }
    return "bg-red-500/20 text-red-400";
  };

  const getAccountStatusColor = (status?: string) => {
    switch (status?.toLowerCase()) {
      case "active":
        return "bg-green-500/20 text-green-400 border-green-500/30";
      case "inactive":
        return "bg-red-500/20 text-red-400 border-red-500/30";
      case "prospect":
        return "bg-blue-500/20 text-blue-400 border-blue-500/30";
      case "customer":
        return "bg-emerald-500/20 text-emerald-400 border-emerald-500/30";
      default:
        return "bg-zinc-500/20 text-zinc-400 border-zinc-500/30";
    }
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <div className="text-center">
          <Spinner size="xl" className="mx-auto" />
          <p className="mt-4 text-zinc-400">Loading account details...</p>
        </div>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#050507]">
        <div className="text-center">
          <AlertCircle className="mx-auto mb-4 h-12 w-12 text-red-400" />
          <h2 className="mb-2 text-xl font-semibold text-white">
            Account not found
          </h2>
          <p className="mb-6 text-zinc-400">
            The account you're looking for doesn't exist or you don't have
            access to it.
          </p>
          <button
            onClick={() => router.push("/crm/accounts")}
            className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-white transition-colors hover:bg-emerald-700">
            <ArrowLeft className="h-4 w-4" />
            Back to Accounts
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#050507]">
      <TitleHeader
        title={account.company_name}
        subtext={`Account details and leads for ${account.domain}`}
      />

      <div className="container mx-auto max-w-7xl px-6 py-8">
        {/* Back Button and Actions */}
        <div className="mb-6 flex items-center justify-between">
          <button
            onClick={() => router.push("/crm/accounts")}
            className="flex items-center gap-2 text-zinc-400 transition-colors hover:text-white">
            <ArrowLeft className="h-4 w-4" />
            Back to Accounts
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleEditClick}
              disabled={updateAccountMutation.isPending}
              className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
              <Edit className="h-3.5 w-3.5" />
              Edit
            </button>
            <button
              onClick={() => setIsDeleteDialogOpen(true)}
              disabled={deleteAccountMutation.isPending}
              className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-1.5 text-sm text-zinc-300 transition-all duration-200 hover:border-red-500/50 hover:bg-red-600/20 hover:text-red-400 disabled:cursor-not-allowed disabled:opacity-50">
              <Trash2 className="h-3.5 w-3.5" />
              Delete
            </button>
          </div>
        </div>

        {/* Account Header */}
        <div className="mb-8 rounded-xl border border-blue-500/20 bg-gradient-to-r from-blue-500/10 to-emerald-500/10 p-6">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4">
              <div className="relative">
                <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-blue-400 to-emerald-400 text-xl font-bold text-white">
                  <Building2 className="h-8 w-8" />
                </div>
                <div className="absolute -bottom-1 -right-1 flex h-6 w-6 items-center justify-center rounded-full bg-blue-500">
                  <Hash className="h-3 w-3 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h1 className="mb-2 text-3xl font-bold text-white">
                  {account.company_name}
                </h1>
                <div className="mb-2 flex items-center gap-2 text-zinc-400">
                  <Globe className="h-4 w-4" />
                  <span>{account.domain}</span>
                </div>
                {account.website_url && (
                  <div className="mb-2 flex items-center gap-2 text-zinc-400">
                    <ExternalLink className="h-4 w-4" />
                    <a
                      href={account.website_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="transition-colors hover:text-blue-400">
                      {account.website_url}
                    </a>
                  </div>
                )}
                {account.phone_number && (
                  <div className="mb-2 flex items-center gap-2 text-zinc-400">
                    <Phone className="h-4 w-4" />
                    <a
                      href={`tel:${account.phone_number}`}
                      className="transition-colors hover:text-emerald-400">
                      {account.phone_number}
                    </a>
                  </div>
                )}
                {account.full_address && (
                  <div className="flex items-center gap-2 text-zinc-400">
                    <MapPin className="h-4 w-4 flex-shrink-0" />
                    <span>{account.full_address}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              {account.account_status && (
                <div
                  className={`rounded-full border px-3 py-1 text-sm font-medium ${getAccountStatusColor(account.account_status)}`}>
                  {account.account_status}
                </div>
              )}
              {account.account_type && (
                <div className="rounded-full border border-purple-500/30 bg-purple-500/20 px-3 py-1 text-sm font-medium text-purple-400">
                  {account.account_type}
                </div>
              )}
              {account.industry && (
                <div className="rounded-full border border-orange-500/30 bg-orange-500/20 px-3 py-1 text-sm font-medium text-orange-400">
                  {account.industry}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Account Info Cards */}
        <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="rounded-lg bg-blue-500/20 p-2">
                <Users className="h-5 w-5 text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-400">Total Leads</p>
                <p className="text-2xl font-bold text-white">
                  {account.contact_count}
                </p>
              </div>
            </div>
          </div>

          {account.company_size && (
            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-6">
              <div className="mb-3 flex items-center gap-3">
                <div className="rounded-lg bg-purple-500/20 p-2">
                  <Briefcase className="h-5 w-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-400">
                    Company Size
                  </p>
                  <p className="text-lg font-semibold text-white">
                    {account.company_size}
                  </p>
                </div>
              </div>
            </div>
          )}

          {account.annual_revenue && (
            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-6">
              <div className="mb-3 flex items-center gap-3">
                <div className="rounded-lg bg-green-500/20 p-2">
                  <DollarSign className="h-5 w-5 text-green-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-zinc-400">
                    Annual Revenue
                  </p>
                  <p className="text-lg font-semibold text-white">
                    ${account.annual_revenue.toLocaleString()}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-6">
            <div className="mb-3 flex items-center gap-3">
              <div className="rounded-lg bg-emerald-500/20 p-2">
                <Calendar className="h-5 w-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-zinc-400">Added Date</p>
                <p className="text-lg font-semibold text-white">
                  {new Date(account.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Description */}
        {account.description && (
          <div className="mb-8 rounded-xl border border-zinc-700 bg-zinc-800/30 p-6">
            <h3 className="mb-3 text-lg font-semibold text-white">
              Description
            </h3>
            <p className="whitespace-pre-wrap text-zinc-300">
              {account.description}
            </p>
          </div>
        )}

        {/* Leads Section */}
        <div className="rounded-xl border border-zinc-700 bg-zinc-800/30 p-6">
          <div className="mb-6 flex items-center justify-between">
            <h2 className="text-xl font-semibold text-white">
              Leads ({account.contact_count})
            </h2>

            {/* Search and Filters */}
            <div className="flex items-center gap-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-64 rounded-lg border border-zinc-700 bg-zinc-800 py-2 pl-10 pr-4 text-white placeholder-zinc-400 focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                />
              </div>
              <button className="flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white hover:bg-zinc-700">
                <Filter className="h-4 w-4" />
                Filters
              </button>
            </div>
          </div>

          {/* Results Summary */}
          <div className="mb-6 text-sm text-zinc-400">
            {data?.total ? (
              <>
                Showing {(currentPage - 1) * pageSize + 1}-
                {Math.min(currentPage * pageSize, data.total)} of {data.total}{" "}
                leads
              </>
            ) : (
              "No leads found"
            )}
          </div>

          {/* Leads Table */}
          {leads.length === 0 ? (
            <div className="rounded-lg border border-zinc-700 bg-zinc-800/50 p-12 text-center">
              <UserCheck className="mx-auto mb-4 h-12 w-12 text-zinc-500" />
              <h3 className="mb-2 text-lg font-medium text-white">
                No leads found
              </h3>
              <p className="text-zinc-400">
                {searchTerm
                  ? "Try adjusting your search terms or clearing filters."
                  : "No leads have been associated with this account yet."}
              </p>
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {leads.map((lead, index) => (
                  <Card
                    key={`${lead.id}-${index}`}
                    className={cn(
                      "group relative cursor-pointer overflow-hidden border transition-all duration-200 hover:shadow-md",
                      "border-zinc-700 bg-gradient-to-br from-zinc-800/90 to-zinc-900/50 hover:border-zinc-600/70",
                      "hover:scale-[1.005] hover:shadow-[0_4px_20px_rgba(0,0,0,0.3)]",
                    )}
                    onClick={() => router.push(`/crm/leads/${lead.id}`)}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        {/* Left side - Contact info */}
                        <div className="flex flex-1 items-center gap-3">
                          <Avatar className="h-10 w-10 border border-emerald-500/20">
                            <AvatarFallback className="bg-gradient-to-br from-emerald-400 to-purple-400 text-sm font-semibold text-white">
                              {getInitials(
                                lead.first_name,
                                lead.last_name,
                                lead.email,
                              )}
                            </AvatarFallback>
                          </Avatar>

                          <div className="min-w-0 flex-1">
                            <div className="mb-1 flex items-center gap-2">
                              <h4 className="font-medium text-white transition-colors group-hover:text-emerald-400">
                                {getDisplayName(
                                  lead.first_name,
                                  lead.last_name,
                                  lead.email,
                                )}
                              </h4>
                              <ArrowRight className="h-3 w-3 text-zinc-500 transition-all duration-200 group-hover:translate-x-0.5 group-hover:text-emerald-400" />
                            </div>

                            <div className="flex items-center gap-4 text-sm text-zinc-400">
                              {lead.job_title && (
                                <div className="flex items-center gap-1">
                                  <Briefcase className="h-3 w-3" />
                                  <span>{lead.job_title}</span>
                                </div>
                              )}

                              <div className="flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    router.push(`/crm/leads/${lead.id}`);
                                  }}
                                  className="text-emerald-400 underline hover:text-emerald-300">
                                  {lead.email}
                                </button>
                              </div>

                              {lead.phone_number && (
                                <div className="flex items-center gap-1">
                                  <Phone className="h-3 w-3" />
                                  <span>{lead.phone_number}</span>
                                </div>
                              )}
                            </div>

                            {/* Status, Score, Campaigns */}
                            <div className="mt-2 flex flex-wrap gap-1">
                              {lead.lead_status && (
                                <Badge
                                  variant="outline"
                                  className={getLeadStatusColor(
                                    lead.lead_status,
                                  )}>
                                  {lead.lead_status}
                                </Badge>
                              )}

                              {lead.lead_score !== null &&
                                lead.lead_score !== undefined && (
                                  <Badge
                                    variant="outline"
                                    className={getLeadScoreColor(
                                      lead.lead_score,
                                    )}>
                                    <Star className="mr-1 h-3 w-3" />
                                    {lead.lead_score}
                                  </Badge>
                                )}

                              {lead.is_from_campaign &&
                                lead.campaign_names &&
                                lead.campaign_names.length > 0 &&
                                lead.campaign_names.map((campaignName, idx) => (
                                  <Badge
                                    key={`${campaignName}-${idx}`}
                                    className="border-emerald-500/30 bg-emerald-500/20 text-emerald-400">
                                    📧 {campaignName}
                                  </Badge>
                                ))}

                              {/* Sources */}
                              {lead.sources.map((source, idx) => {
                                let displayName = source;
                                let colorClass =
                                  "bg-zinc-700/50 text-zinc-300 border-zinc-600";

                                if (source === "campaign_contacts") {
                                  displayName = "Campaign";
                                  colorClass =
                                    "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
                                } else if (source === "imported_contacts") {
                                  displayName = "CSV";
                                  colorClass =
                                    "bg-blue-500/10 text-blue-400 border-blue-500/20";
                                } else if (source === "hubspot_contacts") {
                                  displayName = "HubSpot";
                                  colorClass =
                                    "bg-orange-500/10 text-orange-400 border-orange-500/20";
                                } else if (
                                  source === "salesforce_campaign_members"
                                ) {
                                  displayName = "Salesforce";
                                  colorClass =
                                    "bg-purple-500/10 text-purple-400 border-purple-500/20";
                                } else if (source === "contacts") {
                                  displayName = "Manual";
                                }

                                return (
                                  <Badge
                                    key={`${source}-${idx}`}
                                    variant="outline"
                                    className={cn("text-xs", colorClass)}>
                                    {displayName}
                                  </Badge>
                                );
                              })}
                            </div>
                          </div>
                        </div>

                        {/* Right side - Action button */}
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            router.push(`/crm/leads/${lead.id}`);
                          }}
                          className="border-zinc-700 bg-zinc-800 text-white transition-all hover:bg-zinc-700 group-hover:border-emerald-500/50 group-hover:text-emerald-400">
                          <Eye className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="mt-6 flex items-center justify-center gap-2">
                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.max(prev - 1, 1))
                    }
                    disabled={currentPage === 1}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                    Previous
                  </button>

                  <div className="flex items-center gap-2">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const page = i + 1;
                      const isActive = page === currentPage;
                      return (
                        <button
                          key={page}
                          onClick={() => setCurrentPage(page)}
                          className={`rounded-lg px-3 py-2 text-sm ${
                            isActive
                              ? "bg-emerald-500 text-white"
                              : "border border-zinc-700 bg-zinc-800 text-white hover:bg-zinc-700"
                          }`}>
                          {page}
                        </button>
                      );
                    })}
                  </div>

                  <button
                    onClick={() =>
                      setCurrentPage((prev) => Math.min(prev + 1, totalPages))
                    }
                    disabled={currentPage === totalPages}
                    className="rounded-lg border border-zinc-700 bg-zinc-800 px-3 py-2 text-sm text-white hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-50">
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {/* Edit Form Modal */}
        {isEditMode && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-6 flex items-center justify-between">
                  <h2 className="text-xl font-semibold text-white">
                    Edit Account
                  </h2>
                  <button
                    onClick={() => setIsEditMode(false)}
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
                        Company Name
                      </label>
                      <input
                        type="text"
                        value={editForm.name}
                        onChange={(e) =>
                          setEditForm({ ...editForm, name: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Domain
                      </label>
                      <input
                        type="text"
                        value={editForm.domain}
                        onChange={(e) =>
                          setEditForm({ ...editForm, domain: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Industry
                      </label>
                      <input
                        type="text"
                        value={editForm.industry}
                        onChange={(e) =>
                          setEditForm({ ...editForm, industry: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Company Size
                      </label>
                      <select
                        value={editForm.company_size}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            company_size: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Select size</option>
                        <option value="1-10">1-10</option>
                        <option value="11-50">11-50</option>
                        <option value="51-200">51-200</option>
                        <option value="201-500">201-500</option>
                        <option value="501-1000">501-1000</option>
                        <option value="1000+">1000+</option>
                      </select>
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Account Status
                      </label>
                      <select
                        value={editForm.account_status}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            account_status: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                        <option value="">Select status</option>
                        <option value="active">Active</option>
                        <option value="inactive">Inactive</option>
                        <option value="prospect">Prospect</option>
                        <option value="customer">Customer</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Account Type
                      </label>
                      <input
                        type="text"
                        value={editForm.account_type}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            account_type: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Lead Source
                      </label>
                      <input
                        type="text"
                        value={editForm.lead_source}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            lead_source: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Website URL
                    </label>
                    <input
                      type="url"
                      value={editForm.website_url}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          website_url: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Phone Number
                      </label>
                      <input
                        type="tel"
                        value={editForm.phone_number}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            phone_number: e.target.value,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Annual Revenue
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={editForm.annual_revenue}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            annual_revenue: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Address Line 1
                    </label>
                    <input
                      type="text"
                      value={editForm.address_line1}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          address_line1: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Address Line 2
                    </label>
                    <input
                      type="text"
                      value={editForm.address_line2}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          address_line2: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        City
                      </label>
                      <input
                        type="text"
                        value={editForm.city}
                        onChange={(e) =>
                          setEditForm({ ...editForm, city: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        State
                      </label>
                      <input
                        type="text"
                        value={editForm.state}
                        onChange={(e) =>
                          setEditForm({ ...editForm, state: e.target.value })
                        }
                        className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                      />
                    </div>
                    <div>
                      <label className="mb-2 block text-sm font-medium text-zinc-300">
                        Postal Code
                      </label>
                      <input
                        type="text"
                        value={editForm.postal_code}
                        onChange={(e) =>
                          setEditForm({
                            ...editForm,
                            postal_code: e.target.value,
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
                      rows={3}
                      value={editForm.description}
                      onChange={(e) =>
                        setEditForm({
                          ...editForm,
                          description: e.target.value,
                        })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-medium text-zinc-300">
                      Owner
                    </label>
                    <select
                      value={editForm.owner}
                      onChange={(e) =>
                        setEditForm({ ...editForm, owner: e.target.value })
                      }
                      className="w-full rounded-lg border border-zinc-600 bg-zinc-700 px-3 py-2 text-white focus:border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-500">
                      <option value="">Select owner</option>
                      {crmUsers?.map((user) => (
                        <option key={user.id} value={user.id}>
                          {user.display_name}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2 pt-4">
                    <button
                      type="submit"
                      disabled={updateAccountMutation.isPending}
                      className="flex items-center gap-1.5 rounded-md border border-emerald-500/30 bg-emerald-600/20 px-3 py-2 text-sm text-emerald-400 transition-all duration-200 hover:border-emerald-500/50 hover:bg-emerald-600/30 hover:text-emerald-300 disabled:cursor-not-allowed disabled:opacity-50">
                      {updateAccountMutation.isPending ? (
                        <Loader className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Save className="h-3.5 w-3.5" />
                      )}
                      {updateAccountMutation.isPending
                        ? "Saving..."
                        : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditMode(false)}
                      className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-2 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white">
                      <X className="h-3.5 w-3.5" />
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        )}

        {/* Smart Delete Confirmation Dialog */}
        {isDeleteDialogOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-xl border border-zinc-700 bg-zinc-800">
              <div className="p-6">
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-red-500/20">
                    <AlertCircle className="h-6 w-6 text-red-400" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-white">
                      Delete Account
                    </h2>
                    <p className="text-sm text-zinc-400">
                      This action cannot be undone
                    </p>
                  </div>
                </div>

                <div className="mb-6">
                  <p className="mb-4 text-zinc-300">
                    Are you sure you want to delete{" "}
                    <strong>{account?.company_name}</strong>?
                  </p>

                  {account && account.contact_count > 0 && (
                    <div className="mb-4 rounded-lg border border-yellow-500/30 bg-yellow-500/10 p-4">
                      <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 h-5 w-5 flex-shrink-0 text-yellow-400" />
                        <div>
                          <p className="mb-2 font-medium text-yellow-400">
                            This account has {account.contact_count} associated
                            leads.
                          </p>
                          <p className="mb-3 text-sm text-zinc-300">
                            What would you like to do with them?
                          </p>

                          <div className="space-y-2">
                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="radio"
                                name="leadAction"
                                value="orphan"
                                checked={deleteLeadAction === "orphan"}
                                onChange={(e) =>
                                  setDeleteLeadAction(
                                    e.target.value as "delete" | "orphan",
                                  )
                                }
                                className="mt-0.5 text-emerald-500 focus:ring-emerald-500"
                              />
                              <div>
                                <span className="font-medium text-white">
                                  Keep leads as unassigned
                                </span>
                                <p className="text-sm text-zinc-400">
                                  Leads will remain but won't be associated with
                                  any account
                                </p>
                              </div>
                            </label>

                            <label className="flex cursor-pointer items-start gap-3">
                              <input
                                type="radio"
                                name="leadAction"
                                value="delete"
                                checked={deleteLeadAction === "delete"}
                                onChange={(e) =>
                                  setDeleteLeadAction(
                                    e.target.value as "delete" | "orphan",
                                  )
                                }
                                className="mt-0.5 text-red-500 focus:ring-red-500"
                              />
                              <div>
                                <span className="font-medium text-white">
                                  Delete all {account.contact_count} leads
                                </span>
                                <p className="text-sm text-zinc-400">
                                  ⚠️ This will permanently remove all leads and
                                  their data
                                </p>
                              </div>
                            </label>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    onClick={handleDeleteConfirm}
                    disabled={deleteAccountMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-red-500/30 bg-red-600/20 px-3 py-2 text-sm text-red-400 transition-all duration-200 hover:border-red-500/50 hover:bg-red-600/30 hover:text-red-300 disabled:cursor-not-allowed disabled:opacity-50">
                    {deleteAccountMutation.isPending ? (
                      <Loader className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Trash2 className="h-3.5 w-3.5" />
                    )}
                    {deleteAccountMutation.isPending
                      ? "Deleting..."
                      : "Delete Account"}
                  </button>
                  <button
                    onClick={() => setIsDeleteDialogOpen(false)}
                    disabled={deleteAccountMutation.isPending}
                    className="flex items-center gap-1.5 rounded-md border border-zinc-600/50 bg-zinc-700/50 px-3 py-2 text-sm text-zinc-300 transition-all duration-200 hover:border-zinc-500/50 hover:bg-zinc-600/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50">
                    <X className="h-3.5 w-3.5" />
                    Cancel
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

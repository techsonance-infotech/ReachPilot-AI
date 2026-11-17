"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { CrmHeader } from "@/client/components/common/CrmHeader";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
} from "@/client/components/ui/dropdown-menu";
import { useRouter, useSearchParams } from "next/navigation";
import { useColumnPreferences } from "@/client/hooks/useColumnPreferences";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import apiClient from "@/client/services/api";
import {
  Building2,
  Search,
  Plus,
  Trash2,
  X,
  Eye,
  Edit,
  Settings,
  MoreHorizontal,
  ExternalLink,
} from "lucide-react";
import { Spinner } from "@/client/components/ui/spinner";
import { useDebounce } from "use-debounce";

import { z } from "zod";
import { toFormikValidationSchema } from "zod-formik-adapter";
import { Form, Formik } from "formik";
import { Input } from "@/client/components/forms/components/Input";
import { Select } from "@/client/components/forms/components/Select";

const formSchema = z.object({
  companyName: z
    .string()
    .min(1, { message: "Company name is required" })
    .regex(/^[A-Za-z\s]+$/, {
      message: "Company name cannot contain numbers or symbols",
    }),
  domain: z
    .string()
    .min(1, { message: "Domain is required" })
    .regex(/^[a-zA-Z0-9-]+(\.[a-zA-Z0-9-]{2,})+$/, {
      message:
        "Invalid domain format. Use example.com, not https://www.example.com",
    })
    .refine((val) => !val.match(/^https?:\/\//), {
      message: "Domain cannot include http:// or https://",
    }),
  industry: z.string().min(1, { message: "Industry is required" }).optional(),
  companySize: z
    .string()
    .min(1, { message: "Company size is required" })
    .optional(),
  accountType: z
    .string()
    .min(1, { message: "Account type is required" })
    .optional(),
  owner: z.string().min(1, { message: "Owner is required" }).optional(),
});

export type AddAccountFormValues = z.infer<typeof formSchema>;
const addAccountValidationSchema = toFormikValidationSchema(formSchema);

interface Account {
  id: string;
  domain: string;
  name: string | null;
  company_name: string | null;
  industry: string | null;
  company_size: string | null;
  account_status: string | null;
  account_type: string | null;
  lead_source: string | null;
  location: string | null;
  annual_revenue: number | null;
  website_url: string | null;
  phone_number: string | null;
  contact_count: number;
  sources: string[];
  owner_name: string | null;
  owner: string | null;
  created_at: string;
  updated_at: string | null;
}

interface AccountsResponse {
  accounts: Account[];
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

const accountsApi = {
  list: (
    page = 1,
    pageSize = 25,
    search = "",
    campaignId?: string,
    status?: string,
    sequence?: number,
  ) => ({
    queryKey: [
      "accounts",
      page,
      pageSize,
      search,
      campaignId,
      status,
      sequence,
    ],
    queryFn: async (): Promise<AccountsResponse> => {
      const params = new URLSearchParams({
        page: page.toString(),
        pageSize: pageSize.toString(),
        ...(search && { search }),
        ...(campaignId && { "campaign-id": campaignId }),
        ...(status && { status }),
        ...(sequence && { sequence: sequence.toString() }),
      });
      return apiClient.get(`/crm/accounts?${params}`);
    },
  }),

  update: {
    mutationFn: async ({
      accountId,
      data,
    }: {
      accountId: string;
      data: Partial<Account>;
    }) => {
      return apiClient.put(`/crm/accounts/${accountId}`, data);
    },
  },

  create: {
    mutationFn: async (accountData: Partial<Account>) => {
      return apiClient.post(`/crm/accounts`, accountData);
    },
  },

  delete: {
    mutationFn: async ({
      accountIds,
      leadAction = "orphan",
    }: {
      accountIds: string[];
      leadAction?: "delete" | "orphan" | "move";
    }) => {
      return apiClient.patch(`/crm/accounts`, { accountIds, leadAction });
    },
  },

  deleteOne: {
    mutationFn: async ({
      accountId,
      leadAction = "orphan",
    }: {
      accountId: string;
      leadAction?: "delete" | "orphan" | "move";
    }) => {
      return apiClient.delete(`/crm/accounts/${accountId}`, {
        data: { leadAction },
      });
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

export default function AccountsPage() {
  const [page, setPage] = useState(1);
  const [pageSize] = useState(25); // Changed from 20 to 25
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 1000)[0];
  const [selectedAccounts, setSelectedAccounts] = useState<string[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [_newAccount, setNewAccount] = useState({
    name: "",
    domain: "",
    industry: "",
    company_size: "",
    account_type: "prospect",
    website_url: "",
    phone_number: "",
    owner: "",
  });

  const searchParams = useSearchParams();
  const campaignId = searchParams?.get("campaign-id") || undefined;
  const status = searchParams?.get("status") || undefined;
  const sequence = searchParams?.get("sequence")
    ? parseInt(searchParams.get("sequence")!)
    : undefined;

  // Get current workspace and column preferences
  const { data: currentWorkspace } = useQuery(workspaceApi.current);
  const {
    columnSettings,
    updateColumnSettings,
    isLoading: isPreferencesLoading,
  } = useColumnPreferences(currentWorkspace?.id || "", "crm_accounts");

  // Extract actual column visibility settings with fallback defaults
  const defaultColumnVisibility = {
    select: true,
    domain: true,
    company_name: true,
    industry: true,
    company_size: false,
    account_status: true,
    account_type: true,
    lead_source: false,
    location: true,
    annual_revenue: false,
    website_url: false,
    phone_number: true,
    contact_count: true,
    sources: false,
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

  const { data: accountsData, isLoading } = useQuery(
    accountsApi.list(
      page,
      pageSize,
      debouncedSearch,
      campaignId,
      status,
      sequence,
    ),
  );
  const { data: crmUsers } = useQuery(crmUsersApi.list());

  // Reset page to 1 when search changes
  React.useEffect(() => {
    setPage(1);
  }, [debouncedSearch]);

  const addAccountMutation = useMutation({
    ...accountsApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setShowAddModal(false);
      setNewAccount({
        name: "",
        domain: "",
        industry: "",
        company_size: "",
        account_type: "prospect",
        website_url: "",
        phone_number: "",
        owner: "",
      });
    },
  });

  const updateAccountMutation = useMutation({
    ...accountsApi.update,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setShowEditModal(false);
      setEditingAccount(null);
    },
  });

  const deleteAccountsMutation = useMutation({
    ...accountsApi.delete,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
      setSelectedAccounts([]);
      setPage(1); // Reset to first page after bulk delete
    },
  });

  const deleteAccountMutation = useMutation({
    ...accountsApi.deleteOne,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["accounts"] });
    },
  });

  const handleEditAccount = (account: Account) => {
    setEditingAccount(account);
    setShowEditModal(true);
  };

  const _handleUpdateAccount = () => {
    if (!editingAccount) {
      return;
    }

    updateAccountMutation.mutate({
      accountId: editingAccount.id,
      data: {
        company_name: editingAccount.company_name,
        domain: editingAccount.domain,
        industry: editingAccount.industry,
        company_size: editingAccount.company_size,
        account_status: editingAccount.account_status,
        account_type: editingAccount.account_type,
        website_url: editingAccount.website_url,
        phone_number: editingAccount.phone_number,
        owner: editingAccount.owner,
      },
    });
  };

  const handleDeleteAccount = (
    accountId: string,
    leadAction: "delete" | "orphan" | "move" = "orphan",
  ) => {
    if (confirm("Are you sure you want to delete this account?")) {
      deleteAccountMutation.mutate({ accountId, leadAction });
    }
  };

  const handleBulkDelete = (
    leadAction: "delete" | "orphan" | "move" = "orphan",
  ) => {
    if (selectedAccounts.length === 0) {
      return;
    }

    if (
      confirm(
        `Are you sure you want to delete ${selectedAccounts.length} account${selectedAccounts.length > 1 ? "s" : ""}?`,
      )
    ) {
      deleteAccountsMutation.mutate({
        accountIds: selectedAccounts,
        leadAction,
      });
    }
  };

  const handleRowClick = (account: Account) => {
    router.push(`/crm/accounts/${account.id}`);
  };

  const getAccountStatusBadge = (status: string | null) => {
    const statusConfig = {
      active: {
        label: "Active",
        variant: "default" as const,
        className: "bg-green-500/20 text-green-400 border-green-500/30",
      },
      inactive: {
        label: "Inactive",
        variant: "secondary" as const,
        className: "bg-red-500/20 text-red-400 border-red-500/30",
      },
      prospect: {
        label: "Prospect",
        variant: "outline" as const,
        className: "bg-blue-500/20 text-blue-400 border-blue-500/30",
      },
      customer: {
        label: "Customer",
        variant: "default" as const,
        className: "bg-emerald-500/20 text-emerald-400 border-emerald-500/30",
      },
    };

    const config =
      statusConfig[status as keyof typeof statusConfig] ||
      statusConfig.prospect;
    return (
      <Badge variant={config.variant} className={config.className}>
        {config.label}
      </Badge>
    );
  };

  const accounts = accountsData?.accounts || [];

  // Removed allColumns definition - using custom table now

  // Filter columns based on visibility
  // Removed columns definition - using custom table now

  if (isPreferencesLoading) {
    return (
      <div className="flex h-64 items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  const industryOptions = [
    { value: "Technology", label: "Technology" },
    { value: "Healthcare", label: "Healthcare" },
    { value: "Finance", label: "Finance" },
    { value: "Manufacturing", label: "Manufacturing" },
    { value: "Retail", label: "Retail" },
    { value: "Education", label: "Education" },
    { value: "Real Estate", label: "Real Estate" },
    { value: "Consulting", label: "Consulting" },
    { value: "Media", label: "Media" },
    { value: "Non-profit", label: "Non-profit" },
  ];

  const companySizeOptions = [
    { value: "1-10", label: "1-10" },
    { value: "11-50", label: "11-50" },
    { value: "51-100", label: "51-100" },
    { value: "101-500", label: "101-500" },
    { value: "501-1000", label: "501-1000" },
    { value: "1000+", label: "1000+" },
  ];

  const vendorTypeOptions = [
    // { value: "", label: "Select type" },
    { value: "prospect", label: "Prospect" },
    { value: "customer", label: "Customer" },
    { value: "partner", label: "Partner" },
    { value: "competitor", label: "Competitor" },
    { value: "vendor", label: "Vendor" },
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
            title="Accounts"
            subtext={`${accountsData?.total || 0} total accounts`}
            search={
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search accounts..."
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
                    Add Account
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
        {selectedAccounts.length > 0 && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-zinc-700 bg-zinc-800/50 p-3">
            <span className="text-sm text-zinc-300">
              {selectedAccounts.length} account
              {selectedAccounts.length > 1 ? "s" : ""} selected
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => handleBulkDelete("orphan")}
              disabled={deleteAccountsMutation.isPending}
              className="ml-auto">
              <Trash2 className="mr-1 h-4 w-4" />
              Delete
            </Button>
          </div>
        )}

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
                  {columnVisibility.domain && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Domain
                    </th>
                  )}
                  {columnVisibility.company_name && (
                    <th className="min-w-[200px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Company Name
                    </th>
                  )}
                  {columnVisibility.industry && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Industry
                    </th>
                  )}
                  {columnVisibility.company_size && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Company Size
                    </th>
                  )}
                  {columnVisibility.account_status && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Account Status
                    </th>
                  )}
                  {columnVisibility.account_type && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Account Type
                    </th>
                  )}
                  {columnVisibility.lead_source && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Lead Source
                    </th>
                  )}
                  {columnVisibility.location && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Location
                    </th>
                  )}
                  {columnVisibility.annual_revenue && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Annual Revenue
                    </th>
                  )}
                  {columnVisibility.website_url && (
                    <th className="min-w-[200px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Website URL
                    </th>
                  )}
                  {columnVisibility.phone_number && (
                    <th className="min-w-[130px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Phone Number
                    </th>
                  )}
                  {columnVisibility.contact_count && (
                    <th className="min-w-[100px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Contact Count
                    </th>
                  )}
                  {columnVisibility.sources && (
                    <th className="min-w-[150px] px-4 py-3 text-left text-xs font-medium uppercase tracking-wider text-zinc-400">
                      Sources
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
                  {accounts.length === 0 ? (
                    <tr>
                      <td
                        colSpan={
                          Object.values(columnVisibility).filter(Boolean).length
                        }
                        className="px-4 py-8 text-center text-zinc-400">
                        No accounts found
                      </td>
                    </tr>
                  ) : (
                    accounts.map((account) => (
                      <tr
                        key={account.id}
                        className="cursor-pointer hover:bg-[#3c3c461a]"
                        onClick={() => handleRowClick(account)}>
                        {/* Select */}
                        {columnVisibility.select && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <input
                              type="checkbox"
                              checked={selectedAccounts.includes(account.id)}
                              onClick={(e) => e.stopPropagation()}
                              onChange={(e) => {
                                e.stopPropagation();
                                if (e.target.checked) {
                                  setSelectedAccounts([
                                    ...selectedAccounts,
                                    account.id,
                                  ]);
                                } else {
                                  setSelectedAccounts(
                                    selectedAccounts.filter(
                                      (id) => id !== account.id,
                                    ),
                                  );
                                }
                              }}
                              className="rounded border-zinc-600 bg-zinc-800 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                        )}

                        {/* Domain */}
                        {columnVisibility.domain && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.domain}
                          </td>
                        )}

                        {/* Company Name */}
                        {columnVisibility.company_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <div className="flex items-center space-x-3">
                              <Building2 className="h-8 w-8 text-blue-600" />
                              <span className="font-medium text-white">
                                {account.company_name || "Unnamed Company"}
                              </span>
                            </div>
                          </td>
                        )}

                        {/* Industry */}
                        {columnVisibility.industry && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.industry || "—"}
                          </td>
                        )}

                        {/* Company Size */}
                        {columnVisibility.company_size && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.company_size || "—"}
                          </td>
                        )}

                        {/* Account Status */}
                        {columnVisibility.account_status && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {getAccountStatusBadge(account.account_status)}
                          </td>
                        )}

                        {/* Account Type */}
                        {columnVisibility.account_type && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.account_type ? (
                              <Badge className="border-blue-500/30 bg-blue-500/20 text-blue-400">
                                {account.account_type}
                              </Badge>
                            ) : (
                              <span className="text-zinc-400">—</span>
                            )}
                          </td>
                        )}

                        {/* Lead Source */}
                        {columnVisibility.lead_source && (
                          <td className="px-4 py-3 text-sm capitalize text-zinc-300">
                            {account.lead_source || "—"}
                          </td>
                        )}

                        {/* Location */}
                        {columnVisibility.location && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.location || "—"}
                          </td>
                        )}

                        {/* Annual Revenue */}
                        {columnVisibility.annual_revenue && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.annual_revenue
                              ? new Intl.NumberFormat("en-US", {
                                  style: "currency",
                                  currency: "USD",
                                  minimumFractionDigits: 0,
                                  maximumFractionDigits: 0,
                                }).format(account.annual_revenue)
                              : "—"}
                          </td>
                        )}

                        {/* Website URL */}
                        {columnVisibility.website_url && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.website_url ? (
                              <a
                                href={account.website_url}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-1 text-blue-400 hover:text-blue-300"
                                onClick={(e) => e.stopPropagation()}>
                                <ExternalLink className="h-3 w-3" />
                                Website
                              </a>
                            ) : (
                              <span className="text-zinc-400">—</span>
                            )}
                          </td>
                        )}

                        {/* Phone Number */}
                        {columnVisibility.phone_number && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.phone_number || "—"}
                          </td>
                        )}

                        {/* Contact Count */}
                        {columnVisibility.contact_count && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            <Badge className="border-zinc-500/30 bg-zinc-500/20 text-zinc-400">
                              {account.contact_count}
                            </Badge>
                          </td>
                        )}

                        {/* Sources */}
                        {columnVisibility.sources && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.sources && account.sources.length > 0
                              ? account.sources.join(", ")
                              : "—"}
                          </td>
                        )}

                        {/* Owner */}
                        {columnVisibility.owner_name && (
                          <td className="px-4 py-3 text-sm text-zinc-300">
                            {account.owner_name || "—"}
                          </td>
                        )}

                        {/* Created */}
                        {columnVisibility.created_at && (
                          <td className="px-4 py-3 text-sm text-zinc-400">
                            {new Date(account.created_at).toLocaleDateString()}
                          </td>
                        )}

                        {/* Updated */}
                        {columnVisibility.updated_at && (
                          <td className="px-4 py-3 text-sm text-zinc-400">
                            {account.updated_at
                              ? new Date(
                                  account.updated_at,
                                ).toLocaleDateString()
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
                                  onClick={() => handleRowClick(account)}
                                  className="text-zinc-300 hover:bg-zinc-700 focus:bg-zinc-700">
                                  <Eye className="mr-2 h-4 w-4" />
                                  View Details
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() => handleEditAccount(account)}
                                  className="text-zinc-300 hover:bg-zinc-700 focus:bg-zinc-700">
                                  <Edit className="mr-2 h-4 w-4" />
                                  Edit
                                </DropdownMenuItem>
                                <DropdownMenuItem
                                  onClick={() =>
                                    handleDeleteAccount(account.id)
                                  }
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
          {accountsData && accountsData.total > 0 && (
            <div className="flex items-center justify-between border-t border-zinc-800 px-2 pt-4">
              <div className="text-sm text-zinc-400">
                Showing {(page - 1) * pageSize + 1} to{" "}
                {Math.min(page * pageSize, accountsData.total)} of{" "}
                {accountsData.total} accounts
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
                        Math.ceil(accountsData.total / pageSize),
                      ),
                    },
                    (_, i) => {
                      const pageNum = Math.max(1, page - 2) + i;
                      if (pageNum > Math.ceil(accountsData.total / pageSize)) {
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
                  disabled={page >= Math.ceil(accountsData.total / pageSize)}
                  className="border-zinc-600 text-zinc-300 hover:bg-zinc-700">
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>

        {/* Add Account Modal */}
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md rounded-lg bg-[#1C1C1E] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Add New Account
                </h3>
                <button
                  onClick={() => setShowAddModal(false)}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <Formik
                initialValues={{
                  companyName: "",
                  domain: "",
                  industry: "",
                  companySize: "",
                  accountType: "prospect",
                  owner: "",
                }}
                validationSchema={addAccountValidationSchema}
                onSubmit={(values, { setSubmitting, resetForm }) => {
                  const payload = {
                    name: values.companyName || undefined,
                    domain: values.domain || undefined,
                    industry: values.industry || undefined,
                    company_size: values.companySize || undefined,
                    account_type: values.accountType || undefined,
                    owner: values.owner || undefined,
                  };
                  const cleanPayload = Object.fromEntries(
                    Object.entries(payload).filter(
                      ([_, value]) => value !== undefined,
                    ),
                  );
                  addAccountMutation.mutate(cleanPayload, {
                    onSuccess: () => {
                      setShowAddModal(false);
                      resetForm();
                      setSubmitting(false);
                      setNewAccount({
                        name: "",
                        domain: "",
                        industry: "",
                        company_size: "",
                        account_type: "prospect",
                        website_url: "",
                        phone_number: "",
                        owner: "",
                      });
                    },
                    onError: () => {
                      setSubmitting(false);
                    },
                  });
                }}>
                {({ isSubmitting, setFieldValue, values }) => (
                  <Form className="space-y-5">
                    <div>
                      <Input
                        name="companyName"
                        label="Company Name"
                        type="text"
                        placeholder="Enter company name"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        name="domain"
                        label="Domain"
                        type="text"
                        placeholder="company.com"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 transition-all focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <Select
                        name="industry"
                        label="Industry"
                        options={industryOptions}
                        placeholder="Select industry"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "industry",
                            selected ? selected.value : "",
                          );
                        }}
                        value={industryOptions.find(
                          (option) => option.value === values.industry,
                        )}
                      />
                      <Select
                        name="companySize"
                        label="Company Size"
                        options={companySizeOptions}
                        placeholder="Select size"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "companySize",
                            selected ? selected.value : "",
                          );
                        }}
                        value={companySizeOptions.find(
                          (option) => option.value === values.companySize,
                        )}
                      />
                    </div>
                    <div>
                      <Select
                        name="accountType"
                        label="Account Type"
                        options={vendorTypeOptions}
                        placeholder="Select type"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "accountType",
                            selected ? selected.value : "",
                          );
                        }}
                        value={vendorTypeOptions.find(
                          (option) => option.value === values.accountType,
                        )}
                      />
                    </div>
                    <div>
                      <Select
                        name="owner"
                        label="Owner"
                        options={ownerOptions}
                        placeholder="Select owner"
                        className="w-full rounded-lg border-0 bg-[#2C2C2E] text-white transition-all focus:ring-2 focus:ring-blue-500"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "owner",
                            selected ? selected.value : "",
                          );
                        }}
                        value={ownerOptions.find(
                          (option) => option.value === values.owner,
                        )}
                      />
                    </div>
                    <div className="flex gap-3 pt-2">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => setShowAddModal(false)}
                        className="h-11 flex-1 rounded-lg border border-zinc-700 text-zinc-300 hover:bg-zinc-800 hover:text-white">
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="rounded-lgfont-medium h-11 flex-1 text-white">
                        {isSubmitting ? (
                          <div className="flex items-center gap-2">
                            <div className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white"></div>
                            Adding...
                          </div>
                        ) : (
                          "Add Account"
                        )}
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        )}

        {/* Edit Account Modal */}
        {showEditModal && editingAccount && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
            <div className="w-full max-w-md rounded-lg bg-[#1C1C1E] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Edit Account
                </h3>
                <button
                  onClick={() => {
                    setShowEditModal(false);
                    setEditingAccount(null);
                  }}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-5 w-5" />
                </button>
              </div>

              <Formik
                initialValues={{
                  companyName: editingAccount.company_name || "",
                  domain: editingAccount.domain || "",
                  industry: editingAccount.industry || "",
                  companySize: editingAccount.company_size || "",
                  accountType: editingAccount.account_type || "prospect",
                  owner: editingAccount.owner || "",
                }}
                validationSchema={addAccountValidationSchema}
                onSubmit={(values, { setSubmitting }) => {
                  updateAccountMutation.mutate(
                    {
                      accountId: editingAccount.id,
                      data: {
                        company_name: values.companyName,
                        domain: values.domain,
                        industry: values.industry || null,
                        company_size: values.companySize || null,
                        account_type: values.accountType || null,
                        owner: values.owner || null,
                      },
                    },
                    {
                      onSuccess: () => {
                        setShowEditModal(false);
                        setEditingAccount(null);
                        setSubmitting(false);
                      },
                      onError: () => {
                        setSubmitting(false);
                      },
                    },
                  );
                }}>
                {({ isSubmitting, setFieldValue, values }) => (
                  <Form className="space-y-4">
                    <div>
                      <Input
                        name="companyName"
                        label="Company Name"
                        type="text"
                        placeholder="Enter company name"
                        className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <Input
                        name="domain"
                        label="Domain"
                        type="text"
                        placeholder="company.com"
                        className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                        required
                      />
                    </div>
                    <div>
                      <Select
                        name="industry"
                        label="Industry"
                        options={industryOptions}
                        placeholder="Select industry"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "industry",
                            selected ? selected.value : "",
                          );
                        }}
                        value={industryOptions.find(
                          (option) => option.value === values.industry,
                        )}
                      />
                    </div>
                    <div>
                      <Select
                        name="companySize"
                        label="Company Size"
                        options={companySizeOptions}
                        placeholder="Select size"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "companySize",
                            selected ? selected.value : "",
                          );
                        }}
                        value={companySizeOptions.find(
                          (option) => option.value === values.companySize,
                        )}
                      />
                    </div>
                    <div>
                      <Select
                        name="accountType"
                        label="Account Type"
                        options={vendorTypeOptions}
                        placeholder="Select type"
                        onChange={(selected: { value: string }) => {
                          setFieldValue(
                            "accountType",
                            selected ? selected.value : "",
                          );
                        }}
                        value={vendorTypeOptions.find(
                          (option) => option.value === values.accountType,
                        )}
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
                      />
                    </div>
                    <div className="flex gap-3 pt-4">
                      <Button
                        type="button"
                        variant="ghost"
                        onClick={() => {
                          setShowEditModal(false);
                          setEditingAccount(null);
                        }}
                        className="flex-1">
                        Cancel
                      </Button>
                      <Button
                        type="submit"
                        disabled={isSubmitting}
                        className="flex-1 bg-blue-600 hover:bg-blue-700">
                        {isSubmitting ? "Updating..." : "Update Account"}
                      </Button>
                    </div>
                  </Form>
                )}
              </Formik>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

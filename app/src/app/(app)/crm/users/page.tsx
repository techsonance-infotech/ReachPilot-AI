"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { CrmHeader } from "@/client/components/common/CrmHeader";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Avatar, AvatarFallback } from "@/client/components/ui/avatar";
import {
  Search,
  Plus,
  Trash2,
  Edit,
  Mail,
  Phone,
  Building,
  Users,
  X,
} from "lucide-react";
import apiClient from "@/client/services/api";
import { cn } from "@/client/utils/cn";
import { Spinner } from "@/client/components/ui/spinner";

interface CrmUser {
  id: string;
  workspace_id: string;
  user_id: string;
  display_name?: string;
  job_title?: string;
  phone_number?: string;
  mobile_number?: string;
  department?: string;
  bio?: string;
  is_active: boolean;
  email?: string;
  created_at: string;
  updated_at: string;
}

interface AvailableUser {
  user_id: string;
  email: string;
  display_name?: string;
}

// Initial state constant for new user form
const INITIAL_USER_STATE = {
  user_id: "",
  display_name: "",
  job_title: "",
  phone_number: "",
  mobile_number: "",
  department: "",
  bio: "",
};

export default function CrmUsersPage() {
  // Helper function to reset form state
  const resetForm = () => {
    setNewUser(INITIAL_USER_STATE);
    setValidationErrors({ phone_number: "", mobile_number: "" });
    setIsEditMode(false);
    setEditingUser(null);
  };
  const _router = useRouter();
  const queryClient = useQueryClient();
  const [searchTerm, setSearchTerm] = useState("");
  const [_selectedUsers, _setSelectedUsers] = useState<string[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [editingUser, setEditingUser] = useState<CrmUser | null>(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);

  // Form state for adding new CRM user
  const [newUser, setNewUser] = useState(INITIAL_USER_STATE);

  // Validation errors state
  const [validationErrors, setValidationErrors] = useState({
    phone_number: "",
    mobile_number: "",
  });

  // Fetch CRM users
  const {
    data: crmUsers = [],
    isLoading,
    error,
  } = useQuery({
    queryKey: ["crm-users"],
    queryFn: async (): Promise<CrmUser[]> => {
      return apiClient.get("/crm/crm-users");
    },
  });

  // Fetch available workspace users
  const { data: availableUsers = [] } = useQuery({
    queryKey: ["available-workspace-users"],
    queryFn: async (): Promise<AvailableUser[]> => {
      return apiClient.get("/crm/available-workspace-users");
    },
    enabled: showModal, // Fetch when modal is open (both create and edit)
  });

  // Add CRM user mutation
  const addUserMutation = useMutation({
    mutationFn: async (userData: typeof newUser) => {
      return apiClient.post("/crm/crm-users", userData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crm-users"] });
      queryClient.invalidateQueries({
        queryKey: ["available-workspace-users"],
      });
      setShowModal(false);
      resetForm();
    },
  });

  // Update CRM user mutation
  const updateUserMutation = useMutation({
    mutationFn: async ({
      id,
      data,
    }: {
      id: string;
      data: {
        display_name?: string;
        job_title?: string;
        phone_number?: string;
        mobile_number?: string;
        department?: string;
        bio?: string;
        is_active?: boolean;
      };
    }) => {
      return apiClient.put(`/crm/crm-user/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crm-users"] });
      setShowModal(false);
      resetForm();
    },
  });

  // Delete CRM user mutation
  const deleteUserMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiClient.delete(`/crm/crm-user/${userId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["crm-users"] });
      setShowDeleteConfirm(false);
      setUserToDelete(null);
    },
  });

  // Filtered users based on search
  const filteredUsers = crmUsers.filter(
    (user) =>
      user.display_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.job_title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      user.department?.toLowerCase().includes(searchTerm.toLowerCase()),
  );

  // Phone validation function
  const validatePhone = (phone: string): string => {
    if (!phone) {
      return "";
    }
    const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
    if (!phoneRegex.test(phone.replace(/[\s\-\(\)]/g, ""))) {
      return "Please enter a valid phone number";
    }
    return "";
  };

  // Handle form submission for both create and edit
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    // Validate phone numbers
    const phoneError = validatePhone(newUser.phone_number);
    const mobileError = validatePhone(newUser.mobile_number);
    setValidationErrors({
      phone_number: phoneError,
      mobile_number: mobileError,
    });

    // Only proceed if no validation errors and required fields are filled
    if (
      newUser.user_id &&
      newUser.display_name &&
      !phoneError &&
      !mobileError
    ) {
      if (isEditMode && editingUser) {
        // Update existing user
        updateUserMutation.mutate({
          id: editingUser.id,
          data: {
            display_name: newUser.display_name,
            job_title: newUser.job_title,
            phone_number: newUser.phone_number,
            mobile_number: newUser.mobile_number,
            department: newUser.department,
            bio: newUser.bio,
          },
        });
      } else {
        // Create new user
        addUserMutation.mutate(newUser);
      }
    }
  };

  // Handle edit button click
  const handleEditClick = (user: CrmUser) => {
    setEditingUser(user);
    setNewUser({
      user_id: user.user_id,
      display_name: user.display_name || "",
      job_title: user.job_title || "",
      phone_number: user.phone_number || "",
      mobile_number: user.mobile_number || "",
      department: user.department || "",
      bio: user.bio || "",
    });
    setIsEditMode(true);
    setShowModal(true);
  };

  // Handle delete confirmation
  const confirmDelete = () => {
    if (userToDelete) {
      deleteUserMutation.mutate(userToDelete);
    }
  };

  // Get user initials
  const getUserInitials = (user: CrmUser) => {
    if (user.display_name) {
      return user.display_name
        .split(" ")
        .map((n) => n[0])
        .join("")
        .toUpperCase();
    }
    if (user.email) {
      return user.email[0].toUpperCase();
    }
    return "?";
  };

  if (isLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B]">
        <div className="text-center">
          <Spinner size="xl" className="mx-auto" />
          <p className="mt-4 text-zinc-400">Loading CRM users...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0A0B]">
        <div className="text-center">
          <p className="text-red-400">
            Failed to load CRM users. Please try again.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0A0B]">
      {/* Fixed Header Section */}
      <div className="sticky top-0 z-10 border-b border-zinc-800/50 bg-zinc-900/20 px-6 py-6">
        <div className="max-w-full overflow-hidden">
          <CrmHeader
            title="CRM Users"
            subtext="Manage team members with access to CRM functionality and their profiles"
            search={
              <div className="relative w-80">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search users..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full rounded-lg border border-zinc-700 bg-zinc-800/50 py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-400 transition-all duration-200 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                />
              </div>
            }
            actions={
              <div className="flex items-center gap-4">
                {/* Action Buttons */}
                <div className="flex flex-shrink-0 items-center gap-3">
                  <button
                    onClick={() => {
                      setShowModal(true);
                      resetForm();
                    }}
                    className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-emerald-600/25 transition-all duration-200 hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/20">
                    <Plus className="h-4 w-4" />
                    Add CRM User
                  </button>
                </div>
              </div>
            }
          />
        </div>
      </div>

      <div className="px-6 py-6">
        {/* Users Grid */}
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredUsers.map((user) => (
            <div
              key={user.id}
              className="rounded-lg border border-zinc-800 bg-[#1C1C1E] p-6 transition-colors hover:border-zinc-600">
              <div className="mb-4 flex items-start justify-between">
                <Avatar className="h-12 w-12">
                  <AvatarFallback className="bg-gradient-to-br from-blue-500 to-purple-500 font-semibold text-white">
                    {getUserInitials(user)}
                  </AvatarFallback>
                </Avatar>

                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEditClick(user)}
                    className="h-8 w-8 p-0 text-zinc-400 hover:bg-zinc-700 hover:text-white">
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      setUserToDelete(user.id);
                      setShowDeleteConfirm(true);
                    }}
                    className="h-8 w-8 p-0 text-red-400 hover:bg-red-900/20 hover:text-red-300">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h3 className="text-lg font-semibold text-white">
                    {user.display_name || "Unnamed User"}
                  </h3>
                  {user.job_title && (
                    <p className="text-sm text-zinc-400">{user.job_title}</p>
                  )}
                </div>

                <div className="space-y-2">
                  {user.email && (
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Mail className="h-3 w-3 text-zinc-500" />
                      <span className="truncate">{user.email}</span>
                    </div>
                  )}

                  {user.phone_number && (
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Phone className="h-3 w-3 text-zinc-500" />
                      <span>{user.phone_number}</span>
                    </div>
                  )}

                  {user.department && (
                    <div className="flex items-center gap-2 text-sm text-zinc-300">
                      <Building className="h-3 w-3 text-zinc-500" />
                      <span>{user.department}</span>
                    </div>
                  )}
                </div>

                {user.bio && (
                  <p className="line-clamp-2 text-sm text-zinc-400">
                    {user.bio}
                  </p>
                )}

                <div className="pt-2">
                  <Badge
                    variant={user.is_active ? "default" : "secondary"}
                    className={cn(
                      "text-xs",
                      user.is_active
                        ? "border-green-800 bg-green-900/50 text-green-400"
                        : "border-zinc-600 bg-zinc-700 text-zinc-400",
                    )}>
                    {user.is_active ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredUsers.length === 0 && (
          <div className="py-12 text-center">
            <Users className="mx-auto mb-4 h-12 w-12 text-zinc-600" />
            <h3 className="mb-2 text-lg font-medium text-white">
              No CRM users found
            </h3>
            <p className="mb-4 text-zinc-400">
              {searchTerm
                ? "No users match your search criteria."
                : "Get started by adding your first CRM user."}
            </p>
            {!searchTerm && (
              <Button
                onClick={() => {
                  setShowModal(true);
                  resetForm();
                }}
                className="gap-2 bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4" />
                Add CRM User
              </Button>
            )}
          </div>
        )}

        {/* User Modal - Create or Edit */}
        {showModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="max-h-[90vh] w-full max-w-md overflow-y-auto rounded-lg border border-zinc-800 bg-[#1C1C1E] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  {isEditMode ? "Edit CRM User" : "Add CRM User"}
                </h3>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => {
                    setShowModal(false);
                    resetForm();
                  }}
                  className="text-zinc-400 hover:text-white">
                  <X className="h-4 w-4" />
                </Button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-400">
                    Workspace User <span className="text-red-500">*</span>
                  </label>
                  {isEditMode ? (
                    // In edit mode, show current user info in a read-only way
                    <div className="space-y-2">
                      <div className="rounded-md bg-[#2C2C2E] px-3 py-2 text-sm text-white">
                        {editingUser?.display_name ||
                          editingUser?.email ||
                          "Unknown User"}
                      </div>
                      <p className="text-xs text-zinc-400">
                        Workspace user cannot be changed when editing
                      </p>
                    </div>
                  ) : (
                    // In create mode, show the dropdown
                    <select
                      value={newUser.user_id}
                      onChange={(e) => {
                        const selectedUserId = e.target.value;
                        const selectedUser = availableUsers.find(
                          (user) => user.user_id === selectedUserId,
                        );
                        setNewUser((prev) => ({
                          ...prev,
                          user_id: selectedUserId,
                          display_name: selectedUser?.display_name || "",
                        }));
                      }}
                      className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-sm text-white focus:ring-2 focus:ring-blue-500"
                      required>
                      <option value="">Select a workspace user...</option>
                      {availableUsers.map((user) => (
                        <option key={user.user_id} value={user.user_id}>
                          {user.display_name || user.email}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-400">
                    Display Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={newUser.display_name}
                    onChange={(e) =>
                      setNewUser((prev) => ({
                        ...prev,
                        display_name: e.target.value,
                      }))
                    }
                    placeholder="John Smith"
                    className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-400">
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={newUser.job_title}
                    onChange={(e) =>
                      setNewUser((prev) => ({
                        ...prev,
                        job_title: e.target.value,
                      }))
                    }
                    placeholder="Sales Manager"
                    className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="mb-1 block text-sm font-medium text-zinc-400">
                      Phone
                    </label>
                    <input
                      type="tel"
                      value={newUser.phone_number}
                      onChange={(e) => {
                        const value = e.target.value;
                        setNewUser((prev) => ({
                          ...prev,
                          phone_number: value,
                        }));
                        // Real-time validation
                        const error = validatePhone(value);
                        setValidationErrors((prev) => ({
                          ...prev,
                          phone_number: error,
                        }));
                      }}
                      placeholder="+1 (555) 123-4567"
                      className={`w-full rounded-md border-0 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 ${
                        validationErrors.phone_number
                          ? "border border-red-500 bg-red-900/20"
                          : "bg-[#2C2C2E]"
                      }`}
                    />
                    {validationErrors.phone_number && (
                      <p className="mt-1 text-xs text-red-400">
                        {validationErrors.phone_number}
                      </p>
                    )}
                  </div>

                  <div>
                    <label className="mb-1 block text-sm font-medium text-zinc-400">
                      Mobile
                    </label>
                    <input
                      type="tel"
                      value={newUser.mobile_number}
                      onChange={(e) => {
                        const value = e.target.value;
                        setNewUser((prev) => ({
                          ...prev,
                          mobile_number: value,
                        }));
                        // Real-time validation
                        const error = validatePhone(value);
                        setValidationErrors((prev) => ({
                          ...prev,
                          mobile_number: error,
                        }));
                      }}
                      placeholder="+1 (555) 987-6543"
                      className={`w-full rounded-md border-0 px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500 ${
                        validationErrors.mobile_number
                          ? "border border-red-500 bg-red-900/20"
                          : "bg-[#2C2C2E]"
                      }`}
                    />
                    {validationErrors.mobile_number && (
                      <p className="mt-1 text-xs text-red-400">
                        {validationErrors.mobile_number}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-400">
                    Department
                  </label>
                  <input
                    type="text"
                    value={newUser.department}
                    onChange={(e) =>
                      setNewUser((prev) => ({
                        ...prev,
                        department: e.target.value,
                      }))
                    }
                    placeholder="Sales, Marketing, etc."
                    className="w-full rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-medium text-zinc-400">
                    Bio
                  </label>
                  <textarea
                    value={newUser.bio}
                    onChange={(e) =>
                      setNewUser((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    placeholder="Brief description about this user..."
                    rows={3}
                    className="w-full resize-none rounded-md border-0 bg-[#2C2C2E] px-3 py-2 text-sm text-white placeholder-zinc-500 focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div className="flex justify-end gap-3 pt-4">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => {
                      setShowModal(false);
                      resetForm();
                    }}
                    className="text-zinc-400 hover:text-white">
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={
                      (isEditMode
                        ? updateUserMutation.isPending
                        : addUserMutation.isPending) ||
                      !newUser.user_id ||
                      !newUser.display_name
                    }>
                    {isEditMode
                      ? updateUserMutation.isPending
                        ? "Updating..."
                        : "Update User"
                      : addUserMutation.isPending
                        ? "Adding..."
                        : "Add User"}
                  </Button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Delete Confirmation Modal */}
        {showDeleteConfirm && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="w-full max-w-md rounded-lg border border-zinc-800 bg-[#1C1C1E] p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">
                  Deactivate CRM User
                </h3>
              </div>

              <div className="mb-6">
                <p className="text-zinc-300">
                  Are you sure you want to deactivate this CRM user?
                </p>
                <p className="mt-2 text-sm text-zinc-400">
                  They will lose access to CRM functionality but their data will
                  be preserved.
                </p>
              </div>

              <div className="flex justify-end gap-3">
                <Button
                  variant="ghost"
                  onClick={() => setShowDeleteConfirm(false)}
                  className="text-zinc-400 hover:text-white">
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={confirmDelete}
                  disabled={deleteUserMutation.isPending}
                  className="bg-red-600 hover:bg-red-700">
                  {deleteUserMutation.isPending
                    ? "Deactivating..."
                    : "Deactivate"}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

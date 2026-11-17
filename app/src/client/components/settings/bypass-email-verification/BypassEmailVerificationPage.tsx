"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { TitleHeader } from "@/client/components/common/TitleHeader";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Textarea } from "@/client/components/ui/textarea";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Shield, Plus, Trash2, Edit2, AlertCircle } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { Spinner } from "../../ui/spinner";

interface BypassEmailVerification {
  id: string;
  email: string;
  reason: string;
  created_at: string;
  created_by: string;
}

export function BypassEmailVerificationPage() {
  const { isSuperAdmin, isLoading: isCheckingAdmin } = useSuperAdmin();
  const queryClient = useQueryClient();
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingEmail, setEditingEmail] =
    useState<BypassEmailVerification | null>(null);
  const [newEmail, setNewEmail] = useState("");
  const [newReason, setNewReason] = useState("");

  // Fetch bypass emails
  const { data: bypassEmails, isLoading } = useQuery({
    queryKey: ["bypass-email-verification"],
    queryFn: async () => {
      const response = await fetch("/api/bypass-email-verification");
      if (!response.ok) {
        throw new Error("Failed to fetch bypass emails");
      }
      const data = await response.json();
      return data.bypassEmails; // Extract the bypassEmails array from the response
    },
    enabled: isSuperAdmin,
  });

  // Add bypass email mutation
  const addBypassEmail = useMutation({
    mutationFn: async (data: { email: string; reason: string }) => {
      const response = await fetch("/api/bypass-email-verification", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to add bypass email");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["bypass-email-verification"],
      });
      toast.success("Bypass email added successfully");
      setIsAddModalOpen(false);
      setNewEmail("");
      setNewReason("");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Update bypass email mutation
  const updateBypassEmail = useMutation({
    mutationFn: async (data: { id: string; reason: string }) => {
      const response = await fetch(
        `/api/bypass-email-verification/${data.id}`,
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ reason: data.reason }),
        },
      );
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to update bypass email");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["bypass-email-verification"],
      });
      toast.success("Bypass email updated successfully");
      setIsEditModalOpen(false);
      setEditingEmail(null);
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  // Delete bypass email mutation
  const deleteBypassEmail = useMutation({
    mutationFn: async (id: string) => {
      const response = await fetch(`/api/bypass-email-verification/${id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to delete bypass email");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["bypass-email-verification"],
      });
      toast.success("Bypass email removed successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleAddEmail = () => {
    if (!newEmail.trim() || !newReason.trim()) {
      toast.error("Please provide both email and reason");
      return;
    }
    addBypassEmail.mutate({ email: newEmail.trim(), reason: newReason.trim() });
  };

  const handleUpdateEmail = () => {
    if (!editingEmail || !editingEmail.reason.trim()) {
      toast.error("Please provide a reason");
      return;
    }
    updateBypassEmail.mutate({
      id: editingEmail.id,
      reason: editingEmail.reason,
    });
  };

  const handleDeleteEmail = (id: string) => {
    if (confirm("Are you sure you want to remove this bypass email?")) {
      deleteBypassEmail.mutate(id);
    }
  };

  // Show loading state while checking admin status
  if (isCheckingAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="text-center">
          <Spinner className="mx-auto mb-3" size="lg" />
          <p className="text-gray-400">Checking permissions...</p>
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
              <Shield className="mx-auto mb-4 h-12 w-12 text-red-500" />
              <h2 className="mb-2 text-xl font-semibold text-white">
                Access Denied
              </h2>
              <p className="text-gray-400">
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
        title="Bypass Email Verification"
        subtext="Manage emails that can bypass MillionVerifier validation. Only super admins can access this feature."
      />

      <div className="mx-auto max-w-6xl px-12 pb-6">
        <div className="mb-6">
          <div className="mb-4 flex items-center gap-2">
            <AlertCircle className="h-5 w-5 text-amber-500" />
            <p className="text-sm text-amber-200">
              Emails added here will bypass MillionVerifier validation during
              registration.
            </p>
          </div>

          <Dialog open={isAddModalOpen} onOpenChange={setIsAddModalOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-600 hover:bg-blue-700">
                <Plus className="mr-2 h-4 w-4" />
                Add Bypass Email
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Bypass Email</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    placeholder="user@example.com"
                    value={newEmail}
                    onChange={(e) => setNewEmail(e.target.value)}
                    className="border-zinc-700 bg-zinc-800"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Reason
                  </label>
                  <Textarea
                    placeholder="Why should this email bypass verification?"
                    value={newReason}
                    onChange={(e) => setNewReason(e.target.value)}
                    className="border-zinc-700 bg-zinc-800"
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsAddModalOpen(false)}
                    disabled={addBypassEmail.isPending}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleAddEmail}
                    disabled={addBypassEmail.isPending}>
                    {addBypassEmail.isPending ? "Adding..." : "Add Email"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <Card className="border-zinc-800 bg-zinc-900">
          <CardHeader>
            <CardTitle className="text-white">Bypass Email List</CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="py-8 text-center">
                <div className="mx-auto mb-4 h-8 w-8 animate-spin rounded-full border-b-2 border-blue-600"></div>
                <p className="text-gray-400">Loading bypass emails...</p>
              </div>
            ) : !bypassEmails?.length ? (
              <div className="py-8 text-center">
                <p className="text-gray-400">No bypass emails configured</p>
              </div>
            ) : (
              <div className="space-y-4">
                {bypassEmails.map((email: BypassEmailVerification) => (
                  <div
                    key={email.id}
                    className="flex items-center justify-between rounded-lg bg-zinc-800 p-4">
                    <div className="flex-1">
                      <h3 className="font-medium text-white">{email.email}</h3>
                      <p className="mt-1 text-sm text-gray-400">
                        {email.reason}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Added {new Date(email.created_at).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setEditingEmail(email);
                          setIsEditModalOpen(true);
                        }}>
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => handleDeleteEmail(email.id)}
                        disabled={deleteBypassEmail.isPending}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Edit Modal */}
        <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle>Edit Bypass Email</DialogTitle>
            </DialogHeader>
            {editingEmail && (
              <div className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Email Address
                  </label>
                  <Input
                    type="email"
                    value={editingEmail.email}
                    disabled
                    className="border-zinc-700 bg-zinc-800 opacity-50"
                  />
                </div>
                <div>
                  <label className="mb-2 block text-sm font-medium text-gray-300">
                    Reason
                  </label>
                  <Textarea
                    value={editingEmail.reason}
                    onChange={(e) =>
                      setEditingEmail({
                        ...editingEmail,
                        reason: e.target.value,
                      })
                    }
                    className="border-zinc-700 bg-zinc-800"
                    rows={3}
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button
                    variant="outline"
                    onClick={() => {
                      setIsEditModalOpen(false);
                      setEditingEmail(null);
                    }}
                    disabled={updateBypassEmail.isPending}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUpdateEmail}
                    disabled={updateBypassEmail.isPending}>
                    {updateBypassEmail.isPending ? "Updating..." : "Update"}
                  </Button>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

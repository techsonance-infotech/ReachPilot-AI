"use client";

import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { workspaceApi } from "@/client/api/query-keys/workspace";
import { superAdminApi } from "@/client/api/query-keys/super-admin";
import { useSuperAdminChangeWorkspace } from "@/client/api/mutations/super-admin";
import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { WorkspaceRow } from "@reachpilot-ai/db";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Badge } from "@/client/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Shield, Crown, Building, Settings } from "lucide-react";

export function SuperAdminWorkspacePickerSettings() {
  const { isSuperAdmin } = useSuperAdmin();
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const router = useRouter();

  const { data: currentWorkspace } = useQuery(workspaceApi.current);
  const { mutateAsync: switchWorkspace, isPending } =
    useSuperAdminChangeWorkspace();

  // Fetch all workspaces for super-admin when they are a super-admin
  const {
    data: superAdminWorkspaces,
    error: _error,
    isLoading: _isLoading,
  } = useQuery({
    ...superAdminApi.allWorkspaces,
    enabled: isSuperAdmin,
  });

  if (!isSuperAdmin) {
    return null;
  }

  const filteredWorkspaces =
    searchQuery === ""
      ? (superAdminWorkspaces ?? [])
      : (superAdminWorkspaces?.filter(
          (workspace) =>
            workspace.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (workspace.owner_email &&
              workspace.owner_email
                .toLowerCase()
                .includes(searchQuery.toLowerCase())),
        ) ?? []);

  const handleWorkspaceSwitch = async (workspace: WorkspaceRow) => {
    try {
      await switchWorkspace(workspace.id);
      toast.success(`Switched to workspace: ${workspace.name}`);
      setIsOpen(false);
      router.push("/dashboard");
    } catch (_error) {
      toast.error("Failed to switch workspace");
    }
  };

  return (
    <div className="mb-6">
      <div className="relative isolate overflow-hidden rounded-2xl border border-yellow-500/20 bg-gradient-to-br from-yellow-900/10 via-orange-900/10 to-red-900/10 p-5 shadow-[0_15px_35px_rgba(0,0,0,0.4)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-r from-yellow-600 to-orange-600">
              <Shield className="h-5 w-5 text-white" />
            </div>
            <div>
              <h3 className="flex items-center text-lg font-semibold text-yellow-300">
                <Crown className="mr-2 h-4 w-4" />
                Super Admin Controls
              </h3>
              <p className="text-sm text-yellow-200/70">
                Administrative access to all workspaces
              </p>
            </div>
          </div>

          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <button className="flex items-center space-x-2 rounded-lg border border-yellow-500/50 bg-gradient-to-r from-yellow-600/20 to-orange-600/20 px-4 py-2 text-sm font-medium text-yellow-300 transition-all hover:border-yellow-400/70 hover:from-yellow-600/30 hover:to-orange-600/30">
                <Settings className="h-4 w-4" />
                <span>Switch Workspace</span>
                <Badge
                  variant="outline"
                  className="ml-2 border-yellow-500/50 text-xs text-yellow-300">
                  {superAdminWorkspaces?.length || 0} Available
                </Badge>
              </button>
            </DialogTrigger>

            <DialogContent className="gap-0 bg-[#0f0f0f] p-0 sm:max-w-[700px]">
              <DialogHeader className="border-b border-zinc-800 p-6 pb-4">
                <DialogTitle className="flex items-center space-x-2 text-xl">
                  <Crown className="h-5 w-5 text-yellow-400" />
                  <span>Super Admin - Switch Workspace</span>
                </DialogTitle>
                <DialogDescription className="text-yellow-200/70">
                  As a super admin, you can access any workspace in the system.
                  Select a workspace to switch to with automatic Owner
                  privileges.
                </DialogDescription>
              </DialogHeader>

              <div className="border-b border-zinc-800 p-4">
                <Input
                  type="text"
                  placeholder="Search workspaces by name or owner email..."
                  className="h-auto w-full rounded-md border border-[#ffffff14] bg-[#27272a80] px-3.5 py-2.5 text-sm text-white focus:!shadow-none"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              <div className="max-h-[400px] overflow-auto">
                {filteredWorkspaces.map((workspace) => {
                  const isCurrentWorkspace =
                    workspace.id === currentWorkspace?.id;

                  return (
                    <div
                      key={`super-admin-workspace-${workspace.id}`}
                      className="flex items-center gap-4 border-b border-zinc-800/50 p-4 transition-colors hover:bg-zinc-800/20">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-yellow-600 to-orange-600">
                        <Building className="h-5 w-5 text-white" />
                      </div>

                      <div className="flex-1 overflow-hidden">
                        <div className="flex items-center space-x-2 truncate">
                          <span className="truncate text-base font-medium text-white">
                            {workspace.name}
                          </span>
                          {isCurrentWorkspace && (
                            <Badge
                              variant="outline"
                              className="border-blue-500/50 text-xs text-blue-400">
                              Current
                            </Badge>
                          )}
                          <Badge
                            variant="outline"
                            className="border-yellow-500/50 text-xs text-yellow-300">
                            Admin Access
                          </Badge>
                        </div>
                        <div className="mt-1 flex items-center space-x-4 text-sm text-zinc-400">
                          <span>
                            Owner: {workspace.owner_email || "Unknown"}
                          </span>
                          <span>•</span>
                          <span>ID: {workspace.id.substring(0, 8)}...</span>
                          <span>•</span>
                          <span>
                            Created:{" "}
                            {new Date(
                              workspace.created_at,
                            ).toLocaleDateString()}
                          </span>
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          if (!isCurrentWorkspace && !isPending) {
                            handleWorkspaceSwitch(workspace);
                          }
                        }}
                        disabled={isCurrentWorkspace || isPending}
                        className={`rounded-md px-6 py-2 text-sm font-medium transition-colors ${
                          isCurrentWorkspace
                            ? "cursor-default border border-blue-800 bg-blue-900/30 text-blue-400"
                            : "bg-yellow-600 text-white hover:bg-yellow-500 disabled:opacity-50"
                        }`}>
                        {isCurrentWorkspace
                          ? "CURRENT"
                          : isPending
                            ? "Switching..."
                            : "Switch"}
                      </button>
                    </div>
                  );
                })}

                {filteredWorkspaces.length === 0 && (
                  <div className="p-8 text-center text-zinc-400">
                    <Building className="mx-auto mb-4 h-12 w-12 opacity-50" />
                    <p className="mb-2 text-lg font-medium">
                      No workspaces found
                    </p>
                    <p className="text-sm">
                      {searchQuery
                        ? "No workspaces match your search criteria"
                        : "No workspaces available"}
                    </p>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

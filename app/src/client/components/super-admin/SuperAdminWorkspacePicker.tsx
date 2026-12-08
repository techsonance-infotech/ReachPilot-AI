"use client";

import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { useQuery } from "@tanstack/react-query";
import { superAdminApi } from "@/client/api/query-keys/super-admin";
import { useSuperAdminChangeWorkspace } from "@/client/api/mutations/super-admin";
import { useState } from "react";
import { Crown, Building2 } from "lucide-react";
import { cn } from "@/client/utils/cn";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Badge } from "@/client/components/ui/badge";
import toast from "react-hot-toast";
import { useRouter } from "next/navigation";

export default function SuperAdminWorkspacePicker() {
  const { isSuperAdmin } = useSuperAdmin();
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const router = useRouter();

  const { data: workspaces, isLoading } = useQuery({
    ...superAdminApi.allMyWorkspaces,
    enabled: isSuperAdmin,
  });

  const switchWorkspaceMutation = useSuperAdminChangeWorkspace();

  if (!isSuperAdmin) {
    return null;
  }

  const filteredWorkspaces =
    workspaces?.filter(
      (workspace) =>
        workspace.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (workspace.owner_email
          ?.toLowerCase()
          .includes(searchTerm.toLowerCase()) ??
          false),
    ) || [];

  const handleWorkspaceSwitch = async (
    workspaceId: string,
    workspaceName: string,
  ) => {
    try {
      await switchWorkspaceMutation.mutateAsync(workspaceId);
      toast.success(`Switched to workspace: ${workspaceName}`);
      setIsOpen(false);
      setSearchTerm("");
      router.push("/dashboard");
    } catch (_error) {
      toast.error("Failed to switch workspace");
    }
  };

  return (
    <div className="px-3 py-2">
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogTrigger asChild>
          <button
            className={cn(
              "group flex w-full items-center gap-3 rounded-[6px] px-4 py-3 leading-[21px]",
              "text-[#b4b4bee6] duration-200 ease-in-out hover:text-[#dcdce6f2]",
              "transition-colors hover:bg-[#23232880]",
            )}>
            <Crown className="h-5 w-5 text-orange-400" />
            <span className="text-sm">Super Admin</span>
            <Badge
              variant="outline"
              className="ml-auto border-orange-500/50 text-xs text-orange-300">
              {workspaces?.length || 0}
            </Badge>
          </button>
        </DialogTrigger>

        <DialogContent className="gap-0 bg-[#0f0f0f] p-0 sm:max-w-[600px]">
          <DialogHeader className="border-b border-zinc-800 p-6 pb-4">
            <DialogTitle className="flex items-center space-x-2 text-xl">
              <Crown className="h-5 w-5 text-orange-400" />
              <span>Super Admin - Switch Workspace</span>
            </DialogTitle>
            <DialogDescription className="text-orange-200/70">
              As a super admin, you can access any workspace in the system with
              automatic Owner privileges.
            </DialogDescription>
          </DialogHeader>

          <div className="border-b border-zinc-800 p-4">
            <Input
              type="text"
              placeholder="Search workspaces by name or owner email..."
              className="h-auto w-full rounded-md border border-[#ffffff14] bg-[#27272a80] px-3.5 py-2.5 text-sm text-white focus:!shadow-none"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>

          <div className="max-h-[400px] overflow-auto">
            {isLoading ? (
              <div className="flex items-center justify-center p-8">
                <div className="h-6 w-6 animate-spin rounded-full border-2 border-orange-500 border-t-transparent"></div>
              </div>
            ) : filteredWorkspaces.length === 0 ? (
              <div className="p-8 text-center text-zinc-400">
                <Building2 className="mx-auto mb-4 h-12 w-12 opacity-50" />
                <p className="mb-2 text-lg font-medium">No workspaces found</p>
                <p className="text-sm">
                  {searchTerm
                    ? "No workspaces match your search criteria"
                    : "No workspaces available"}
                </p>
              </div>
            ) : (
              filteredWorkspaces.map((workspace) => (
                <div
                  key={workspace.id}
                  className="flex items-center gap-4 border-b border-zinc-800/50 p-4 transition-colors hover:bg-zinc-800/20">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-gradient-to-br from-orange-500 to-red-500">
                    <Building2 className="h-5 w-5 text-white" />
                  </div>

                  <div className="flex-1 overflow-hidden">
                    <div className="flex items-center space-x-2 truncate">
                      <span className="truncate text-base font-medium text-white">
                        {workspace.name}
                      </span>
                      <Badge
                        variant="outline"
                        className="border-orange-500/50 text-xs text-orange-300">
                        Admin Access
                      </Badge>
                    </div>
                    <div className="mt-1 flex items-center space-x-4 text-sm text-zinc-400">
                      <span>Owner: {workspace.owner_email || "Unknown"}</span>
                      <span>•</span>
                      <span>{workspace.member_count} members</span>
                      <span>•</span>
                      <span>
                        {new Date(workspace.created_at).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  <button
                    onClick={() =>
                      handleWorkspaceSwitch(workspace.id, workspace.name)
                    }
                    disabled={switchWorkspaceMutation.isPending}
                    className="rounded-md bg-orange-600 px-6 py-2 text-sm font-medium text-white transition-colors hover:bg-orange-500 disabled:opacity-50">
                    {switchWorkspaceMutation.isPending
                      ? "Switching..."
                      : "Switch"}
                  </button>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

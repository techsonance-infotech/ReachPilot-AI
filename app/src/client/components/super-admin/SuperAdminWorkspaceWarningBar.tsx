"use client";

import { useSuperAdmin } from "@/client/hooks/useSuperAdmin";
import { useQuery } from "@tanstack/react-query";
import { superAdminApi } from "@/client/api/query-keys/super-admin";
import { useSuperAdminChangeWorkspace } from "@/client/api/mutations/super-admin";
import { AlertTriangle, ArrowLeft } from "lucide-react";
import { useState } from "react";
import { cn } from "@/client/utils/cn";

export default function SuperAdminWorkspaceWarningBar() {
  const { isSuperAdmin } = useSuperAdmin();
  const [isVisible, setIsVisible] = useState(true);

  const { data: workspaceOwnership } = useQuery({
    ...superAdminApi.workspaceOwnership,
    enabled: isSuperAdmin === true,
  });

  const switchWorkspace = useSuperAdminChangeWorkspace();

  // Don't show the bar if:
  // 1. User is not a super-admin
  // 2. User is viewing their own workspace
  // 3. User has dismissed the warning
  if (
    !isSuperAdmin ||
    !workspaceOwnership ||
    workspaceOwnership.isViewingOwnWorkspace ||
    !isVisible
  ) {
    return null;
  }

  const handleSwitchBack = () => {
    if (workspaceOwnership.superAdminWorkspaces.length > 0) {
      const ownWorkspace = workspaceOwnership.superAdminWorkspaces[0];
      switchWorkspace.mutate(ownWorkspace.id);
    }
  };

  return (
    <div className="border-b border-orange-600 bg-gradient-to-r from-orange-500 to-red-500 text-white shadow-lg">
      <div className="container mx-auto px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span className="font-medium">Super Admin Mode</span>
            </div>
            <div className="text-sm opacity-90">
              You are viewing{" "}
              <strong>{workspaceOwnership.currentWorkspace.name}</strong>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            {workspaceOwnership.superAdminWorkspaces.length > 0 && (
              <button
                onClick={handleSwitchBack}
                disabled={switchWorkspace.isPending}
                className={cn(
                  "flex items-center space-x-2 rounded-md px-3 py-1.5 text-sm font-medium",
                  "bg-white/20 transition-colors hover:bg-white/30",
                  "disabled:cursor-not-allowed disabled:opacity-50",
                )}>
                <ArrowLeft className="h-4 w-4" />
                <span>
                  {switchWorkspace.isPending ? "Switching..." : "Switch Back"}
                </span>
              </button>
            )}

            <button
              onClick={() => setIsVisible(false)}
              className="rounded-md p-1 text-white/80 transition-colors hover:bg-white/10 hover:text-white"
              aria-label="Dismiss warning">
              <svg
                className="h-4 w-4"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24">
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

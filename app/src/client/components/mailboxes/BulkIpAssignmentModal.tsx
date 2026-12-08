"use client";

import { useState, useMemo, useCallback, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/client/components/ui/tabs";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Badge } from "@/client/components/ui/badge";
import { Globe, Users, CheckCircle, Loader2 } from "lucide-react";
import { emailProxiesApi } from "@/client/api/query-keys/emailProxies";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { useBulkAssignIpToMailboxes } from "@/client/api/mutations/mailbox";
import { MailboxRow } from "@reachpilot-ai/db";
import toast from "react-hot-toast";

interface BulkIpAssignmentModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

interface IpAssignment {
  ipId: string;
  ipAddress: string;
  mailboxIds: string[];
}

export function BulkIpAssignmentModal({
  isOpen,
  onClose,
  onSuccess,
}: BulkIpAssignmentModalProps) {
  const [activeTab, setActiveTab] = useState<"auto" | "manual">("auto");
  const [manualAssignments, setManualAssignments] = useState<
    Record<string, string[]>
  >({});
  const [showOnlyUnassigned, setShowOnlyUnassigned] = useState(false);

  // Get available IPs
  const { data: emailProxies = [] } = useQuery(emailProxiesApi.all);
  
  // Get all mailboxes for selection
  const { data: allMailboxes = [] } = useQuery({
    ...mailboxApi.all._ctx.allForFilters,
    staleTime: 5 * 60 * 1000,
  });

  const bulkAssignMutation = useBulkAssignIpToMailboxes();

  // Clear manual assignments and reset filter when modal opens
  useEffect(() => {
    if (isOpen) {
      setManualAssignments({});
      setShowOnlyUnassigned(false);
    }
  }, [isOpen]);

  // Filter mailboxes based on criteria
  const availableMailboxes = useMemo(
    () => {
      let filtered = allMailboxes.filter((mailbox) => !mailbox.deleted_at);
      
      // If showing only unassigned, filter out mailboxes that already have an IP
      if (showOnlyUnassigned) {
        filtered = filtered.filter((mailbox) => !mailbox.email_proxy_id);
      }
      
      return filtered;
    },
    [allMailboxes, showOnlyUnassigned]
  );

  // Auto-assign logic: evenly distribute mailboxes across available IPs
  const autoAssignments = useMemo((): IpAssignment[] => {
    if (emailProxies.length === 0 || availableMailboxes.length === 0) {
      return [];
    }

    const assignments: IpAssignment[] = [];
    const mailboxesPerIp = Math.ceil(availableMailboxes.length / emailProxies.length);

    emailProxies.forEach((ip, index) => {
      const startIndex = index * mailboxesPerIp;
      const endIndex = Math.min(startIndex + mailboxesPerIp, availableMailboxes.length);
      const assignedMailboxes = availableMailboxes.slice(startIndex, endIndex);

      assignments.push({
        ipId: ip.id,
        ipAddress: ip.ip_address || "Unknown IP",
        mailboxIds: assignedMailboxes.map((mb) => mb.id),
      });
    });

    return assignments;
  }, [emailProxies, availableMailboxes]);

  // Manual assignment handlers
  const toggleMailboxForIp = useCallback(
    (ipId: string, mailboxId: string) => {
      setManualAssignments((prev) => {
        const currentAssignments = prev[ipId] || [];
        const isAssigned = currentAssignments.includes(mailboxId);
        
        if (isAssigned) {
          return {
            ...prev,
            [ipId]: currentAssignments.filter((id) => id !== mailboxId),
          };
        } else {
          return {
            ...prev,
            [ipId]: [...currentAssignments, mailboxId],
          };
        }
      });
    },
    []
  );

  const isMailboxAssignedToIp = useCallback(
    (ipId: string, mailboxId: string) => {
      return manualAssignments[ipId]?.includes(mailboxId) || false;
    },
    [manualAssignments]
  );

  const getMailboxesForIp = useCallback(
    (ipId: string) => {
      return (manualAssignments[ipId] || []).map((mailboxId) =>
        availableMailboxes.find((mb) => mb.id === mailboxId)
      ).filter(Boolean) as MailboxRow[];
    },
    [manualAssignments, availableMailboxes]
  );

  // Get available mailboxes for a specific IP (excluding those already assigned to other IPs)
  const getAvailableMailboxesForIp = useCallback(
    (ipId: string) => {
      // Get all mailbox IDs that are assigned to other IPs
      const assignedToOtherIps = Object.entries(manualAssignments)
        .filter(([otherIpId]) => otherIpId !== ipId)
        .flatMap(([, mailboxIds]) => mailboxIds);

      // Filter out mailboxes that are already assigned to other IPs
      return availableMailboxes.filter(
        (mailbox) => !assignedToOtherIps.includes(mailbox.id)
      );
    },
    [manualAssignments, availableMailboxes]
  );

  // Get assignments based on current tab
  const currentAssignments = useMemo(() => {
    if (activeTab === "auto") {
      return autoAssignments;
    }

    return emailProxies.map((ip) => ({
      ipId: ip.id,
      ipAddress: ip.ip_address || "Unknown IP",
      mailboxIds: manualAssignments[ip.id] || [],
    }));
  }, [activeTab, autoAssignments, emailProxies, manualAssignments]);

  const handleAssign = async () => {
    try {
      const assignments = currentAssignments.filter(
        (assignment) => assignment.mailboxIds.length > 0
      );

      if (assignments.length === 0) {
        toast.error("Please select at least one mailbox to assign");
        return;
      }

      // Flatten assignments for API call
      const allAssignments = assignments.flatMap((assignment) =>
        assignment.mailboxIds.map((mailboxId) => ({
          mailboxId,
          emailProxyId: assignment.ipId,
        }))
      );

      await bulkAssignMutation.mutateAsync(allAssignments);
      
      // Clear manual assignments after successful assignment
      setManualAssignments({});
      
      onSuccess();
      onClose();
    } catch (_error) {
      toast.error("Failed to assign IPs to mailboxes");
    }
  };

  const totalAssignedMailboxes = currentAssignments.reduce(
    (total, assignment) => total + assignment.mailboxIds.length,
    0
  );

  const hasOverlappingAssignments = useMemo(() => {
    const allAssignedIds = currentAssignments.flatMap((a) => a.mailboxIds);
    return allAssignedIds.length !== new Set(allAssignedIds).size;
  }, [currentAssignments]);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-4xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Globe className="h-5 w-5 text-blue-400" />
            Bulk IP Assignment
          </DialogTitle>
          <DialogDescription>
            Assign dedicated IPs to multiple mailboxes at once. Choose between
            automatic distribution or manual assignment.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Filter Options */}
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="show-only-unassigned"
                checked={showOnlyUnassigned}
                onCheckedChange={(checked) => setShowOnlyUnassigned(checked as boolean)}
              />
              <label
                htmlFor="show-only-unassigned"
                className="text-sm text-gray-300 cursor-pointer"
              >
                Show only mailboxes without IP assignment
              </label>
            </div>
            {showOnlyUnassigned && (
              <p className="text-xs text-gray-400 mt-2">
                Only mailboxes that don't have any dedicated IP assigned will be shown for assignment.
              </p>
            )}
          </div>

          <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as "auto" | "manual")}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="auto" className="flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                Auto Assign
              </TabsTrigger>
              <TabsTrigger value="manual" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                Manual Assign
              </TabsTrigger>
            </TabsList>

            <TabsContent value="auto" className="space-y-4">
              <div className="bg-blue-50/10 border border-blue-200/20 rounded-lg p-4 h-96">
                <h3 className="font-medium text-blue-400 mb-2">
                  Automatic Distribution Preview
                </h3>
                <p className="text-sm text-gray-300 mb-4">
                  {showOnlyUnassigned 
                    ? "Unassigned mailboxes will be evenly distributed across your available dedicated IPs."
                    : "Mailboxes will be evenly distributed across your available dedicated IPs."
                  } Each IP will handle approximately{" "}
                  {emailProxies.length > 0 && availableMailboxes.length > 0
                    ? Math.ceil(availableMailboxes.length / emailProxies.length)
                    : 0}{" "}
                  mailboxes.
                </p>

                <div className="space-y-3 h-64 overflow-y-auto pr-2">
                  {autoAssignments.map((assignment) => (
                    <div
                      key={assignment.ipId}
                      className="flex items-center justify-between bg-gray-800/50 rounded-lg p-3"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                        <span className="font-medium text-white">
                          {assignment.ipAddress}
                        </span>
                        <Badge variant="secondary" className="text-xs">
                          {assignment.mailboxIds.length} mailbox
                          {assignment.mailboxIds.length !== 1 ? "es" : ""}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-400">
                        {assignment.mailboxIds.length > 0
                          ? assignment.mailboxIds
                              .map((id) =>
                                availableMailboxes.find((mb) => mb.id === id)?.email
                              )
                              .filter(Boolean)
                              .slice(0, 3)
                              .join(", ") +
                            (assignment.mailboxIds.length > 3 ? "..." : "")
                          : "No mailboxes"}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            <TabsContent value="manual" className="space-y-4">
              <div className="bg-amber-50/10 border border-amber-200/20 rounded-lg p-4 h-96">
                <h3 className="font-medium text-amber-400 mb-2">
                  Manual Assignment
                </h3>
                <p className="text-sm text-gray-300 mb-4">
                  {showOnlyUnassigned 
                    ? "Select which unassigned mailboxes should be assigned to each dedicated IP."
                    : "Select which mailboxes should be assigned to each dedicated IP."
                  } You can assign multiple mailboxes to the same IP.
                </p>

                <div className="space-y-4 h-64 overflow-y-auto pr-2">
                  {emailProxies.map((ip) => {
                    const assignedMailboxes = getMailboxesForIp(ip.id);
                    
                    return (
                      <div
                        key={ip.id}
                        className="bg-gray-800/50 rounded-lg p-4"
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className="w-3 h-3 rounded-full bg-blue-400"></div>
                          <span className="font-medium text-white">
                            {ip.ip_address || "Unknown IP"}
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {assignedMailboxes.length} mailbox
                            {assignedMailboxes.length !== 1 ? "es" : ""}
                          </Badge>
                        </div>

                        <div className="grid grid-cols-2 gap-2 max-h-32 overflow-y-auto">
                          {getAvailableMailboxesForIp(ip.id).map((mailbox) => (
                            <div
                              key={mailbox.id}
                              className="flex items-center space-x-2 p-2 rounded hover:bg-gray-700/50"
                            >
                              <Checkbox
                                id={`${ip.id}-${mailbox.id}`}
                                checked={isMailboxAssignedToIp(ip.id, mailbox.id)}
                                onCheckedChange={() =>
                                  toggleMailboxForIp(ip.id, mailbox.id)
                                }
                              />
                              <label
                                htmlFor={`${ip.id}-${mailbox.id}`}
                                className="text-sm text-gray-300 cursor-pointer flex-1 truncate"
                              >
                                {mailbox.email}
                              </label>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </TabsContent>
          </Tabs>

          {/* Assignment Summary */}
          <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700/50">
            <h3 className="font-medium text-white mb-2">Assignment Summary</h3>
            <div className="space-y-2">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-300">
                  Total mailboxes to be assigned: {totalAssignedMailboxes}
                </span>
                {hasOverlappingAssignments && (
                  <span className="text-amber-400 flex items-center gap-1">
                    <Users className="h-3 w-3" />
                    Some mailboxes assigned to multiple IPs
                  </span>
                )}
              </div>
              {showOnlyUnassigned && (
                <div className="text-xs text-gray-400">
                  Showing {availableMailboxes.length} unassigned mailboxes out of {allMailboxes.filter(mb => !mb.deleted_at).length} total mailboxes
                </div>
              )}
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleAssign}
              disabled={
                bulkAssignMutation.isPending ||
                totalAssignedMailboxes === 0 ||
                emailProxies.length === 0
              }
            >
              {bulkAssignMutation.isPending ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Assigning...
                </>
              ) : (
                <>
                  <CheckCircle className="mr-2 h-4 w-4" />
                  Assign IPs ({totalAssignedMailboxes})
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

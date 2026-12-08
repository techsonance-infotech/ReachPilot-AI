"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Badge } from "@/client/components/ui/badge";
import { Search, Trash2, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { MailboxRow } from "@reachpilot-ai/db";
import { MailboxDeletionContext } from "@/server/components/mailboxes/database";
import { useBulkDeleteMailboxes } from "@/client/api/mutations/mailbox";

interface BulkMailboxDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface MailboxWithDeletionContext extends MailboxRow {
  deletionContext?: MailboxDeletionContext;
  canDeleteImmediately?: boolean;
}

export function BulkMailboxDeleteModal({
  isOpen,
  onClose,
  onSuccess,
}: BulkMailboxDeleteModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMailboxes, setSelectedMailboxes] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  // Fetch all mailboxes
  const { data: allMailboxes = [], isLoading: isLoadingMailboxes } = useQuery(
    mailboxApi.all._ctx.allForFilters
  );

  // Fetch bulk deletion context for all mailboxes
  const mailboxIds = allMailboxes.map(m => m.id);
  const deletionContextQueries = useQuery({
    queryKey: ["bulk-mailbox-deletion-contexts", mailboxIds],
    queryFn: async () => {
      if (mailboxIds.length === 0) {
        return {};
      }
      
      const response = await fetch('/api/mailboxes/bulk-deletion-context', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ mailboxIds }),
      });
      
      if (!response.ok) {
        throw new Error('Failed to fetch bulk deletion context');
      }
      
      return await response.json();
    },
    enabled: mailboxIds.length > 0 && isOpen,
    staleTime: 0, // Always fetch fresh data when modal opens
  });

  // Combine mailboxes with their deletion contexts
  const mailboxesWithContext: MailboxWithDeletionContext[] = useMemo(() => {
    if (!allMailboxes.length || !deletionContextQueries.data) {
      return [];
    }
    
    return allMailboxes.map(mailbox => {
      const deletionContext = deletionContextQueries.data[mailbox.id];
      
      return {
        ...mailbox,
        deletionContext,
        canDeleteImmediately: deletionContext?.canDeleteImmediately ?? false,
      };
    });
  }, [allMailboxes, deletionContextQueries.data]);

  // Filter mailboxes based on search term and deletion eligibility
  const filteredMailboxes = useMemo(() => {
    return mailboxesWithContext.filter(mailbox => {
      const matchesSearch = mailbox.email
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      const canDelete = mailbox.canDeleteImmediately;
      return matchesSearch && canDelete;
    });
  }, [mailboxesWithContext, searchTerm]);

  // Bulk delete mutation
  const bulkDeleteMutation = useBulkDeleteMailboxes();

  // Select all functionality
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      const allIds = new Set(filteredMailboxes.map(m => m.id));
      setSelectedMailboxes(allIds);
    } else {
      setSelectedMailboxes(new Set());
    }
  };

  // Individual selection
  const handleSelectMailbox = (mailboxId: string, checked: boolean) => {
    const newSelected = new Set(selectedMailboxes);
    if (checked) {
      newSelected.add(mailboxId);
    } else {
      newSelected.delete(mailboxId);
    }
    setSelectedMailboxes(newSelected);
  };

  // Delete selected mailboxes
  const handleDelete = async () => {
    if (selectedMailboxes.size === 0) {
      return;
    }

    setIsDeleting(true);
    try {
      await bulkDeleteMutation.mutateAsync(Array.from(selectedMailboxes));
      setSelectedMailboxes(new Set());
      onSuccess?.();
      onClose();
    } catch (_error) {
      // Error toast is already handled in the mutation's onError
    } finally {
      setIsDeleting(false);
    }
  };

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setSelectedMailboxes(new Set());
    }
  }, [isOpen]);

  const allSelected = filteredMailboxes.length > 0 && 
    filteredMailboxes.every(m => selectedMailboxes.has(m.id));
  const someSelected = filteredMailboxes.some(m => selectedMailboxes.has(m.id));

  const isLoading = isLoadingMailboxes || deletionContextQueries.isLoading;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-white font-medium text-lg">
            Bulk Delete Mailboxes
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Select mailboxes that can be deleted immediately. Only mailboxes with no active campaigns or dependencies are shown.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-[70vh]">
          {/* Search and Select All */}
          <div className="flex items-center gap-4 mb-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-zinc-400" />
              <Input
                placeholder="Search mailboxes by email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-zinc-800 border-zinc-700 text-white"
              />
            </div>
            <div className="flex items-center gap-2">
              <Checkbox
                id="select-all"
                checked={allSelected}
                ref={(el) => {
                  if (el) {
                    (el as HTMLInputElement).indeterminate = someSelected && !allSelected;
                  }
                }}
                onCheckedChange={handleSelectAll}
                disabled={filteredMailboxes.length === 0}
              />
              <label htmlFor="select-all" className="text-sm text-zinc-300">
                Select All ({filteredMailboxes.length})
              </label>
            </div>
          </div>

          {/* Mailbox List */}
          <div className="flex-1 overflow-y-auto border border-zinc-700 rounded-lg">
            {isLoading ? (
              <div className="flex items-center justify-center h-32">
                <div className="text-zinc-400">Loading mailboxes...</div>
              </div>
            ) : filteredMailboxes.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-zinc-400">
                <AlertTriangle className="h-8 w-8 mb-2" />
                <div className="text-center">
                  {searchTerm ? "No mailboxes found matching your search" : "No mailboxes available for deletion"}
                </div>
                <div className="text-sm text-zinc-500 mt-1">
                  Only mailboxes that can be deleted immediately are shown
                </div>
              </div>
            ) : (
              <div className="divide-y divide-zinc-700">
                {filteredMailboxes.map((mailbox) => (
                  <div
                    key={mailbox.id}
                    className="flex items-center gap-4 p-4 hover:bg-zinc-800/50"
                  >
                    <Checkbox
                      id={mailbox.id}
                      checked={selectedMailboxes.has(mailbox.id)}
                      onCheckedChange={(checked) => 
                        handleSelectMailbox(mailbox.id, checked as boolean)
                      }
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <div className="font-medium text-white truncate">
                          {mailbox.email}
                        </div>
                        <Badge variant="secondary" className="bg-blue-900 text-blue-300">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Safe to Delete
                        </Badge>
                      </div>
                      <div className="text-sm text-zinc-400">
                        {mailbox.provider} • {mailbox.status}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-4 border-t border-zinc-700">
            <div className="text-sm text-zinc-400">
              {selectedMailboxes.size > 0 && (
                <span>
                  {selectedMailboxes.size} mailbox(es) selected for deletion
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isDeleting}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleDelete}
                disabled={selectedMailboxes.size === 0 || isDeleting}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                {isDeleting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete {selectedMailboxes.size} Mailbox(es)
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

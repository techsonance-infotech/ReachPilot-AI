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
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/client/components/ui/select";
import { Search, Users, AlertTriangle, CheckCircle2 } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { mailboxApi } from "@/client/api/query-keys/mailbox";
import { sellerPersonaApi } from "@/client/api/query-keys/sellerPersona";
import { MailboxRow } from "@reachpilot-ai/db";
import { useBulkAssignMailboxesToPersona } from "@/client/api/mutations/mailbox";
import toast from "react-hot-toast";

interface BulkMailboxAssignPersonaModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

interface MailboxWithPersonaInfo extends MailboxRow {
  currentPersonas?: string[];
}

export function BulkMailboxAssignPersonaModal({
  isOpen,
  onClose,
  onSuccess,
}: BulkMailboxAssignPersonaModalProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedMailboxes, setSelectedMailboxes] = useState<Set<string>>(new Set());
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);

  // Fetch all mailboxes
  const { data: allMailboxes = [], isLoading: isLoadingMailboxes } = useQuery(
    mailboxApi.all._ctx.allForFilters
  );

  // Fetch all seller personas
  const { data: allPersonas = [], isLoading: isLoadingPersonas } = useQuery(
    sellerPersonaApi.all
  );

  // Filter mailboxes based on search term
  const filteredMailboxes = useMemo(() => {
    return allMailboxes.filter(mailbox => {
      const matchesSearch = mailbox.email
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
      return matchesSearch;
    });
  }, [allMailboxes, searchTerm]);

  // Bulk assign mutation
  const bulkAssignMutation = useBulkAssignMailboxesToPersona();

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

  // Assign selected mailboxes to persona
  const handleAssign = async () => {
    if (selectedMailboxes.size === 0 || !selectedPersonaId) {
      return;
    }

    setIsAssigning(true);
    try {
      await bulkAssignMutation.mutateAsync({
        mailboxIds: Array.from(selectedMailboxes),
        personaId: selectedPersonaId,
      });
      setSelectedMailboxes(new Set());
      setSelectedPersonaId("");
      onSuccess?.();
      onClose();
    } catch (_error) {
      // Error toast is already handled in the mutation's onError
    } finally {
      setIsAssigning(false);
    }
  };

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setSearchTerm("");
      setSelectedMailboxes(new Set());
      setSelectedPersonaId("");
    }
  }, [isOpen]);

  const allSelected = filteredMailboxes.length > 0 && 
    filteredMailboxes.every(m => selectedMailboxes.has(m.id));
  const someSelected = filteredMailboxes.some(m => selectedMailboxes.has(m.id));

  const isLoading = isLoadingMailboxes || isLoadingPersonas;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden">
        <DialogHeader>
          <DialogTitle className="text-white font-medium text-lg">
            Bulk Assign Mailboxes to Persona
          </DialogTitle>
          <DialogDescription className="text-zinc-400">
            Select mailboxes and assign them to a seller persona. This will add the mailboxes to the selected persona.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col h-[70vh]">
          {/* Persona Selection */}
          <div className="mb-4">
            <label className="text-sm font-medium text-zinc-300 mb-2 block">
              Select Seller Persona
            </label>
            <Select value={selectedPersonaId} onValueChange={setSelectedPersonaId}>
              <SelectTrigger className="bg-zinc-800 border-zinc-700 text-white">
                <SelectValue placeholder="Choose a seller persona..." />
              </SelectTrigger>
              <SelectContent className="bg-zinc-800 border-zinc-700">
                {allPersonas.map((persona) => (
                  <SelectItem 
                    key={persona.id} 
                    value={persona.id}
                    className="text-white hover:bg-zinc-700"
                  >
                    <div className="flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      <span>{persona.name}</span>
                      <Badge variant="secondary" className="bg-zinc-700 text-zinc-300">
                        {persona.company_name}
                      </Badge>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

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
                  {searchTerm ? "No mailboxes found matching your search" : "No mailboxes available"}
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
                          Available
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
              {selectedMailboxes.size > 0 && selectedPersonaId && (
                <span>
                  {selectedMailboxes.size} mailbox(es) will be assigned to {allPersonas.find(p => p.id === selectedPersonaId)?.name}
                </span>
              )}
            </div>
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={onClose}
                disabled={isAssigning}
                className="border-zinc-700 text-zinc-300 hover:bg-zinc-800"
              >
                Cancel
              </Button>
              <Button
                onClick={handleAssign}
                disabled={selectedMailboxes.size === 0 || !selectedPersonaId || isAssigning}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {isAssigning ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Assigning...
                  </>
                ) : (
                  <>
                    <Users className="h-4 w-4 mr-2" />
                    Assign {selectedMailboxes.size} Mailbox(es)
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


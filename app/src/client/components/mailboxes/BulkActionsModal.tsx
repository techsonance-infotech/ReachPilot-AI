"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Upload, Trash2, Globe, Users } from "lucide-react";
import { BulkMailboxUploadModal } from "./BulkMailboxUploadModal";
import { BulkMailboxDeleteModal } from "./BulkMailboxDeleteModal";
import { BulkMailboxAssignPersonaModal } from "./BulkMailboxAssignPersonaModal";
import { BulkIpAssignmentModal } from "./BulkIpAssignmentModal";

interface BulkActionsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onBulkUploadSuccess?: () => void;
  onBulkDeleteSuccess?: () => void;
  onBulkAssignSuccess?: () => void;
}

export function BulkActionsModal({
  isOpen,
  onClose,
  onBulkUploadSuccess,
  onBulkDeleteSuccess,
  onBulkAssignSuccess,
}: BulkActionsModalProps) {
  const [bulkUploadOpen, setBulkUploadOpen] = useState(false);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [bulkAssignOpen, setBulkAssignOpen] = useState(false);
  const [bulkIpAssignOpen, setBulkIpAssignOpen] = useState(false);

  const handleBulkUpload = () => {
    setBulkUploadOpen(true);
  };

  const handleBulkDelete = () => {
    setBulkDeleteOpen(true);
  };

  const handleBulkAssign = () => {
    setBulkAssignOpen(true);
  };

  const handleBulkAssignIP = () => {
    setBulkIpAssignOpen(true);
  };


  const handleBulkUploadClose = () => {
    setBulkUploadOpen(false);
    // Don't close the main modal, just return to bulk actions
  };

  const handleBulkUploadSuccess = () => {
    // Don't close the bulk upload modal - let user see the completion message
    // Just trigger the success callback to refresh the mailbox list
    if (onBulkUploadSuccess) {
      onBulkUploadSuccess();
    }
  };

  const handleBulkDeleteSuccess = () => {
    if (onBulkDeleteSuccess) {
      onBulkDeleteSuccess();
    }
  };

  const handleBulkAssignSuccess = () => {
    if (onBulkAssignSuccess) {
      onBulkAssignSuccess();
    }
  };

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="text-white font-medium text-lg">
              Bulk mailbox actions
            </DialogTitle>
            <DialogDescription className="text-zinc-400">
              Choose an action to perform on multiple mailboxes
            </DialogDescription>
          </DialogHeader>

          <div className="h-[60vh] overflow-y-auto">
            <div className="grid grid-cols-2 gap-4 mt-6">
            {/* First Row */}
            <Button
              variant="outline"
              className="h-40 border-white/20 bg-transparent hover:bg-white/10 text-white font-normal p-6"
              onClick={handleBulkUpload}
            >
              <div className="flex flex-col items-center gap-3 text-center">
                <Upload className="h-6 w-6" />
                <div>
                  <div className="font-medium text-base">Bulk Upload</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Upload multiple mailboxes from CSV file
                  </div>
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-40 border-white/20 bg-transparent hover:bg-white/10 text-white font-normal p-6"
              onClick={handleBulkDelete}
            >
              <div className="flex flex-col items-center gap-3 text-center">
                <Trash2 className="h-6 w-6" />
                <div>
                  <div className="font-medium text-base">Bulk Delete</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Remove multiple mailboxes at once
                  </div>
                </div>
              </div>
            </Button>

            {/* Second Row */}
            <Button
              variant="outline"
              className="h-40 border-white/20 bg-transparent hover:bg-white/10 text-white font-normal p-6"
              onClick={handleBulkAssign}
            >
              <div className="flex flex-col items-center gap-3 text-center">
                <Users className="h-6 w-6" />
                <div>
                  <div className="font-medium text-base">Bulk Assign to Persona</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Assign multiple mailboxes to a seller persona
                  </div>
                </div>
              </div>
            </Button>

            <Button
              variant="outline"
              className="h-40 border-white/20 bg-transparent hover:bg-white/10 text-white font-normal p-6"
              onClick={handleBulkAssignIP}
            >
              <div className="flex flex-col items-center gap-3 text-center">
                <Globe className="h-6 w-6" />
                <div>
                  <div className="font-medium text-base">Bulk Assign IP</div>
                  <div className="text-xs text-zinc-400 mt-1">
                    Assign IP addresses to multiple mailboxes
                  </div>
                </div>
              </div>
            </Button>

            </div>
          </div>
        </DialogContent>
      </Dialog>

      <BulkMailboxUploadModal
        isOpen={bulkUploadOpen}
        onClose={handleBulkUploadClose}
        onSuccess={handleBulkUploadSuccess}
      />

      <BulkMailboxDeleteModal
        isOpen={bulkDeleteOpen}
        onClose={() => setBulkDeleteOpen(false)}
        onSuccess={handleBulkDeleteSuccess}
      />

      <BulkMailboxAssignPersonaModal
        isOpen={bulkAssignOpen}
        onClose={() => setBulkAssignOpen(false)}
        onSuccess={handleBulkAssignSuccess}
      />
      
      <BulkIpAssignmentModal
        isOpen={bulkIpAssignOpen}
        onClose={() => setBulkIpAssignOpen(false)}
        onSuccess={() => {
          // Refresh mailbox data
          if (onBulkAssignSuccess) {
            onBulkAssignSuccess();
          }
        }}
      />
    </>
  );
}

"use client";

import React, { useState } from "react";
import { Shield, Info } from "lucide-react";
import { Text } from "@/client/components/ui/text";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../ui/dialog";
import { Button } from "../../ui/button";

export type ViewerCampaignRestrictionModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function ViewerCampaignRestrictionModal({
  isOpen,
  onClose,
}: ViewerCampaignRestrictionModalProps) {
  const handleClose = (open: boolean) => {
    if (!open) {
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl">
        <DialogHeader className="-mx-6 -mt-2 border-b px-6 pb-4">
          <DialogTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5 text-amber-500" />
            <span>Permission Required</span>
          </DialogTitle>
        </DialogHeader>
        <div className="py-6">
          <div className="flex flex-col items-start gap-2">
            <h3 className="text-xl font-bold tracking-tight">
              You don't have permission to create campaigns
            </h3>
            <Text className="text-md">
              Your current role is <strong>Viewer</strong>, which provides
              read-only access to existing campaigns.
            </Text>
            <div className="mt-3 flex rounded-md border border-blue-900/20 bg-blue-900/10 p-3">
              <Info className="mr-3 h-5 w-5 flex-shrink-0 text-blue-500/80" />
              <Text className="text-sm text-blue-400">
                To create or modify campaigns, you need the{" "}
                <strong>Manager</strong> or <strong>Owner</strong> role. Please
                contact your workspace administrator for assistance.
              </Text>
            </div>
          </div>
        </div>
        <DialogFooter className="flex justify-end gap-3">
          <Button variant="secondary" onClick={onClose}>
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function useViewerCampaignRestrictionModal() {
  const [isOpen, setIsOpen] = useState(false);

  const onOpen = () => setIsOpen(true);
  const onClose = () => setIsOpen(false);

  return {
    isOpen,
    open: onOpen,
    close: onClose,
    ViewerCampaignRestrictionModal: () => (
      <ViewerCampaignRestrictionModal isOpen={isOpen} onClose={onClose} />
    ),
  };
}

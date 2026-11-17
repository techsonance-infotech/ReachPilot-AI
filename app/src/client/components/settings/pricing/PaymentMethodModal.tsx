import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "../../ui/dialog";
import React from "react";
import { Button } from "@/client/components/ui/button";

interface PaymentMethodModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PaymentMethodModal({
  isOpen,
  onClose,
}: PaymentMethodModalProps) {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Action Required</DialogTitle>
          <DialogDescription>
            Please purchase add-ons and the mailbox setup separately. Due to a
            technical limitation, you can only add one at a time. Complete one
            purchase before starting another.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

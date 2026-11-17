"use client";

import React, { useState } from "react";
import { Button } from "@/client/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Textarea } from "@/client/components/ui/textarea";

interface CreateWorkflowDialogProps {
  open: boolean;
  onClose: () => void;
  onCreate: (workflowData: { name: string; description: string }) => void;
  prefillName?: string;
  prefillDescription?: string;
}

export function CreateWorkflowDialog({
  open,
  onClose,
  onCreate,
  prefillName,
  prefillDescription,
}: CreateWorkflowDialogProps) {
  const [name, setName] = useState(prefillName || "");
  const [description, setDescription] = useState(prefillDescription || "");
  const isCreating = false;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!name.trim()) {
      return;
    }

    onCreate({
      name: name.trim(),
      description: description.trim(),
    });

    // Reset form
    setName("");
    setDescription("");
  };

  const handleClose = () => {
    if (!isCreating) {
      setName(prefillName || "");
      setDescription(prefillDescription || "");
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle>Create New Workflow</DialogTitle>
          <DialogDescription>
            Create a new continuous campaign workflow. You can add triggers and
            actions using the visual editor.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="workflow-name">Workflow Name *</Label>
            <Input
              id="workflow-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Post-Demo Nurture Sequence"
              disabled={isCreating}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="workflow-description">Description</Label>
            <Textarea
              id="workflow-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe what this workflow does and when it should be used..."
              rows={3}
              disabled={isCreating}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={handleClose} disabled={isCreating}>
            Cancel
          </Button>
          <Button onClick={handleSubmit} disabled={!name.trim() || isCreating}>
            {isCreating ? "Creating..." : "Create Workflow"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

import React, { useEffect, useRef } from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import { Button } from "@/client/components/ui/button";
import { AlertTriangle } from "lucide-react";

interface WorkflowValidationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onEdit: () => void;
  onSaveAnyway?: () => void;
  errors: string[];
  workflowName?: string;
  mode?: "save" | "activate";
}

export function WorkflowValidationModal({
  isOpen,
  onClose,
  onEdit,
  onSaveAnyway,
  errors,
  workflowName,
  mode = "activate",
}: WorkflowValidationModalProps) {
  const modalRef = useRef<HTMLDivElement>(null);

  // Ensure focus is properly managed when modal opens
  useEffect(() => {
    if (isOpen && modalRef.current) {
      // Focus the first focusable element in the modal
      const firstFocusable = modalRef.current.querySelector(
        'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
      ) as HTMLElement;
      if (firstFocusable) {
        firstFocusable.focus();
      }
    }
  }, [isOpen]);

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent ref={modalRef} className="mx-auto max-w-md rounded-xl border border-zinc-700 bg-zinc-900 shadow-2xl">
        {/* Simple Header */}
        <AlertDialogHeader className="pb-4">
          <AlertDialogTitle className="flex items-center gap-3 text-lg font-semibold text-white">
            <AlertTriangle className="h-5 w-5 text-yellow-400" />
            {mode === "save"
              ? "Save Workflow with Issues?"
              : "Workflow Cannot Be Activated"}
          </AlertDialogTitle>
          <AlertDialogDescription className="mt-2 text-sm text-zinc-400">
            {mode === "save"
              ? workflowName
                ? `The workflow "${workflowName}" has validation issues. You can save it as a draft, but it won't be activatable until the issues are resolved.`
                : "Your workflow has validation issues. You can save it as a draft, but it won't be activatable until the issues are resolved."
              : workflowName
                ? `The workflow "${workflowName}" has validation issues that need to be resolved before it can be activated.`
                : "Your workflow has validation issues that need to be resolved before it can be activated."}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {/* Clean Issues Section */}
        <div className="mb-6">
          <div className="rounded-lg border border-red-500/20 bg-red-500/10 p-4">
            <h4 className="mb-3 text-sm font-medium text-red-300">
              Issues to Fix:
            </h4>
            <ul className="space-y-2">
              {errors.map((error, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2 text-sm text-zinc-300">
                  <span className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full bg-red-400"></span>
                  <span>{error}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Simple Footer */}
        <AlertDialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="border-zinc-600 bg-transparent text-zinc-300 hover:bg-zinc-800 hover:text-white">
            Cancel
          </Button>
          {mode === "save" && onSaveAnyway && (
            <Button
              onClick={onSaveAnyway}
              className="bg-green-600 text-white hover:bg-green-700">
              Save Anyway
            </Button>
          )}
          <Button
            onClick={onEdit}
            className="bg-blue-600 text-white hover:bg-blue-700">
            {mode === "save" ? "Fix Issues" : "Edit Workflow"}
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

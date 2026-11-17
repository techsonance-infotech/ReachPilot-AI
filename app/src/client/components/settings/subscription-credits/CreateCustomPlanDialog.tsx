"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Input } from "@/client/components/ui/input";
import { Label } from "@/client/components/ui/label";
import { Checkbox } from "@/client/components/ui/checkbox";
import { Loader2, HelpCircle } from "lucide-react";
import toast from "react-hot-toast";
import Tooltip from "@/client/components/common/INTooltip";
import { z } from "zod";

const planNameSchema = z.object({
  planName: z
    .string()
    .min(1, "Plan name is required")
    .min(3, "Plan name must be at least 3 characters long")
    .max(50, "Plan name must be less than 50 characters")
    .regex(
      /^[a-zA-Z0-9\s\-_]+$/,
      "Plan name can only contain letters, numbers, spaces, hyphens, and underscores",
    ),
});

interface CreateCustomPlanDialogProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionId: string;
  modifiedCredits?: Record<string, number | boolean>;
  onSuccess: () => void;
}

export function CreateCustomPlanDialog({
  isOpen,
  onClose,
  subscriptionId,
  modifiedCredits,
  onSuccess,
}: CreateCustomPlanDialogProps) {
  const [planName, setPlanName] = useState("");
  const [assignCreditsImmediately, setAssignCreditsImmediately] =
    useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [planNameError, setPlanNameError] = useState("");

  const handlePlanNameChange = (value: string) => {
    setPlanName(value);
    // Clear error when user starts typing
    if (planNameError) {
      setPlanNameError("");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validate plan name using Zod
    try {
      planNameSchema.parse({ planName });
      setPlanNameError(""); // Clear any existing error
    } catch (error) {
      if (error instanceof z.ZodError) {
        setPlanNameError(error.errors[0].message);
        return;
      }
    }

    setIsLoading(true);

    try {
      const response = await fetch(
        "/api/super-admin/subscription-credits/create-custom-plan",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            subscriptionId,
            planName: planName.trim(),
            modifiedCredits,
            assignCreditsImmediately,
          }),
        },
      );

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to create custom plan");
      }

      toast.success(data.message || "Custom plan created successfully!");
      onSuccess();
      handleClose();
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Failed to create custom plan",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleClose = () => {
    setPlanName("");
    setAssignCreditsImmediately(true);
    setIsLoading(false);
    setPlanNameError("");
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Create Custom Plan</DialogTitle>
          <DialogDescription>
            Create a new custom plan based on the current subscription credits.
            This will create a new plan and assign it to the subscription.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit}>
          <div className="grid gap-4 py-4">
            <div className="flex flex-col gap-3">
              <Label htmlFor="planName">Plan Name</Label>
              <Input
                id="planName"
                value={planName}
                onChange={(e) => handlePlanNameChange(e.target.value)}
                className={`h-10 ${planNameError ? "border-red-500 focus:border-red-500" : ""}`}
                placeholder="Enter custom plan name"
                disabled={isLoading}
                required
              />
              {planNameError && (
                <p className="text-sm text-red-500">{planNameError}</p>
              )}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="assignCredits"
                checked={assignCreditsImmediately}
                onCheckedChange={(checked) =>
                  setAssignCreditsImmediately(!!checked)
                }
                disabled={isLoading}
              />
              <Label
                htmlFor="assignCredits"
                className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">
                Assign credits immediately
              </Label>
              <Tooltip
                className="max-w-sm"
                content={
                  <div className="space-y-2">
                    <p>
                      If checked, only the differences between current and
                      modified credits will be immediately applied to the
                      subscription's current billing cycle.
                    </p>
                    <p>
                      If unchecked, the custom plan will be created but the
                      subscription will maintain its existing credits until the
                      next billing cycle, allowing you to prepare a new plan
                      without disrupting the current credit usage.
                    </p>
                  </div>
                }>
                <HelpCircle className="text-muted-foreground h-4 w-4 cursor-help" />
              </Tooltip>
            </div>
          </div>

          <DialogFooter className="mt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleClose}
              disabled={isLoading}>
              Cancel
            </Button>
            <Button type="submit" disabled={isLoading}>
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Custom Plan
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

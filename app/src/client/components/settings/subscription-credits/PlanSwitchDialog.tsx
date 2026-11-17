"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/client/components/ui/dialog";
import { Button } from "@/client/components/ui/button";
import { Badge } from "@/client/components/ui/badge";
import { Check, Loader2, ArrowRight, CircleCheck } from "lucide-react";
import toast from "react-hot-toast";
import { cn } from "@/client/utils/cn";

interface Plan {
  id: string;
  plan_name: string;
  plan_level: number;
}

interface PlanSwitchDialogProps {
  isOpen: boolean;
  onClose: () => void;
  subscriptionId: string;
  currentPlanName?: string;
  currentPlanId?: string;
  onPlanSwitched: () => void;
}

export function PlanSwitchDialog({
  isOpen,
  onClose,
  subscriptionId,
  currentPlanName,
  currentPlanId,
  onPlanSwitched,
}: PlanSwitchDialogProps) {
  const [plans, setPlans] = useState<Plan[]>([]);
  const [loading, setLoading] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  // Fetch available plans when dialog opens
  const fetchPlans = useCallback(async () => {
    if (!isOpen) {
      return;
    }

    setLoading(true);
    try {
      const url = currentPlanId
        ? `/api/super-admin/switch-plan?currentPlanId=${encodeURIComponent(currentPlanId)}`
        : "/api/super-admin/switch-plan";
      const response = await fetch(url);
      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(
          `Failed to fetch plans: ${response.status} - ${errorText}`,
        );
      }
      const data = await response.json();
      setPlans(data.plans || []);
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to load available plans";
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  }, [isOpen, currentPlanId]);

  // Handle plan switch
  const handleSwitchPlan = async () => {
    if (!selectedPlanId) {
      toast.error("Please select a plan");
      return;
    }

    setSwitching(true);
    try {
      const response = await fetch("/api/super-admin/switch-plan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          subscriptionId,
          newPlanId: selectedPlanId,
        }),
      });

      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || "Failed to switch plan");
      }

      const result = await response.json();
      toast.success(result.message || "Plan switched successfully!");
      onPlanSwitched();
      onClose();
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : "Failed to switch plan";
      toast.error(errorMessage);
    } finally {
      setSwitching(false);
    }
  };

  // Load plans when dialog opens
  useEffect(() => {
    fetchPlans();
  }, [fetchPlans]);

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Switch Subscription Plan</DialogTitle>
          <DialogDescription>
            Choose a new subscription plan to switch to. The subscription will
            be updated with the new plan, including its credit allocations and
            features.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {currentPlanName && (
            <div className="bg-foreground/5 flex items-center gap-4 rounded-lg border p-3">
              <p className="text-muted-foreground text-sm">Current Plan:</p>
              <Badge variant="outline">{currentPlanName}</Badge>
            </div>
          )}

          <div className="space-y-3">
            <p className="text-sm font-medium">Select a plan to switch to:</p>

            {loading ? (
              <div className="flex items-center justify-center py-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                <span className="text-muted-foreground ml-2 text-sm">
                  Loading plans...
                </span>
              </div>
            ) : plans.length === 0 ? (
              <p className="text-muted-foreground py-4 text-sm">
                No plans available
              </p>
            ) : (
              <div className="space-y-2">
                {plans.map((plan) => (
                  <div
                    key={plan.id}
                    className={cn(
                      "hover:bg-muted/50 border-border cursor-pointer rounded-lg border p-3 transition-colors",
                      {
                        "border-primary bg-primary/10 hover:bg-primary/10":
                          selectedPlanId === plan.id,
                      },
                    )}
                    onClick={() => setSelectedPlanId(plan.id)}>
                    <div className="flex items-center justify-between">
                      <p className="font-semibold tracking-tight">
                        {plan.plan_name}
                      </p>
                      {selectedPlanId === plan.id && (
                        <CircleCheck className="fill-primary stroke-foreground" />
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {selectedPlan && (
            <div className="rounded-lg border border-green-500/20 bg-green-500/5 p-3">
              <div className="flex items-center gap-2 text-sm">
                <span>Switching from </span>
                <Badge variant="secondary" className="bg-foreground/10">
                  {currentPlanName}
                </Badge>
                <ArrowRight className="h-4 w-4" />
                <Badge
                  variant="secondary"
                  className="bg-green-500/10 text-green-400">
                  {selectedPlan.plan_name}
                </Badge>
              </div>
            </div>
          )}
        </div>

        <div className="flex gap-2 pt-4">
          <Button
            variant="outline"
            onClick={onClose}
            disabled={switching}
            className="flex-1">
            Cancel
          </Button>
          <Button
            onClick={handleSwitchPlan}
            disabled={!selectedPlanId || switching}
            className="flex-1">
            {switching ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Switching...
              </>
            ) : (
              "Switch Plan"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}

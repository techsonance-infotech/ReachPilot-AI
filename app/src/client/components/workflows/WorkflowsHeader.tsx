"use client";

import { Button } from "@/client/components/ui/button";
import { Plus } from "lucide-react";
import { useState } from "react";
import { CreateWorkflowDialog } from "@/client/components/workflows/CreateWorkflowDialog";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

interface Workflow {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
  workspace_id: string;
}

interface ApiResponse<T> {
  data: T;
  success: boolean;
  error?: string;
}

interface WorkflowsHeaderProps {
  onWorkflowCreated?: (workflow: Workflow) => void;
}

export function WorkflowsHeader({ onWorkflowCreated }: WorkflowsHeaderProps) {
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const queryClient = useQueryClient();

  // Create workflow mutation
  const createWorkflowMutation = useMutation({
    mutationFn: async (workflowData: { name: string; description: string }) => {
      const response = await fetch("/api/workflows", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workflowData),
      });

      if (!response.ok) {
        throw new Error("Failed to create workflow");
      }

      const result: ApiResponse<Workflow> = await response.json();
      return result.data;
    },
    onSuccess: (newWorkflow) => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow-stats"] });
      setShowCreateDialog(false);
      toast.success("Workflow created successfully!");
      // Call the callback to notify parent component
      if (onWorkflowCreated) {
        onWorkflowCreated(newWorkflow);
      }
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });

  const handleCreateWorkflow = (data: {
    name: string;
    description: string;
  }) => {
    createWorkflowMutation.mutate(data);
  };

  return (
    <>
      <div className="relative min-h-[120px] w-full bg-[#050507] px-8 pb-2 pt-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-gradient-up text-4xl font-black tracking-tight">
              Continuous Campaigns
            </h1>
            <p className="mt-3 text-[16px] text-white">
              Create automated workflows that nurture leads continuously for
              months
            </p>
          </div>
          <Button onClick={() => setShowCreateDialog(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Create Workflow
          </Button>
        </div>
      </div>
      <CreateWorkflowDialog
        open={showCreateDialog}
        onClose={() => setShowCreateDialog(false)}
        onCreate={handleCreateWorkflow}
      />
    </>
  );
}

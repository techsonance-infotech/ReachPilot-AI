"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/client/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/client/components/ui/card";
import { Badge } from "@/client/components/ui/badge";
import { Trash2, Plus, BarChart3, Settings, Edit, Loader2 } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/client/components/ui/alert-dialog";
import { WorkflowBuilder } from "@/client/components/workflows/WorkflowBuilder";
import { WorkflowAnalytics } from "@/client/components/workflows/WorkflowAnalytics";
import { WorkflowValidationModal } from "@/client/components/workflows/WorkflowValidationModal";
import { workflowTemplates } from "@/client/components/workflows/templates/3MonthNurturingTemplate";
import { useWorkflow } from "@/client/components/workflows/WorkflowContext";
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

export default function WorkflowsPage() {
  const { selectedWorkflow, setSelectedWorkflow } = useWorkflow();

  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showValidationModal, setShowValidationModal] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [workflowWithErrors, setWorkflowWithErrors] = useState<Workflow | null>(
    null,
  );
  const [_selectedTemplate, _setSelectedTemplate] = useState<string | null>(
    null,
  );
  const queryClient = useQueryClient();

  // Fetch workflows
  const { data: workflows = [], isLoading: workflowsLoading } = useQuery({
    queryKey: ["workflows"],
    queryFn: async (): Promise<Workflow[]> => {
      const response = await fetch("/api/workflows");
      if (!response.ok) {
        throw new Error("Failed to fetch workflows");
      }
      const result: ApiResponse<Workflow[]> = await response.json();
      return result.data;
    },
  });

  // Delete workflow mutation
  const deleteWorkflowMutation = useMutation({
    mutationFn: async (workflowId: string) => {
      const response = await fetch(`/api/workflows?id=${workflowId}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Failed to delete workflow");
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow-stats"] });
    },
  });

  // Toggle workflow active status
  const toggleWorkflowMutation = useMutation({
    mutationFn: async ({
      id,
      is_active,
    }: {
      id: string;
      is_active: boolean;
    }) => {
      const response = await fetch("/api/workflows", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id, is_active }),
      });

      const result: ApiResponse<Workflow> = await response.json();

      if (!response.ok) {
        throw new Error(result.error || "Failed to update workflow");
      }

      return result.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["workflows"] });
      queryClient.invalidateQueries({ queryKey: ["workflow-stats"] });
    },
    onError: (error: Error, variables: { id: string; is_active: boolean }) => {
      // Check if this is a validation error and show modal instead of toast
      if (
        error.message.includes("Cannot activate workflow") ||
        error.message.includes("validation")
      ) {
        const workflow = workflows.find((w) => w.id === variables.id);
        if (workflow) {
          setWorkflowWithErrors(workflow);
          setValidationErrors([error.message]);
          setShowValidationModal(true);
        }
      } else {
        toast.error(error.message);
      }
    },
  });

  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const handleDeleteWorkflow = (id: string) => setConfirmingId(id);

  const handleToggleWorkflow = (workflow: Workflow) => {
    toggleWorkflowMutation.mutate({
      id: workflow.id,
      is_active: !workflow.is_active,
    });
  };

  const handleEditWorkflow = (workflow: Workflow) => {
    setSelectedWorkflow(workflow);
  };

  const handleEditWorkflowFromModal = () => {
    if (workflowWithErrors) {
      setSelectedWorkflow(workflowWithErrors);
      setShowValidationModal(false);
      setWorkflowWithErrors(null);
      setValidationErrors([]);
    }
  };

  const handleSaveWorkflow = async (workflowData: {
    id?: string;
    name: string;
    description?: string;
    is_active: boolean;
    nodes?: Array<{
      id: string;
      type: string;
      position: { x: number; y: number };
      data: Record<string, unknown>;
    }>;
    edges?: Array<{
      id: string;
      source: string;
      target: string;
      sourceHandle?: string;
      targetHandle?: string;
    }>;
    executionFlow?: {
      version: string;
      workflowId: string;
      workflowName: string;
      isActive: boolean;
      metadata: Record<string, unknown>;
      execution: Record<string, unknown>;
    };
  }) => {
    // Check if this is a new workflow from template (has new-from- prefix)
    const isNewFromTemplate = workflowData.id?.startsWith("new-from-");

    // Determine the method and prepare the data
    const method = isNewFromTemplate ? "POST" : "PUT";
    const requestData = isNewFromTemplate
      ? {
          name: workflowData.name,
          description: workflowData.description || "",
          executionFlow: workflowData.executionFlow,
          is_active: workflowData.is_active,
        }
      : workflowData;

    const response = await fetch("/api/workflows", {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(requestData),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || "Failed to save workflow");
    }

    const result = await response.json();

    queryClient.invalidateQueries({ queryKey: ["workflows"] });

    // Always redirect to list screen after successful save
    setSelectedWorkflow(null);

    // Show success message
    toast.success("Workflow saved successfully!");

    return result;
  };

  // If editing a workflow, show the builder
  if (selectedWorkflow) {
    return (
      <WorkflowBuilder
        workflow={selectedWorkflow}
        onSave={handleSaveWorkflow}
        onClose={() => setSelectedWorkflow(null)}
        onDelete={(workflow) => {
          // Delete the workflow and return to list
          deleteWorkflowMutation.mutate(workflow.id, {
            onSuccess: () => {
              setSelectedWorkflow(null);
              queryClient.invalidateQueries({ queryKey: ["workflows"] });
              toast.success("Workflow deleted successfully");
            },
            onError: (error) => {
              toast.error(error.message || "Failed to delete workflow");
            },
            onSettled: () => {
              // Reset loading states in the WorkflowBuilder
              // This will be handled by the component unmounting
            },
          });
        }}
      />
    );
  }

  // If showing analytics, show the analytics view
  if (showAnalytics) {
    return (
      <WorkflowAnalytics
        workflow={selectedWorkflow || workflows[0]}
        onClose={() => setShowAnalytics(false)}
      />
    );
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col space-y-6 px-8 pb-10">
      {/* Workflow Templates */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Example Workflows</h2>
        <p className="text-muted-foreground">
          Explore these pre-built workflow templates to understand how to
          structure your automation.
        </p>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {workflowTemplates.map((template) => (
            <Card
              key={template.id}
              className="border-muted-foreground/20 flex h-full flex-col border-2 border-dashed transition-shadow hover:shadow-md">
              <CardHeader className="flex-shrink-0">
                <div className="flex items-start justify-between">
                  <div>
                    <CardTitle className="flex items-center gap-2 text-lg">
                      {template.name}
                      <Badge variant="outline" className="text-xs">
                        Template
                      </Badge>
                    </CardTitle>
                    <div className="mt-1 flex items-center gap-2">
                      <span className="text-muted-foreground text-sm">
                        {template.totalDuration} • {template.touchpoints}{" "}
                        touchpoints
                      </span>
                    </div>
                  </div>
                </div>
                <CardDescription className="line-clamp-3 min-h-[3rem]">
                  {template.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-1 flex-col justify-end">
                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium">
                      {template.totalDuration}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Touchpoints:</span>
                    <span className="font-medium">{template.touchpoints}</span>
                  </div>
                  <div className="space-y-2 pt-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        const templateWorkflow = {
                          id: `template-${template.id}`,
                          name: `${template.name} (Template)`,
                          description: template.description,
                          is_active: false,
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString(),
                          workspace_id: "",
                        };
                        setSelectedWorkflow(templateWorkflow);
                      }}
                      className="w-full">
                      View Template
                    </Button>
                    <Button
                      size="sm"
                      variant="default"
                      onClick={() => {
                        const newWorkflow = {
                          id: `new-from-${template.id}`,
                          name: `${template.name} (Copy)`,
                          description: template.description,
                          is_active: false,
                          created_at: new Date().toISOString(),
                          updated_at: new Date().toISOString(),
                          workspace_id: "",
                          nodes: template.nodes,
                          edges: template.edges,
                        };
                        setSelectedWorkflow(newWorkflow);
                      }}
                      className="w-full">
                      Create from Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>

      {/* Workflows List */}
      <div className="space-y-4">
        <h2 className="text-xl font-semibold">Your Workflows</h2>

        {workflowsLoading ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardHeader>
                  <div className="h-4 w-3/4 rounded bg-gray-200"></div>
                  <div className="h-3 w-1/2 rounded bg-gray-200"></div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="h-3 rounded bg-gray-200"></div>
                    <div className="h-3 w-5/6 rounded bg-gray-200"></div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : workflows.length === 0 ? (
          <Card className="py-12 text-center">
            <CardContent>
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-gray-100">
                <Settings className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="mb-2 text-lg font-semibold">No workflows yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first continuous campaign workflow to start
                nurturing leads automatically.
              </p>
              <Button
                onClick={() => window.location.reload()}
                className="gap-2">
                <Plus className="h-4 w-4" />
                Create Your First Workflow
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {workflows.map((workflow) => (
              <Card
                key={workflow.id}
                className="flex h-full flex-col transition-shadow hover:shadow-md">
                <CardHeader className="flex-shrink-0">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{workflow.name}</CardTitle>
                      <div className="mt-1 flex items-center gap-2">
                        <Badge
                          variant={
                            workflow.is_active ? "default" : "secondary"
                          }>
                          {workflow.is_active ? "Active" : "Paused"}
                        </Badge>
                        <span className="text-muted-foreground text-sm">
                          Workflow
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        size="sm"
                        variant={workflow.is_active ? "default" : "default"}
                        onClick={() => handleToggleWorkflow(workflow)}
                        className={`text-xs font-medium ${
                          workflow.is_active
                            ? "border-yellow-500 bg-yellow-500 text-white hover:bg-yellow-600"
                            : "bg-green-600 text-white hover:bg-green-700"
                        }`}>
                        {workflow.is_active ? "Pause" : "Activate"}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditWorkflow(workflow)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeleteWorkflow(workflow.id)}
                        disabled={
                          deleteWorkflowMutation.isPending &&
                          confirmingId === workflow.id
                        }
                        className="text-red-600 hover:bg-red-50 hover:text-red-700">
                        {deleteWorkflowMutation.isPending &&
                        confirmingId === workflow.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                  <CardDescription className="line-clamp-2 min-h-[2.5rem]">
                    {workflow.description || "No description provided"}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-1 flex-col justify-end">
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Status:</span>
                      <span className="font-medium">
                        {workflow.is_active ? "Active" : "Paused"}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="font-medium">
                        {new Date(workflow.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setShowAnalytics(true)}
                        className="w-full gap-1">
                        <BarChart3 className="h-3 w-3" />
                        Analytics
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
            <AlertDialog open={!!confirmingId}>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>Delete workflow?</AlertDialogTitle>
                  <div className="text-muted-foreground text-sm">
                    Are you sure you want to delete this workflow? This action
                    cannot be undone.
                  </div>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel
                    onClick={() => setConfirmingId(null)}
                    disabled={deleteWorkflowMutation.isPending}>
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => {
                      if (confirmingId) {
                        deleteWorkflowMutation.mutate(confirmingId, {
                          onSuccess: () => {
                            setConfirmingId(null);
                            toast.success("Workflow deleted successfully!");
                          },
                          onError: (error) => {
                            toast.error(
                              error.message || "Failed to delete workflow",
                            );
                          },
                        });
                      }
                    }}
                    disabled={deleteWorkflowMutation.isPending}
                    className="bg-red-600 text-white hover:bg-red-700">
                    {deleteWorkflowMutation.isPending ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Deleting...
                      </>
                    ) : (
                      "Delete"
                    )}
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        )}
      </div>

      {/* Workflow Validation Modal */}
      <WorkflowValidationModal
        isOpen={showValidationModal}
        onClose={() => {
          setShowValidationModal(false);
          setWorkflowWithErrors(null);
          setValidationErrors([]);
        }}
        onEdit={handleEditWorkflowFromModal}
        errors={validationErrors}
        workflowName={workflowWithErrors?.name}
      />
    </div>
  );
}

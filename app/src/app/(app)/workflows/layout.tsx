"use client";

import { WorkflowsHeader } from "@/client/components/workflows/WorkflowsHeader";
import {
  WorkflowProvider,
  useWorkflow,
} from "@/client/components/workflows/WorkflowContext";

function WorkflowsLayoutContent({ children }: { children: React.ReactNode }) {
  const { selectedWorkflow, setSelectedWorkflow } = useWorkflow();

  const handleWorkflowCreated = (workflow: {
    id: string;
    name: string;
    description: string;
    is_active: boolean;
    created_at: string;
    updated_at: string;
    workspace_id: string;
  }) => {
    setSelectedWorkflow(workflow);
  };

  return (
    <div>
      <div className={selectedWorkflow ? "hidden" : "block"}>
        <WorkflowsHeader onWorkflowCreated={handleWorkflowCreated} />
      </div>
      {children}
    </div>
  );
}

export default function WorkflowsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <WorkflowProvider>
      <WorkflowsLayoutContent>{children}</WorkflowsLayoutContent>
    </WorkflowProvider>
  );
}

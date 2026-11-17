import { Task } from "graphile-worker";
import { processWorkflow, processNode, ExecutionFlow } from "./controller";
import { supabase } from "@/services/supabase";

export interface ProcessWorkflowPayload {
    contactId: string;
    campaignId: string;
    workspaceId: string;
    completionTime: Date;
    nextNodeId?: string; // For delayed processing of specific nodes
    workflowId?: string; // For delayed processing of specific workflows
}

export const processWorkflowTask: Task = async (payload) => {
    const {
        contactId,
        campaignId,
        workspaceId,
        completionTime,
        nextNodeId,
        workflowId,
    } = payload as ProcessWorkflowPayload;

    // If nextNodeId and workflowId are provided, this is a delayed node processing
    if (nextNodeId && workflowId) {
        // Get the specific workflow and process the next node
        const { data: workflow, error: workflowError } = await supabase
            .from("campaign_workflows")
            .select("id, name, execution_flow")
            .eq("id", workflowId)
            .single();

        if (workflowError || !workflow) {
            throw new Error(`Workflow not found: ${workflowId}`);
        }

        // Get contact details
        const { data: contact, error: contactError } = await supabase
            .from("contacts")
            .select("*")
            .eq("id", contactId)
            .single();

        if (contactError || !contact) {
            throw new Error(`Contact not found: ${contactId}`);
        }

        // Process the specific node
        await processNode(
            {
                id: workflow.id,
                name: workflow.name,
                execution_flow:
                    workflow.execution_flow as unknown as ExecutionFlow,
            },
            contact,
            nextNodeId,
            campaignId,
            new Date(completionTime),
            workspaceId,
            supabase,
        );
    } else {
        // Standard workflow processing
        await processWorkflow({
            contactId,
            campaignId,
            workspaceId,
            completionTime: new Date(completionTime),
        });
    }
};

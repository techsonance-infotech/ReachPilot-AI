import { insertContacts } from "@/tasks/generateCampaignLeads/database";
import { insertCampaignContacts } from "@/components/launcher/database";
import { contactNextAction, ContactRow } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import logger from "@/utils/log";
import { supabase } from "@/services/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

interface ProcessVisitorListWorkflowParams {
    contactId: string;
    visitorListId: string;
    workspaceId: string;
    addedTime: Date;
}

interface Workflow {
    id: string;
    name: string;
    execution_flow: {
        execution: {
            entryPoint: string;
            nodes: Record<string, ExecutionNode>;
            transitions: ExecutionTransition[];
        };
    };
    visitor_list_id: string;
}

interface ExecutionNode {
    id: string;
    nodeType: string;
    nodeSubtype: string;
    configuration?: Record<string, unknown>;
    position?: { x: number; y: number };
    metadata?: {
        label?: string;
        icon?: string;
        color?: string;
        isConfigured?: boolean;
    };
}

interface ExecutionTransition {
    id: string;
    fromNodeId: string;
    toNodeId: string;
    transitionType: "direct" | "conditional" | "delay";
    delayMs?: number;
    conditionId?: string;
    metadata?: {
        label?: string;
    };
}

interface VisitorContact {
    id: string;
    workspace_id: string;
    tracking_pixel_id: string;
    visitor_list_id: string;
    email: string;
    first_name: string | null;
    last_name: string | null;
    full_name: string | null;
    linkedin_url: string | null;
    created_at: string;
}

export async function processVisitorListWorkflow(
    params: ProcessVisitorListWorkflowParams,
) {
    const { contactId, visitorListId, workspaceId, addedTime } = params;

    logger.info("Processing visitor list workflow", {
        contactId,
        visitorListId,
        workspaceId,
    });

    try {
        // Get visitor contact details
        const { data: visitorContact, error: contactError } = await supabase
            .from("visitor_contacts")
            .select("*")
            .eq("id", contactId)
            .single();

        if (contactError || !visitorContact) {
            throw new Error(`Visitor contact not found: ${contactId}`);
        }

        // Get all active workflows for this workspace that use this visitor list as entry point
        const { data: workflows, error: workflowsError } = await supabase
            .from("campaign_workflows")
            .select(
                `
                id,
                name,
                execution_flow,
                visitor_list_id
            `,
            )
            .eq("workspace_id", workspaceId)
            .eq("is_active", true)
            .eq("visitor_list_id", visitorListId);

        if (workflowsError) {
            throw new Error(
                `Failed to fetch workflows: ${workflowsError.message}`,
            );
        }

        if (!workflows || workflows.length === 0) {
            logger.info("No active workflows found for visitor list", {
                workspaceId,
                visitorListId,
            });
            return;
        }

        // Process each workflow
        for (const workflowData of workflows) {
            // Type assertion for database result that may not have complete type definitions
            const dbWorkflow = workflowData as unknown as {
                id: string;
                name: string;
                execution_flow: unknown;
                visitor_list_id: string;
            };

            const typedWorkflow: Workflow = {
                id: dbWorkflow.id,
                name: dbWorkflow.name,
                execution_flow:
                    dbWorkflow.execution_flow as Workflow["execution_flow"],
                visitor_list_id: dbWorkflow.visitor_list_id,
            };
            await processSingleVisitorListWorkflow(
                typedWorkflow,
                visitorContact,
                visitorListId,
                addedTime,
                workspaceId,
                supabase,
            );
        }
    } catch (error) {
        logger.error("Error processing visitor list workflow", {
            error,
            params,
        });
        throw error;
    }
}

async function processSingleVisitorListWorkflow(
    workflow: Workflow,
    visitorContact: VisitorContact,
    visitorListId: string,
    addedTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    // Check if contact is already enrolled in this workflow
    const { data: existingEnrollment } = await supabase
        .from("workflow_enrollments")
        .select("id")
        .eq("workflow_id", workflow.id)
        .eq("contact_id", visitorContact.id)
        .single();

    if (existingEnrollment) {
        logger.info("Contact already enrolled in workflow", {
            workflowId: workflow.id,
            contactId: visitorContact.id,
        });
        return;
    }

    // Start processing from the entry point
    const entryNodeId = workflow.execution_flow.execution.entryPoint;
    await processNode(
        workflow,
        visitorContact,
        entryNodeId,
        visitorListId,
        addedTime,
        workspaceId,
        supabase,
    );
}

async function processNode(
    workflow: Workflow,
    visitorContact: VisitorContact,
    nodeId: string,
    visitorListId: string,
    addedTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    const node = workflow.execution_flow.execution.nodes[nodeId];
    if (!node) {
        logger.warn("Node not found", { nodeId, workflowId: workflow.id });
        return;
    }

    logger.info("Processing node", {
        workflowId: workflow.id,
        nodeId,
        nodeType: node.nodeType,
        nodeSubtype: node.nodeSubtype,
    });

    // Process based on node type
    switch (node.nodeType) {
        case "trigger":
            await processTriggerNode(
                workflow,
                visitorContact,
                nodeId,
                node,
                visitorListId,
                addedTime,
                workspaceId,
                supabase,
            );
            break;
        case "condition":
            await processConditionNode(
                workflow,
                visitorContact,
                nodeId,
                node,
                workspaceId,
                supabase,
            );
            break;
        case "action":
            await processActionNode(
                workflow,
                visitorContact,
                nodeId,
                node,
                visitorListId,
                addedTime,
                workspaceId,
                supabase,
            );
            break;
        default:
            logger.warn("Unknown node type", {
                nodeType: node.nodeType,
                nodeId,
            });
    }
}

async function processTriggerNode(
    workflow: Workflow,
    visitorContact: VisitorContact,
    triggerNodeId: string,
    triggerNode: ExecutionNode,
    visitorListId: string,
    addedTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    if (triggerNode.nodeSubtype === "visitor_list_added") {
        // Enroll contact in workflow
        const { error: enrollmentError } = await supabase
            .from("workflow_enrollments")
            .insert({
                workflow_id: workflow.id,
                contact_id: visitorContact.id,
                current_stage_id: null,
                enrollment_source: "visitor_list_added",
                context: {
                    trigger_id: triggerNodeId,
                    visitor_list_id: visitorListId,
                    added_time: addedTime.toISOString(),
                    current_node_id: triggerNodeId,
                },
            })
            .select()
            .single();

        if (enrollmentError) {
            throw new Error(
                `Failed to enroll contact in workflow: ${enrollmentError.message}`,
            );
        }

        logger.info("Contact enrolled in workflow", {
            workflowId: workflow.id,
            contactId: visitorContact.id,
            triggerNodeId,
        });

        // Find and process next nodes
        await processNextNodes(
            workflow,
            visitorContact,
            triggerNodeId,
            visitorListId,
            addedTime,
            workspaceId,
            supabase,
        );
    }
}

async function processNextNodes(
    workflow: Workflow,
    visitorContact: VisitorContact,
    currentNodeId: string,
    visitorListId: string,
    addedTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    // Find transitions from current node
    const transitions = workflow.execution_flow.execution.transitions.filter(
        (t: ExecutionTransition) => t.fromNodeId === currentNodeId,
    );

    // Process each transition
    for (const transition of transitions) {
        // Add delay if specified
        if (transition.delayMs && transition.delayMs > 0) {
            // Queue delayed execution - for now, process immediately
            // TODO: Implement proper delayed execution when needed
            logger.info("Delay requested but not implemented yet", {
                delayMs: transition.delayMs,
                transitionId: transition.id,
            });
        }

        await processNode(
            workflow,
            visitorContact,
            transition.toNodeId,
            visitorListId,
            addedTime,
            workspaceId,
            supabase,
        );
    }
}

async function processActionNode(
    workflow: Workflow,
    visitorContact: VisitorContact,
    nodeId: string,
    node: ExecutionNode,
    visitorListId: string,
    addedTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    if (node.nodeSubtype === "add_to_campaign") {
        const targetCampaignId = node.configuration
            ?.target_campaign_id as string;

        if (targetCampaignId) {
            try {
                // First, create a contact from the visitor contact data
                const contactToInsert = {
                    email: visitorContact.email,
                    first_name: visitorContact.first_name,
                    last_name: visitorContact.last_name,
                    name:
                        visitorContact.full_name ||
                        [visitorContact.first_name, visitorContact.last_name]
                            .filter(Boolean)
                            .join(" ") ||
                        visitorContact.email,
                    linkedin_url: visitorContact.linkedin_url,
                    source: "visitor_list",
                    source_id: visitorContact.id,
                    enriched_at: dayjs().toISOString(),
                };

                // Check if contact already exists by email
                const { data: existingContact, error: contactCheckError } =
                    await supabase
                        .from("contacts")
                        .select("id, email")
                        .eq("email", visitorContact.email)
                        .single();

                let contact: ContactRow;

                if (existingContact && !contactCheckError) {
                    // Use existing contact
                    contact = existingContact as ContactRow;
                    logger.info("Using existing contact", {
                        contactId: contact.id,
                        email: contact.email,
                    });
                } else {
                    // Create new contact
                    const insertedContacts = await insertContacts([
                        contactToInsert,
                    ]);
                    if (!insertedContacts || insertedContacts.length === 0) {
                        throw new Error(
                            "Failed to create contact from visitor data",
                        );
                    }
                    contact = insertedContacts[0];
                    logger.info("Created new contact from visitor data", {
                        contactId: contact.id,
                        visitorContactId: visitorContact.id,
                    });
                }

                // Check if contact is already in this campaign
                const {
                    data: existingCampaignContact,
                    error: campaignContactCheckError,
                } = await supabase
                    .from("campaign_contacts")
                    .select("contact_id, campaign_id")
                    .eq("campaign_id", targetCampaignId)
                    .eq("contact_id", contact.id)
                    .single();

                if (existingCampaignContact && !campaignContactCheckError) {
                    logger.info("Contact already in campaign", {
                        campaignId: targetCampaignId,
                        contactId: contact.id,
                    });
                    return;
                }

                // Calculate next action time
                const nextActionAt = dayjs().toISOString();

                // Create campaign contact relationship
                const campaignContactToInsert = {
                    contact_id: contact.id,
                    campaign_id: targetCampaignId,
                    workspace_id: workspaceId,
                    buyer_persona: null, // Will be enriched later
                    next_action_status: contactNextAction.Values.enrich_contact,
                    next_action_at: nextActionAt,
                };

                // Insert campaign contact
                await insertCampaignContacts([campaignContactToInsert]);

                logger.info("Successfully added visitor contact to campaign", {
                    campaignId: targetCampaignId,
                    contactId: contact.id,
                    visitorContactId: visitorContact.id,
                    nextActionStatus: contactNextAction.Values.enrich_contact,
                    nextActionAt,
                });
            } catch (error) {
                logger.error("Failed to add visitor contact to campaign", {
                    error:
                        error instanceof Error ? error.message : String(error),
                    campaignId: targetCampaignId,
                    visitorContactId: visitorContact.id,
                });
                throw error;
            }
        }
    }

    // Process next nodes
    await processNextNodes(
        workflow,
        visitorContact,
        nodeId,
        visitorListId,
        addedTime,
        workspaceId,
        supabase,
    );
}

async function processConditionNode(
    workflow: Workflow,
    visitorContact: VisitorContact,
    nodeId: string,
    node: ExecutionNode,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    // Implement condition logic here
    // For now, just process next nodes
    await processNextNodes(
        workflow,
        visitorContact,
        nodeId,
        "", // No visitor list context for conditions
        new Date(),
        workspaceId,
        supabase,
    );
}

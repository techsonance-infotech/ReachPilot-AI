import { addJob } from "@/workers";
import { JobTypes } from "@/models/jobs";
import logger from "@/utils/log";
import { supabase } from "@/services/supabase";
import { SupabaseClient } from "@supabase/supabase-js";

interface ProcessWorkflowParams {
    contactId: string;
    campaignId: string;
    workspaceId: string;
    completionTime: Date;
}

export interface ExecutionFlow {
    execution: {
        entryPoint: string;
        nodes: Record<string, ExecutionNode>;
        transitions: ExecutionTransition[];
    };
}

interface ExecutionNode {
    id: string;
    nodeType: string;
    nodeSubtype: string;
    configuration: Record<string, unknown>;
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

interface Email {
    id: string;
    status: string;
    sentiments: string[] | null;
    contact_id: string | null;
    campaign_id: string | null;
    created_at: string;
    sent_at: string | null;
    received_at: string | null;
}

interface ConditionConfig {
    type: string;
    subtype?: string;
    subsubtype?: string;
}

interface Workflow {
    id: string;
    name: string;
    execution_flow?: ExecutionFlow;
    trigger_campaign_ids?: string[];
}

interface Contact {
    id: string;
    [key: string]: unknown;
}

export async function processWorkflow(params: ProcessWorkflowParams) {
    const { contactId, campaignId, workspaceId, completionTime } = params;

    logger.info("Processing workflow for campaign completion", {
        contactId,
        campaignId,
        workspaceId,
    });

    try {
        // Get contact details
        const { data: contact, error: contactError } = await supabase
            .from("contacts")
            .select("*")
            .eq("id", contactId)
            .single();

        if (contactError || !contact) {
            throw new Error(`Contact not found: ${contactId}`);
        }

        // Get all active workflows for this workspace that reference the completed campaign
        // This includes workflows where this campaign is the entry point OR where this campaign is in trigger_campaign_ids
        const { data: workflows, error: workflowsError } = await supabase
            .from("campaign_workflows")
            .select(
                `
                id,
                name,
                execution_flow,
                entry_campaign_id
            `,
            )
            .eq("workspace_id", workspaceId)
            .eq("is_active", true)
            .eq("entry_campaign_id", campaignId);

        if (workflowsError) {
            throw new Error(
                `Failed to fetch workflows: ${workflowsError.message}`,
            );
        }

        if (!workflows || workflows.length === 0) {
            logger.info("No active workflows found for workspace", {
                workspaceId,
            });
            return;
        }

        // Process each workflow
        for (const workflow of workflows) {
            const typedWorkflow: Workflow = {
                id: workflow.id,
                name: workflow.name,
                execution_flow:
                    workflow.execution_flow as unknown as ExecutionFlow,
            };
            await processSingleWorkflow(
                typedWorkflow,
                contact,
                campaignId,
                workspaceId,
                completionTime,
                supabase,
            );
        }
    } catch (error) {
        logger.error("Error processing workflow", {
            contactId,
            campaignId,
            workspaceId,
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}

async function processSingleWorkflow(
    workflow: Workflow,
    contact: Contact,
    completedCampaignId: string,
    workspaceId: string,
    completionTime: Date,
    supabase: SupabaseClient,
) {
    logger.info("Processing single workflow", {
        workflowId: workflow.id,
        workflowName: workflow.name,
    });

    // Check if workflow has execution flow
    if (!workflow.execution_flow?.execution?.nodes) {
        logger.info("No execution flow found", { workflowId: workflow.id });
        return;
    }

    // Check if contact is already enrolled in this workflow
    const { data: existingEnrollment } = await supabase
        .from("workflow_enrollments")
        .select("*")
        .eq("workflow_id", workflow.id)
        .eq("contact_id", contact.id)
        .single();

    if (existingEnrollment) {
        logger.info(
            "Contact already enrolled in workflow, checking for matching triggers",
            {
                workflowId: workflow.id,
                contactId: contact.id,
            },
        );

        // Check if the completed campaign is in the workflow's trigger_campaign_ids
        const triggerCampaignIds = workflow.trigger_campaign_ids || [];
        if (triggerCampaignIds.includes(completedCampaignId)) {
            logger.info("Found matching trigger campaign in workflow", {
                workflowId: workflow.id,
                completedCampaignId,
                triggerCampaignIds,
            });

            // Find the node that corresponds to this campaign
            const matchingNode = Object.entries(
                workflow.execution_flow.execution.nodes,
            ).find(([_, node]) => {
                if (
                    node.nodeType === "trigger" &&
                    node.nodeSubtype === "campaign_completed"
                ) {
                    const triggerConfig = node.configuration
                        ?.trigger_config as Record<string, unknown>;
                    return (
                        triggerConfig?.completed_campaign_id ===
                        completedCampaignId
                    );
                } else if (
                    node.nodeType === "action" &&
                    node.nodeSubtype === "add_to_campaign"
                ) {
                    return (
                        node.configuration?.target_campaign_id ===
                        completedCampaignId
                    );
                }
                return false;
            });

            if (matchingNode) {
                const [nodeId, node] = matchingNode;
                logger.info("Processing matching node for completed campaign", {
                    workflowId: workflow.id,
                    nodeId,
                    nodeType: node.nodeType,
                    nodeSubtype: node.nodeSubtype,
                    completedCampaignId,
                });

                // Process this node
                await processNode(
                    workflow,
                    contact,
                    nodeId,
                    completedCampaignId,
                    completionTime,
                    workspaceId,
                    supabase,
                );
            } else {
                logger.warn("No matching node found for trigger campaign", {
                    workflowId: workflow.id,
                    completedCampaignId,
                });
            }
        } else {
            logger.info(
                "Completed campaign not found in workflow trigger campaigns",
                {
                    workflowId: workflow.id,
                    completedCampaignId,
                    triggerCampaignIds,
                },
            );
        }

        // The logic now handles this in the else block above
        return;
    }

    // For new enrollments, start processing from the entry point
    const entryNodeId = workflow.execution_flow.execution.entryPoint;
    await processNode(
        workflow,
        contact,
        entryNodeId,
        completedCampaignId,
        completionTime,
        workspaceId,
        supabase,
    );
}

export async function processNode(
    workflow: Workflow,
    contact: Contact,
    nodeId: string,
    completedCampaignId: string,
    completionTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    const node = workflow.execution_flow!.execution.nodes[nodeId];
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
                contact,
                nodeId,
                node,
                completedCampaignId,
                completionTime,
                workspaceId,
                supabase,
            );
            break;
        case "condition":
            await processConditionNode(
                workflow,
                contact,
                nodeId,
                node,
                workspaceId,
                supabase,
            );
            break;
        case "action":
            await processActionNode(
                workflow,
                contact,
                nodeId,
                node,
                completedCampaignId,
                completionTime,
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
    contact: Contact,
    triggerNodeId: string,
    triggerNode: ExecutionNode,
    completedCampaignId: string,
    completionTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    // For campaign_completed triggers, we already know the campaign is completed
    if (triggerNode.nodeSubtype === "campaign_completed") {
        // Enroll contact in workflow
        const { error: enrollmentError } = await supabase
            .from("workflow_enrollments")
            .insert({
                workflow_id: workflow.id,
                contact_id: contact.id,
                current_stage_id: null, // For execution flow, we don't use stage_id
                enrollment_source: "campaign_completion",
                context: {
                    trigger_id: triggerNodeId,
                    completed_campaign_id: completedCampaignId,
                    completion_time: completionTime.toISOString(),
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
            contactId: contact.id,
            stageId: triggerNodeId,
        });

        // Find and process next nodes
        await processNextNodes(
            workflow,
            contact,
            triggerNodeId,
            completedCampaignId,
            completionTime,
            workspaceId,
            supabase,
        );
    }
}

async function processConditionNode(
    workflow: Workflow,
    contact: Contact,
    conditionNodeId: string,
    conditionNode: ExecutionNode,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    logger.info("Processing condition node", {
        workflowId: workflow.id,
        conditionNodeId,
    });

    // Get contact's email activities
    const { data: emails, error: emailsError } = await supabase
        .from("emails")
        .select(
            `
            id,
            status,
            sentiments,
            contact_id,
            campaign_id,
            created_at,
            sent_at,
            received_at
        `,
        )
        .eq("contact_id", contact.id)
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

    if (emailsError) {
        throw new Error(`Failed to fetch emails: ${emailsError.message}`);
    }

    if (!emails || emails.length === 0) {
        logger.info("No emails found for contact", { contactId: contact.id });
        return;
    }

    // Check if condition is met
    const conditionConfig = conditionNode.configuration?.condition as Record<
        string,
        unknown
    >;
    if (!conditionConfig || !conditionConfig.type) {
        logger.warn("No condition config found or missing type", {
            conditionNodeId,
        });
        return;
    }

    const conditionMet = await checkEmailCondition(
        emails,
        conditionConfig as unknown as ConditionConfig,
    );

    if (conditionMet) {
        logger.info("Condition met, proceeding to next stage", {
            workflowId: workflow.id,
            conditionNodeId,
        });

        // Find and process next nodes
        await processNextNodes(
            workflow,
            contact,
            conditionNodeId,
            null,
            null,
            workspaceId,
            supabase,
        );
    } else {
        logger.info("Condition not met", {
            workflowId: workflow.id,
            conditionNodeId,
        });
    }
}

async function processActionNode(
    workflow: Workflow,
    contact: Contact,
    actionNodeId: string,
    actionNode: ExecutionNode,
    completedCampaignId: string,
    completionTime: Date,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    logger.info("Processing action node", {
        workflowId: workflow.id,
        actionNodeId,
        nodeSubtype: actionNode.nodeSubtype,
    });

    if (actionNode.nodeSubtype === "add_to_campaign") {
        const targetCampaignId = actionNode.configuration
            .target_campaign_id as string;
        const delayDays = actionNode.configuration.delay_days as number;
        const delayHours = actionNode.configuration.delay_hours as number;

        if (targetCampaignId) {
            // Calculate delay in milliseconds
            let delayMs = 0;
            if (delayDays) {
                delayMs += delayDays * 24 * 60 * 60 * 1000;
            }
            if (delayHours) {
                delayMs += delayHours * 60 * 60 * 1000;
            }

            logger.info("Adding contact to target campaign", {
                targetCampaignId,
                contactId: contact.id,
                delayMs,
                delayDays,
                delayHours,
            });

            // Use the new addContactToCampaign job with delay support
            await addJob(JobTypes.AddContactToCampaign, {
                campaignId: targetCampaignId,
                contactId: contact.id,
                workspaceId,
                delayMs,
            });

            // For "add to campaign" actions, we don't continue processing
            // The workflow will be triggered again when the target campaign completes
            logger.info(
                "Stopping workflow processing for add_to_campaign action",
                {
                    workflowId: workflow.id,
                    actionNodeId,
                    targetCampaignId,
                },
            );
            return;
        }
    }

    // Find and process next nodes (only for non-add_to_campaign actions)
    await processNextNodes(
        workflow,
        contact,
        actionNodeId,
        completedCampaignId,
        completionTime,
        workspaceId,
        supabase,
    );
}

async function processNextNodes(
    workflow: Workflow,
    contact: Contact,
    currentNodeId: string,
    completedCampaignId: string | null,
    completionTime: Date | null,
    workspaceId: string,
    supabase: SupabaseClient,
) {
    // Find all transitions from the current node
    const transitions = workflow.execution_flow!.execution.transitions.filter(
        (t) => t.fromNodeId === currentNodeId,
    );

    for (const transition of transitions) {
        const nextNodeId = transition.toNodeId;
        const nextNode = workflow.execution_flow!.execution.nodes[nextNodeId];

        if (!nextNode) {
            logger.warn("Next node not found", {
                nextNodeId,
                workflowId: workflow.id,
            });
            continue;
        }

        // Handle different transition types
        switch (transition.transitionType) {
            case "direct":
                // Process immediately
                await processNode(
                    workflow,
                    contact,
                    nextNodeId,
                    completedCampaignId!,
                    completionTime!,
                    workspaceId,
                    supabase,
                );
                break;
            case "delay": {
                // Process with delay
                const delayMs = transition.delayMs || 0;
                if (delayMs > 0) {
                    logger.info("Scheduling delayed node processing", {
                        nextNodeId,
                        delayMs,
                        workflowId: workflow.id,
                    });

                    // Schedule the next node processing with delay
                    await addJob(
                        JobTypes.ProcessWorkflow,
                        {
                            contactId: contact.id,
                            campaignId: completedCampaignId || "",
                            workspaceId,
                            completionTime: completionTime || new Date(),
                            nextNodeId,
                            workflowId: workflow.id,
                        },
                        { runAt: new Date(Date.now() + delayMs) },
                    );
                } else {
                    // No delay, process immediately
                    await processNode(
                        workflow,
                        contact,
                        nextNodeId,
                        completedCampaignId!,
                        completionTime!,
                        workspaceId,
                        supabase,
                    );
                }
                break;
            }
            case "conditional":
                // For conditional transitions, we need to check the condition
                // This is handled in the condition node processing
                await processNode(
                    workflow,
                    contact,
                    nextNodeId,
                    completedCampaignId!,
                    completionTime!,
                    workspaceId,
                    supabase,
                );
                break;
            default:
                logger.warn("Unknown transition type", {
                    transitionType: transition.transitionType,
                    transitionId: transition.id,
                });
        }
    }
}

async function checkEmailCondition(
    emails: Email[],
    conditionConfig: ConditionConfig,
): Promise<boolean> {
    const { type, subtype, subsubtype } = conditionConfig;

    logger.debug("Checking email condition", {
        type,
        subtype,
        subsubtype,
        emailsCount: emails.length,
        emails: emails.map((e) => ({
            id: e.id,
            status: e.status,
            sentiments: e.sentiments,
        })),
    });

    let result: boolean;
    switch (type) {
        case "opened":
            result = checkOpenedCondition(emails, subtype, subsubtype);
            break;
        case "not_opened":
            result = checkNotOpenedCondition(emails, subtype);
            break;
        case "clicked":
            result = checkClickedCondition(emails, subtype);
            break;
        case "replied":
            result = checkRepliedCondition(emails, subtype);
            break;
        default:
            logger.warn("Unknown condition type", { type });
            return false;
    }

    logger.debug("Email condition result", {
        type,
        subtype,
        subsubtype,
        result,
    });

    return result;
}

function checkOpenedCondition(
    emails: Email[],
    subtype?: string,
    subsubtype?: string,
): boolean {
    // Check if any email has been opened (excluding "Sent" status)
    const openedEmails = emails.filter(
        (email) =>
            email.sentiments?.includes("Opened") ||
            email.sentiments?.includes("Clicked") ||
            email.sentiments?.includes("Video clicked") ||
            email.sentiments?.includes("Video watched"),
    );

    if (openedEmails.length === 0) {
        return false;
    }

    if (!subtype) {
        return true; // Just check if any email was opened
    }

    if (subtype === "not_responded") {
        // Check if opened but no reply
        return openedEmails.some(
            (email) =>
                !email.sentiments?.includes("Replied") &&
                !email.sentiments?.includes("Positive") &&
                !email.sentiments?.includes("Negative") &&
                !email.sentiments?.includes("Neutral"),
        );
    }

    if (subtype === "responded" && subsubtype) {
        // Check for specific response types
        return openedEmails.some((email) =>
            email.sentiments?.includes(subsubtype),
        );
    }

    return false;
}

function checkNotOpenedCondition(emails: Email[], _subtype?: string): boolean {
    // Check if any emails have been opened (excluding "Sent" status)
    const openedEmails = emails.filter(
        (email) =>
            email.sentiments?.includes("Opened") ||
            email.sentiments?.includes("Clicked") ||
            email.sentiments?.includes("Video clicked") ||
            email.sentiments?.includes("Video watched"),
    );

    if (openedEmails.length > 0) {
        logger.debug("Not opened condition failed: found opened emails", {
            openedEmails: openedEmails.map((e) => ({
                id: e.id,
                status: e.status,
                sentiments: e.sentiments,
            })),
        });
        return false;
    }

    // For "not_opened" condition, we don't need to check subtypes
    // If no emails are opened, the condition is met
    logger.debug("Not opened condition passed: no emails opened", {
        emails: emails.map((e) => ({
            id: e.id,
            status: e.status,
            sentiments: e.sentiments,
        })),
    });
    return true;
}

function checkClickedCondition(emails: Email[], subtype?: string): boolean {
    const clickedEmails = emails.filter(
        (email) =>
            email.sentiments?.includes("Clicked") ||
            email.sentiments?.includes("Video clicked") ||
            email.sentiments?.includes("Video watched"),
    );

    if (clickedEmails.length === 0) {
        return false;
    }

    if (!subtype) {
        return true;
    }

    switch (subtype) {
        case "link_clicked":
            return clickedEmails.some((email) =>
                email.sentiments?.includes("Clicked"),
            );
        case "video_clicked":
            return clickedEmails.some((email) =>
                email.sentiments?.includes("Video clicked"),
            );
        case "video_watched":
            return clickedEmails.some((email) =>
                email.sentiments?.includes("Video watched"),
            );
        default:
            return false;
    }
}

function checkRepliedCondition(emails: Email[], subtype?: string): boolean {
    const repliedEmails = emails.filter(
        (email) =>
            email.sentiments?.includes("Replied") ||
            email.sentiments?.includes("Positive") ||
            email.sentiments?.includes("Question") ||
            email.sentiments?.includes("Negative") ||
            email.sentiments?.includes("Neutral") ||
            email.sentiments?.includes("Out of office"),
    );

    if (repliedEmails.length === 0) {
        return false;
    }

    if (!subtype) {
        return true;
    }

    return repliedEmails.some((email) => email.sentiments?.includes(subtype));
}

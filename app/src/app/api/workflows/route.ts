import { NextRequest, NextResponse } from "next/server";
import { createSupabaseServerClient } from "@/server/services/supabase";

interface NodeData {
    label?: string;
    subtype?: string;
    configuration?: Record<string, unknown>;
    icon?: string;
    color?: string;
}

interface Position {
    x?: number;
    y?: number;
}

interface WorkflowNode {
    id: string;
    type?: string;
    data?: NodeData;
    position?: Position;
}

interface WorkflowEdge {
    id: string;
    source: string;
    target: string;
}

// Add type definitions for execution flow
interface ExecutionNode {
    nodeType: string;
    nodeSubtype: string;
    configuration?: Record<string, unknown>;
    position?: Position;
    metadata: {
        label?: string;
        icon?: string;
        color?: string;
    };
}

interface ExecutionTransition {
    id: string;
    fromNodeId: string;
    toNodeId: string;
}

interface ExecutionFlow {
    execution: {
        entryPoint: string;
        nodes: Record<string, ExecutionNode>;
        transitions: ExecutionTransition[];
    };
}

export async function GET(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const workflowId = url.searchParams.get("id");

        const supabase = await createSupabaseServerClient();

        if (workflowId) {
            // Get specific workflow with stages
            const { data: workflow, error } = await supabase
                .from("campaign_workflows")
                .select(
                    `
          *,
          workflow_stages (
            id,
            name,
            stage_type,
            position,
            configuration
          )
        `,
                )
                .eq("id", workflowId)
                .single();

            if (error) {
                return NextResponse.json(
                    { error: error.message },
                    { status: 500 },
                );
            }

            // Fetch transitions related to this workflow's stages
            let transitions: unknown[] = [];
            const stageIds = (workflow?.workflow_stages || []).map(
                (s: { id: string }) => s.id,
            );
            if (stageIds.length > 0) {
                const { data: stageTransitions, error: transitionsError } =
                    await supabase
                        .from("stage_transitions")
                        .select(
                            `id, from_stage_id, to_stage_id, trigger_event, conditions, delay_hours, priority, is_active`,
                        )
                        .in("from_stage_id", stageIds);

                if (!transitionsError && stageTransitions) {
                    transitions = stageTransitions;
                }
            }

            // If workflow has execution_flow, return it directly
            if (workflow.execution_flow) {
                return NextResponse.json({
                    data: workflow,
                    success: true,
                });
            }

            // Otherwise return the old format with stages
            return NextResponse.json({
                data: { ...workflow, stage_transitions: transitions },
                success: true,
            });
        } else {
            // Get all workflows
            const { data: workflows, error } = await supabase
                .from("campaign_workflows")
                .select("*")
                .order("created_at", { ascending: false });

            if (error) {
                return NextResponse.json(
                    { error: error.message },
                    { status: 500 },
                );
            }

            return NextResponse.json({ data: workflows || [], success: true });
        }
    } catch (_error) {
        return NextResponse.json(
            { error: "Internal server error", success: false },
            { status: 500 },
        );
    }
}

export async function POST(request: NextRequest) {
    try {
        const body = await request.json();
        const { name, description, executionFlow, triggerCampaignIds } = body;

        if (!name) {
            return NextResponse.json(
                { error: "Name is required", success: false },
                { status: 400 },
            );
        }

        // Extract entry campaign ID or visitor list ID from the trigger configuration
        let entryCampaignId: string | undefined;
        let _visitorListId: string | undefined;

        if (executionFlow?.execution?.entryPoint) {
            const entryNode =
                executionFlow.execution.nodes[
                    executionFlow.execution.entryPoint
                ];
            if (entryNode?.nodeType === "trigger") {
                if (entryNode.nodeSubtype === "campaign_completed") {
                    const triggerConfig = entryNode.configuration
                        ?.trigger_config as Record<string, unknown>;
                    const campaignId =
                        triggerConfig?.completed_campaign_id as string;
                    // Only set entryCampaignId if it's a valid non-empty string
                    if (campaignId && campaignId.trim() !== "") {
                        entryCampaignId = campaignId;
                    }
                } else if (entryNode.nodeSubtype === "visitor_list_added") {
                    const triggerConfig = entryNode.configuration
                        ?.trigger_config as Record<string, unknown>;
                    const listId = triggerConfig?.visitor_list_id as string;
                    if (listId && listId.trim() !== "") {
                        _visitorListId = listId;
                    }
                }
            }
        }

        const supabase = await createSupabaseServerClient();

        // Get the workspace_id from the user's session
        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "User not authenticated", success: false },
                { status: 401 },
            );
        }

        // Get user's workspace
        const { data: userWorkspaces, error: workspaceError } = await supabase
            .from("workspace_users")
            .select("workspace_id")
            .eq("user_id", user.id)
            .limit(1);

        if (workspaceError || !userWorkspaces || userWorkspaces.length === 0) {
            return NextResponse.json(
                { error: "User workspace not found", success: false },
                { status: 400 },
            );
        }

        const workspaceId = userWorkspaces[0].workspace_id;

        // Convert executionFlow to the format the frontend expects
        let settings = null;
        if (executionFlow) {
            const typedExecutionFlow = executionFlow as ExecutionFlow;
            const flow = {
                version: 1,
                startNode: typedExecutionFlow.execution.entryPoint,
                nodes: Object.fromEntries(
                    Object.entries(typedExecutionFlow.execution.nodes).map(
                        ([id, node]) => [
                            id,
                            {
                                id,
                                kind: node.nodeType,
                                type: node.nodeSubtype,
                                config: node.configuration,
                            },
                        ],
                    ),
                ),
                transitions: typedExecutionFlow.execution.transitions.map(
                    (t: ExecutionTransition) => ({
                        id: t.id,
                        from: t.fromNodeId,
                        to: t.toNodeId,
                    }),
                ),
            };

            const graph = {
                version: 1,
                nodes: Object.entries(typedExecutionFlow.execution.nodes).map(
                    ([id, node]) => ({
                        id,
                        type: node.nodeType,
                        subtype: node.nodeSubtype,
                        position: node.position,
                        configuration: node.configuration,
                        label: node.metadata.label,
                        icon: node.metadata.icon,
                        color: node.metadata.color,
                    }),
                ),
                edges: typedExecutionFlow.execution.transitions.map(
                    (t: ExecutionTransition) => ({
                        id: t.id,
                        source: t.fromNodeId,
                        target: t.toNodeId,
                    }),
                ),
            };

            settings = { flow, graph };
        }

        // Create workflow
        const { data: workflow, error } = await supabase
            .from("campaign_workflows")
            .insert({
                name,
                description: description || null,
                workspace_id: workspaceId,
                entry_campaign_id: entryCampaignId,
                trigger_campaign_ids: triggerCampaignIds || [],
                is_active: false,
                entry_conditions: {},
                exit_conditions: {},
                settings: settings
                    ? JSON.parse(JSON.stringify(settings))
                    : null,
            })
            .select()
            .single();

        if (error) {
            return NextResponse.json(
                { error: error.message, success: false },
                { status: 500 },
            );
        }

        return NextResponse.json({ data: workflow, success: true });
    } catch (_error) {
        return NextResponse.json(
            { error: "Internal server error", success: false },
            { status: 500 },
        );
    }
}

export async function PUT(request: NextRequest) {
    try {
        const body = await request.json();
        const {
            id,
            name,
            description,
            is_active,
            nodes,
            edges,
            executionFlow,
            triggerCampaignIds,
        } = body;

        if (!id) {
            return NextResponse.json(
                { error: "Workflow ID is required", success: false },
                { status: 400 },
            );
        }

        // Extract entry campaign ID from the trigger configuration if available
        let entryCampaignId: string | undefined;
        if (executionFlow?.execution?.entryPoint) {
            const entryNode =
                executionFlow.execution.nodes[
                    executionFlow.execution.entryPoint
                ];
            if (
                entryNode?.nodeType === "trigger" &&
                entryNode.nodeSubtype === "campaign_completed"
            ) {
                const triggerConfig = entryNode.configuration
                    ?.trigger_config as Record<string, unknown>;
                entryCampaignId =
                    triggerConfig?.completed_campaign_id as string;
            }
        }

        const supabase = await createSupabaseServerClient();

        // Build update object with only defined fields
        const updateData: Record<string, unknown> = {};
        if (name !== undefined) {
            updateData.name = name;
        }
        if (description !== undefined) {
            updateData.description = description;
        }
        if (is_active !== undefined) {
            updateData.is_active = is_active;
        }
        if (triggerCampaignIds !== undefined) {
            updateData.trigger_campaign_ids = triggerCampaignIds;
        }
        updateData.updated_at = new Date().toISOString();

        // Convert executionFlow to the format the frontend expects
        if (executionFlow) {
            const typedExecutionFlow = executionFlow as ExecutionFlow;
            const flow = {
                version: 1,
                startNode: typedExecutionFlow.execution.entryPoint,
                nodes: Object.fromEntries(
                    Object.entries(typedExecutionFlow.execution.nodes).map(
                        ([id, node]) => [
                            id,
                            {
                                id,
                                kind: node.nodeType,
                                type: node.nodeSubtype,
                                config: node.configuration,
                            },
                        ],
                    ),
                ),
                transitions: typedExecutionFlow.execution.transitions.map(
                    (t: ExecutionTransition) => ({
                        id: t.id,
                        from: t.fromNodeId,
                        to: t.toNodeId,
                    }),
                ),
            };

            const graph = {
                version: 1,
                nodes: Object.entries(typedExecutionFlow.execution.nodes).map(
                    ([id, node]) => ({
                        id,
                        type: node.nodeType,
                        subtype: node.nodeSubtype,
                        position: node.position,
                        configuration: node.configuration,
                        label: node.metadata.label,
                        icon: node.metadata.icon,
                        color: node.metadata.color,
                    }),
                ),
                edges: typedExecutionFlow.execution.transitions.map(
                    (t: ExecutionTransition) => ({
                        id: t.id,
                        source: t.fromNodeId,
                        target: t.toNodeId,
                    }),
                ),
            };

            updateData.settings = JSON.parse(JSON.stringify({ flow, graph }));
            updateData.execution_flow = executionFlow;

            // Update entry_campaign_id if available
            if (entryCampaignId) {
                updateData.entry_campaign_id = entryCampaignId;
            }
        } else if (nodes && edges) {
            const nArray = nodes as WorkflowNode[];
            const eArray = edges as WorkflowEdge[];

            const graph = {
                version: 1,
                nodes: nArray.map((n) => ({
                    id: n.id,
                    type: n.type,
                    subtype: n.data?.subtype,
                    position: n.position,
                    configuration: n.data?.configuration || {},
                    label: n.data?.label,
                    icon: n.data?.icon,
                    color: n.data?.color,
                })),
                edges: eArray.map((e) => ({
                    id: e.id,
                    source: e.source,
                    target: e.target,
                })),
            };

            const startNode =
                nArray.find((n) => n.type === "trigger")?.id ||
                nArray[0]?.id ||
                null;
            const flowNodes: Record<string, unknown> = {};
            for (const n of nArray) {
                flowNodes[n.id] = {
                    id: n.id,
                    kind: (n.type as string) || "action",
                    type: n.data?.subtype || "unknown",
                    config: n.data?.configuration || {},
                };
            }
            const flowTransitions = eArray.map((e) => ({
                id: e.id,
                from: e.source,
                to: e.target,
                event: "manual",
            }));
            const flow = {
                version: 1,
                startNode,
                nodes: flowNodes,
                transitions: flowTransitions,
            };

            // Save execution flow in dedicated column for backend processing
            if (body.executionFlow) {
                updateData.execution_flow = body.executionFlow;
                // Update entry_campaign_id if executionFlow is provided
                if (entryCampaignId) {
                    updateData.entry_campaign_id = entryCampaignId;
                }
            }

            updateData.settings = {
                graph,
                flow,
            };
        }

        // If is_active is being set to true, we need to ensure entry_campaign_id is set
        if (updateData.is_active === true) {
            // Get the current workflow to check if it has entry_campaign_id
            const { data: currentWorkflow, error: fetchError } = await supabase
                .from("campaign_workflows")
                .select("entry_campaign_id, execution_flow")
                .eq("id", id)
                .single();

            if (fetchError) {
                return NextResponse.json(
                    { error: fetchError.message, success: false },
                    { status: 500 },
                );
            }

            // If entry_campaign_id is not set, try to extract it from execution_flow
            if (
                !currentWorkflow.entry_campaign_id &&
                currentWorkflow.execution_flow
            ) {
                try {
                    const executionFlow =
                        currentWorkflow.execution_flow as Record<
                            string,
                            unknown
                        >;
                    const execution = executionFlow.execution as Record<
                        string,
                        unknown
                    >;

                    if (execution?.entryPoint && execution.nodes) {
                        const entryPoint = execution.entryPoint as string;
                        const nodes = execution.nodes as Record<
                            string,
                            Record<string, unknown>
                        >;
                        const entryNode = nodes[entryPoint];

                        if (entryNode?.nodeType === "trigger") {
                            if (
                                entryNode.nodeSubtype === "campaign_completed"
                            ) {
                                const configuration =
                                    entryNode.configuration as Record<
                                        string,
                                        unknown
                                    >;
                                const triggerConfig =
                                    configuration?.trigger_config as Record<
                                        string,
                                        unknown
                                    >;
                                const campaignId =
                                    triggerConfig?.completed_campaign_id as string;

                                if (campaignId) {
                                    updateData.entry_campaign_id = campaignId;
                                }
                            } else if (
                                entryNode.nodeSubtype === "visitor_list_added"
                            ) {
                                const configuration =
                                    entryNode.configuration as Record<
                                        string,
                                        unknown
                                    >;
                                const triggerConfig =
                                    configuration?.trigger_config as Record<
                                        string,
                                        unknown
                                    >;
                                const listId =
                                    triggerConfig?.visitor_list_id as string;

                                if (listId) {
                                    updateData.visitor_list_id = listId;
                                }
                            }
                        }
                    }
                } catch {
                    // Silently continue if extraction fails
                }
            }

            // If still no entry_campaign_id, return error
            if (
                !currentWorkflow.entry_campaign_id &&
                !updateData.entry_campaign_id
            ) {
                return NextResponse.json(
                    {
                        error: "Cannot activate workflow: No entry campaign configured. Please configure the workflow trigger first.",
                        success: false,
                    },
                    { status: 400 },
                );
            }
        }

        // Update workflow
        const { data: workflow, error } = await supabase
            .from("campaign_workflows")
            .update(updateData)
            .eq("id", id)
            .select()
            .single();

        if (error) {
            return NextResponse.json(
                { error: error.message, success: false },
                { status: 500 },
            );
        }

        // Only update workflow stages if explicitly provided (legacy support)
        // Modern workflows use execution_flow instead
        if (nodes && edges && !executionFlow) {
            // Delete existing stages and transitions
            await supabase
                .from("workflow_stages")
                .delete()
                .eq("workflow_id", id);

            // Create new stages
            if (nodes.length > 0) {
                const typedNodes = nodes as WorkflowNode[];
                const stageInserts = typedNodes.map((node, index) => ({
                    workflow_id: id as string,
                    name: node.data?.label || `Stage ${index + 1}`,
                    stage_type: mapNodeTypeToStageType(
                        node.data?.subtype || "unknown",
                    ) as
                        | "wait"
                        | "campaign"
                        | "score_check"
                        | "crm_action"
                        | "meeting_action"
                        | "split_test",
                    position: index + 1,
                    configuration: JSON.parse(
                        JSON.stringify({
                            ...(node.data?.configuration || {}),
                            __meta: {
                                label: node.data?.label,
                                subtype: node.data?.subtype,
                                nodeKind: node.type,
                                position: node.position,
                                clientId: node.id,
                            },
                        }),
                    ),
                    is_active: true,
                }));

                const { data: stages, error: stagesError } = await supabase
                    .from("workflow_stages")
                    .insert(stageInserts)
                    .select();

                if (stagesError) {
                    return NextResponse.json(
                        { error: stagesError.message, success: false },
                        { status: 500 },
                    );
                }

                // Create transitions from edges
                if (edges.length > 0 && stages) {
                    const typedEdges = edges as WorkflowEdge[];
                    const transitionInserts = typedEdges
                        .map((edge) => {
                            const fromStage = stages.find(
                                (s: Record<string, unknown>) =>
                                    typedNodes.find((n) => n.id === edge.source)
                                        ?.data?.label === s.name,
                            );
                            const toStage = stages.find(
                                (s: Record<string, unknown>) =>
                                    typedNodes.find((n) => n.id === edge.target)
                                        ?.data?.label === s.name,
                            );

                            return {
                                from_stage_id: fromStage?.id as string,
                                to_stage_id: toStage?.id as string,
                                trigger_event: "manual_trigger" as const,
                                conditions: {},
                                delay_hours: 0,
                                priority: 1,
                                is_active: true,
                            };
                        })
                        .filter((t) => {
                            return t.from_stage_id && t.to_stage_id;
                        });

                    if (transitionInserts.length > 0) {
                        const { error: transitionsError } = await supabase
                            .from("stage_transitions")
                            .insert(transitionInserts);

                        if (transitionsError) {
                            return NextResponse.json(
                                {
                                    error: transitionsError.message,
                                    success: false,
                                },
                                { status: 500 },
                            );
                        }
                    }
                }
            }
        }

        return NextResponse.json({ data: workflow, success: true });
    } catch (_error) {
        return NextResponse.json(
            { error: "Internal server error", success: false },
            { status: 500 },
        );
    }
}

export async function DELETE(request: NextRequest) {
    try {
        const url = new URL(request.url);
        const workflowId = url.searchParams.get("id");

        if (!workflowId) {
            return NextResponse.json(
                { error: "Workflow ID is required", success: false },
                { status: 400 },
            );
        }

        const supabase = await createSupabaseServerClient();

        // Delete workflow (cascade will handle stages and transitions)
        const { error } = await supabase
            .from("campaign_workflows")
            .delete()
            .eq("id", workflowId);

        if (error) {
            return NextResponse.json(
                { error: error.message, success: false },
                { status: 500 },
            );
        }

        return NextResponse.json({ success: true });
    } catch (_error) {
        return NextResponse.json(
            { error: "Internal server error", success: false },
            { status: 500 },
        );
    }
}

// Helper function to map node types to database enum values
function mapNodeTypeToStageType(nodeType: string): string {
    const mapping: Record<string, string> = {
        // Hyphenated keys (old UI)
        "campaign-completed": "campaign",
        "score-threshold": "score_check",
        "crm-field-change": "crm_action",
        "time-delay": "wait",
        "add-to-campaign": "campaign",
        "update-crm": "crm_action",
        webhook: "crm_action",
        "score-adjustment": "score_check",
        // Underscored keys (new UI)
        lead_campaign_activity: "campaign",
        score_threshold: "score_check",
        crm_field_changed: "crm_action",
        time_delay: "wait",
        add_to_campaign: "campaign",
        update_crm: "crm_action",
        update_score: "score_check",
        if_condition: "split_test",
    };

    return mapping[nodeType] || "wait";
}

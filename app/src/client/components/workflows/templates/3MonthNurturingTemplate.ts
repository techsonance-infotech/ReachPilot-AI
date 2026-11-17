import { Node, Edge } from "@xyflow/react";

export interface WorkflowTemplate {
    id: string;
    name: string;
    description: string;
    nodes: Node[];
    edges: Edge[];
    totalDuration: string;
    touchpoints: number;
}

export const threeMonthNurturingTemplate: WorkflowTemplate = {
    id: "3-month-nurturing-template",
    name: "3-Month Lead Nurturing",
    description:
        "A realistic lead nurturing workflow that segments leads based on their engagement behavior and sends them through different nurturing paths. This template demonstrates how to handle various lead responses and create personalized follow-up sequences.",
    totalDuration: "3 months",
    touchpoints: 6,
    nodes: [
        // Level 1: Trigger
        {
            id: "trigger-1",
            type: "trigger",
            position: { x: 500, y: 0 },
            data: {
                label: "Campaign Completed",
                subtype: "campaign_completed",
                icon: "⚡",
                color: "#3b82f6",
                configuration: {
                    trigger_config: {
                        completed_campaign_id: "",
                    },
                },
                isConfigured: false,
                isTemplate: true,
            },
        },

        // Level 2: Initial Lead Segmentation (3 branches)
        {
            id: "condition-1",
            type: "condition",
            position: { x: 200, y: 200 },
            data: {
                label: "Positive Response",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "responded",
                        subsubtype: "positive",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-2",
            type: "condition",
            position: { x: 600, y: 200 },
            data: {
                label: "No Response",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "not_responded",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-3",
            type: "condition",
            position: { x: 1000, y: 200 },
            data: {
                label: "Not Opened",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "not_opened",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 3: First Follow-up Actions
        {
            id: "action-1",
            type: "action",
            position: { x: 200, y: 400 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 7, // Quick follow-up for high engagement
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-2",
            type: "action",
            position: { x: 600, y: 400 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 14, // Medium delay for medium engagement
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-3",
            type: "action",
            position: { x: 1000, y: 400 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 30, // Longer delay for low engagement
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 4: Secondary Engagement Checks
        {
            id: "condition-4",
            type: "condition",
            position: { x: -200, y: 600 },
            data: {
                label: "Link Clicked",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "clicked",
                        subsubtype: "link_clicked",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-5",
            type: "condition",
            position: { x: 200, y: 600 },
            data: {
                label: "Neutral Response",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "responded",
                        subsubtype: "neutral",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-6",
            type: "condition",
            position: { x: 600, y: 600 },
            data: {
                label: "Unsubscribed",
                subtype: "hierarchical_condition",
                icon: "🔀",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "replied",
                        subsubtype: "unsubscribed",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 5: Final Actions
        {
            id: "action-4",
            type: "action",
            position: { x: -200, y: 800 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 3, // Quick action for sales qualified
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-5",
            type: "action",
            position: { x: 200, y: 800 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 21, // Nurturing content for interested leads
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-6",
            type: "action",
            position: { x: 600, y: 800 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "⚙️",
                color: "#a855f7",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 60, // Long delay for win-back
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
    ],
    edges: [
        // Level 1 to Level 2
        {
            id: "trigger-1-to-condition-1",
            source: "trigger-1",
            target: "condition-1",
            type: "custom",
        },
        {
            id: "trigger-1-to-condition-2",
            source: "trigger-1",
            target: "condition-2",
            type: "custom",
        },
        {
            id: "trigger-1-to-condition-3",
            source: "trigger-1",
            target: "condition-3",
            type: "custom",
        },

        // Level 2 to Level 3
        {
            id: "condition-1-to-action-1",
            source: "condition-1",
            target: "action-1",
            type: "custom",
        },
        {
            id: "condition-2-to-action-2",
            source: "condition-2",
            target: "action-2",
            type: "custom",
        },
        {
            id: "condition-3-to-action-3",
            source: "condition-3",
            target: "action-3",
            type: "custom",
        },

        // Level 3 to Level 4 (from action-1)
        {
            id: "action-1-to-condition-4",
            source: "action-1",
            target: "condition-4",
            type: "custom",
        },
        {
            id: "action-1-to-condition-5",
            source: "action-1",
            target: "condition-5",
            type: "custom",
        },
        {
            id: "action-1-to-condition-6",
            source: "action-1",
            target: "condition-6",
            type: "custom",
        },

        // Level 4 to Level 5
        {
            id: "condition-4-to-action-4",
            source: "condition-4",
            target: "action-4",
            type: "custom",
        },
        {
            id: "condition-5-to-action-5",
            source: "condition-5",
            target: "action-5",
            type: "custom",
        },
        {
            id: "condition-6-to-action-6",
            source: "condition-6",
            target: "action-6",
            type: "custom",
        },
    ],
};

import { sixMonthNurturingTemplate } from "./6MonthNurturingTemplate";

export const workflowTemplates = [
    threeMonthNurturingTemplate,
    sixMonthNurturingTemplate,
];

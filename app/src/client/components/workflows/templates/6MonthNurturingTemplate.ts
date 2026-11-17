import { WorkflowTemplate } from "./3MonthNurturingTemplate";

export const sixMonthNurturingTemplate: WorkflowTemplate = {
    id: "6-month-nurturing-template",
    name: "6-Month Strategic Nurturing",
    description:
        "A comprehensive 6-month lead nurturing workflow following a strategic hierarchical structure with 5 planning areas, detailed outcomes, and phased implementation over 6 months.",
    totalDuration: "6 months",
    touchpoints: 21,
    nodes: [
        // Level 1: Main Project Trigger (1 node)
        {
            id: "trigger-1",
            type: "trigger",
            position: { x: 501.290669862694, y: -185.39469131461044 },
            data: {
                label: "Campaign Completed",
                subtype: "campaign_completed",
                icon: "📧",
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

        // Level 2: Core Planning Areas (4 branches)
        {
            id: "condition-1",
            type: "condition",
            position: { x: -110.22647169834838, y: 84.19831453558464 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
            position: { x: 276.6215467100919, y: 79.74332112280473 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
            position: { x: 686.1523334243013, y: 79.12788784190934 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
            id: "condition-4",
            type: "condition",
            position: { x: 1191.8895599511309, y: 81.11089645296983 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
            position: { x: -125.75260964848786, y: 426.258850976066 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 30, // Month 1
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-2",
            type: "action",
            position: { x: 267.98280979428625, y: 430.21802369691807 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 45, // Month 1-2
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-3",
            type: "action",
            position: { x: 690.5035765117758, y: 433.67074619975176 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 60, // Month 2
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-4",
            type: "action",
            position: { x: 1192.4456958068795, y: 433.1966087397435 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 75, // Month 2-3
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 4: Secondary Engagement Checks
        {
            id: "condition-5",
            type: "condition",
            position: { x: -549.9417132520045, y: 802.317739842887 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
        {
            id: "condition-6",
            type: "condition",
            position: { x: -150.6793801191074, y: 810.4596444842116 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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
            id: "condition-7",
            type: "condition",
            position: { x: 297.8033671163839, y: 842.2781275409845 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "clicked",
                        subsubtype: "button_clicked",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 5: Mid-cycle Actions
        {
            id: "action-5",
            type: "action",
            position: { x: -639.4367656845577, y: 1175.7109585988342 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "absolute",
                    delay_absolute_date: "",
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-6",
            type: "action",
            position: { x: -200.6503216826953, y: 1175.5310437037672 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 120, // Month 4 completion
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-7",
            type: "action",
            position: { x: 305.50160701012703, y: 1173.8984931191515 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 180, // Month 6 completion
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },

        // Level 6: Final Engagement Checks
        {
            id: "condition-8",
            type: "condition",
            position: { x: -1018.6445504692372, y: 1530.1718204032666 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "replied",
                        subsubtype: "positive",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-9",
            type: "condition",
            position: { x: -591.8963492633743, y: 1530.7585614153838 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
                color: "#6366f1",
                configuration: {
                    condition: {
                        type: "opened",
                        subtype: "replied",
                        subsubtype: "negative",
                    },
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "condition-10",
            type: "condition",
            position: { x: -138.66032421007895, y: 1537.3278016168167 },
            data: {
                label: "Condition",
                subtype: "hierarchical_condition",
                icon: "❓",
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

        // Level 7: Final Actions
        {
            id: "action-8",
            type: "action",
            position: { x: -1009.9676890898053, y: 1842.5825599143923 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 90, // Month 3
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-9",
            type: "action",
            position: { x: -584.0157212589454, y: 1844.408315320222 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 105, // Month 3-4
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
        {
            id: "action-10",
            type: "action",
            position: { x: -141.98602774617572, y: 1854.7699020833938 },
            data: {
                label: "Add to Campaign",
                subtype: "add_to_campaign",
                icon: "➕",
                color: "#ef4444",
                configuration: {
                    target_campaign_id: "",
                    delay_type: "relative",
                    delay_days: 135, // Month 4-5
                    delay_hours: 0,
                },
                isConfigured: true,
                isTemplate: true,
            },
        },
    ],
    edges: [
        // Level 1 to Level 2 (4 branches)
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
        {
            id: "trigger-1-to-condition-4",
            source: "trigger-1",
            target: "condition-4",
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
        {
            id: "condition-4-to-action-4",
            source: "condition-4",
            target: "action-4",
            type: "custom",
        },

        // Level 3 to Level 4 (Strategic branch splits into 3)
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
        {
            id: "action-1-to-condition-7",
            source: "action-1",
            target: "condition-7",
            type: "custom",
        },

        // Level 4 to Level 5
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
        {
            id: "condition-7-to-action-7",
            source: "condition-7",
            target: "action-7",
            type: "custom",
        },

        // Level 5 to Level 6 (only from strategic branch)
        {
            id: "action-5-to-condition-8",
            source: "action-5",
            target: "condition-8",
            type: "custom",
        },
        {
            id: "action-5-to-condition-9",
            source: "action-5",
            target: "condition-9",
            type: "custom",
        },
        {
            id: "action-5-to-condition-10",
            source: "action-5",
            target: "condition-10",
            type: "custom",
        },

        // Level 6 to Level 7
        {
            id: "condition-8-to-action-8",
            source: "condition-8",
            target: "action-8",
            type: "custom",
        },
        {
            id: "condition-9-to-action-9",
            source: "condition-9",
            target: "action-9",
            type: "custom",
        },
        {
            id: "condition-10-to-action-10",
            source: "condition-10",
            target: "action-10",
            type: "custom",
        },
    ],
};

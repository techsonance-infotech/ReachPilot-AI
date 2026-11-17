export type LinkedInActionType =
    | "send_invite"
    | "message"
    | "inmail"
    | "view_profile"
    | "endorse_skills"
    | "follow"
    | "like_post"
    | "withdraw_invite"
    | "end_of_sequence"
    | "ai_reply";

export type LinkedInConditionType = "if_connected" | "if_responded";

export type InternalLinkedInActionType =
    | LinkedInActionType
    | "like-post"
    | "end-of-sequence";
export type InternalLinkedInConditionType =
    | LinkedInConditionType
    | "check-connection";

export type ApiStepType =
    | "send_invite"
    | "message-1"
    | "message-2"
    | "message-3"
    | "message-4"
    | "inmail"
    | "view_profile"
    | "endorse_skills"
    | "follow"
    | "interact"
    | "withdraw_invite"
    | "done"
    | "ai_reply"
    | "check-connection";

export type TimeUnit = "hours" | "days";

export interface DelayConfig {
    value: number;
    unit: TimeUnit;
}

export interface MessageSelection {
    messageType: "message_1" | "message_2" | "message_3" | "message_4";
    messageIndex: number; // 0-3 corresponding to the 4 generated messages
}

export interface WorkflowAction {
    id: string;
    type: LinkedInActionType;
    label: string;
    description?: string;
    config?: {
        delay?: DelayConfig;
        messageSelection?: MessageSelection;
        customOptions?: Record<string, string | number | boolean>;
    };
    position: {
        x: number;
        y: number;
    };
}

export interface WorkflowCondition {
    id: string;
    type: LinkedInConditionType;
    label: string;
    position: {
        x: number;
        y: number;
    };
    branches: {
        true: WorkflowNode[];
        false: WorkflowNode[];
    };
}

export type WorkflowNode = WorkflowAction | WorkflowCondition;

export interface WorkflowConnection {
    id: string;
    sourceId: string;
    targetId: string;
    sourceHandle?: string; // For conditions: 'true' or 'false'
    targetHandle?: string;
    delay?: DelayConfig; // Delay shown on the connection line
}

export interface CustomLinkedInWorkflow {
    id: string;
    name: string;
    description?: string;
    nodes: WorkflowNode[];
    connections: WorkflowConnection[];
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
}

export interface WorkflowTemplate {
    id: string;
    name: string;
    description: string;
    workflow: CustomLinkedInWorkflow;
    category: "sales_navigator" | "basic_linkedin" | "mixed";
}

// Default workflow configuration matching current static workflow
export const DEFAULT_LINKEDIN_WORKFLOW: CustomLinkedInWorkflow = {
    id: "default",
    name: "Default LinkedIn Sequence",
    description: "Standard LinkedIn outreach sequence",
    isDefault: true,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    nodes: [
        {
            id: "start",
            type: "view_profile",
            label: "Visit profile & Follow",
            position: { x: 600, y: 50 },
        },
        {
            id: "like_post_1",
            type: "like_post",
            label: "Like & Comment on Post",
            position: { x: 600, y: 200 },
        },
        {
            id: "send_message",
            type: "message",
            label: "Send LinkedIn Message",
            position: { x: 600, y: 350 },
            config: {
                messageSelection: {
                    messageType: "message_1",
                    messageIndex: 0,
                },
            },
        },
    ],
    connections: [
        {
            id: "conn_1",
            sourceId: "start",
            targetId: "like_post_1",
            delay: { value: 1, unit: "days" },
        },
        {
            id: "conn_2",
            sourceId: "like_post_1",
            targetId: "send_message",
            delay: { value: 1, unit: "days" },
        },
    ],
};

// Action definitions matching Dripify's options
export const LINKEDIN_ACTION_DEFINITIONS: Record<
    LinkedInActionType,
    {
        label: string;
        icon: string;
        description: string;
        requiresMessage?: boolean;
        requiresDelay?: boolean;
        category: "engagement" | "messaging" | "timing" | "automation";
    }
> = {
    send_invite: {
        label: "Send connection request",
        icon: "👥",
        description: "Send a connection request",
        category: "messaging",
    },
    message: {
        label: "Message",
        icon: "💬",
        description: "Send a LinkedIn message",
        requiresMessage: true,
        category: "messaging",
    },
    inmail: {
        label: "InMail Message",
        icon: "📧",
        description: "Send an InMail message",
        requiresMessage: true,
        category: "messaging",
    },
    view_profile: {
        label: "View profile",
        icon: "👁️",
        description: "Visit and view the profile",
        category: "engagement",
    },
    endorse_skills: {
        label: "Endorse skills",
        icon: "✅",
        description: "Endorse user skills",
        category: "engagement",
    },
    follow: {
        label: "Follow",
        icon: "➕",
        description: "Follow the user",
        category: "engagement",
    },
    like_post: {
        label: "Like & comment",
        icon: "👍",
        description: "Like and comment on a recent post",
        category: "engagement",
    },
    withdraw_invite: {
        label: "Withdraw invite",
        icon: "↩️",
        description: "Withdraw connection request",
        category: "messaging",
    },
    end_of_sequence: {
        label: "End of sequence",
        icon: "➖",
        description: "End the workflow sequence",
        category: "automation",
    },
    ai_reply: {
        label: "Send AI reply",
        icon: "🤖",
        category: "automation",
        description: "Handle responses with AI",
    },
};

// Condition definitions matching Dripify's options
export const LINKEDIN_CONDITION_DEFINITIONS: Record<
    LinkedInConditionType,
    {
        label: string;
        icon: string;
        description: string;
    }
> = {
    if_connected: {
        label: "If connected",
        icon: "🔗",
        description: "Check if user is connected",
    },

    if_responded: {
        label: "If responded",
        icon: "💬",
        description: "Check if user responded to message",
    },
};

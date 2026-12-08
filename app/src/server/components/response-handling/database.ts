import {
    CampaignResponseHandling,
    ResponseType,
    ResponseMode,
} from "@reachpilot-ai/db";

// Define insert and update types locally until the table is in Supabase types
export interface CampaignResponseHandlingCreate {
    campaign_id: string;
    workspace_id: string;
    response_type: ResponseType;
    response_mode: ResponseMode;
    question_pattern?: string | null;
    custom_message?: string | null;
    cta_url?: string | null;
    research_website?: string | null;
    stop_campaign?: boolean;
    unsubscribe?: boolean;
    cc_owner?: boolean;
    update_crm?: boolean;
    priority?: number;
}

export interface CampaignResponseHandlingUpdate {
    response_type?: ResponseType;
    response_mode?: ResponseMode;
    question_pattern?: string | null;
    custom_message?: string | null;
    cta_url?: string | null;
    research_website?: string | null;
    stop_campaign?: boolean;
    unsubscribe?: boolean;
    cc_owner?: boolean;
    update_crm?: boolean;
    priority?: number;
}

// Mock default rules for now
const DEFAULT_RULES: CampaignResponseHandling[] = [
    {
        id: "1",
        campaign_id: "",
        workspace_id: "",
        response_type: "bounce" as ResponseType,
        response_mode: "dont_respond" as ResponseMode,
        question_pattern: null,
        custom_message: null,
        cta_url: null,
        research_website: null,
        stop_campaign: true,
        unsubscribe: true,
        cc_owner: false,
        priority: 1,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: "2",
        campaign_id: "",
        workspace_id: "",
        response_type: "out_of_office" as ResponseType,
        response_mode: "dont_respond" as ResponseMode,
        question_pattern: null,
        custom_message: null,
        cta_url: null,
        research_website: null,
        stop_campaign: false,
        unsubscribe: false,
        cc_owner: false,
        priority: 2,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: "3",
        campaign_id: "",
        workspace_id: "",
        response_type: "negative_nasty_unsubscribe" as ResponseType,
        response_mode: "manual_response" as ResponseMode,
        question_pattern: null,
        custom_message:
            "I sincerely apologize for any inconvenience. You have been immediately removed from our mailing list and will not receive any further emails from us.",
        cta_url: null,
        research_website: null,
        stop_campaign: true,
        unsubscribe: true,
        cc_owner: true,
        priority: 3,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
    {
        id: "4",
        campaign_id: "",
        workspace_id: "",
        response_type: "positive_interested" as ResponseType,
        response_mode: "manual_response" as ResponseMode,
        question_pattern: null,
        custom_message:
            "Thank you for your interest! I'd love to schedule a brief call to discuss how we can help. Please let me know what time works best for you this week.",
        cta_url: null,
        research_website: null,
        stop_campaign: false,
        unsubscribe: false,
        cc_owner: true,
        priority: 6,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    },
];

export async function getCampaignResponseHandlingRules(): Promise<
    CampaignResponseHandling[]
> {
    // Return mock data for now
    return DEFAULT_RULES.map((rule) => ({
        ...rule,
        campaign_id: "mock-campaign",
        workspace_id: "mock-workspace",
    }));
}

export async function createResponseHandlingRule(
    rule: CampaignResponseHandlingCreate,
): Promise<CampaignResponseHandling> {
    // Mock implementation - return a new rule with generated ID
    return {
        id: `rule_${Date.now()}_${Math.random()}`,
        campaign_id: rule.campaign_id,
        workspace_id: rule.workspace_id,
        response_type: rule.response_type,
        response_mode: rule.response_mode,
        question_pattern: rule.question_pattern || null,
        custom_message: rule.custom_message || null,
        cta_url: rule.cta_url || null,
        research_website: rule.research_website || null,
        stop_campaign: rule.stop_campaign || false,
        unsubscribe: rule.unsubscribe || false,
        cc_owner: rule.cc_owner || false,
        priority: rule.priority || 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    };
}

export async function updateResponseHandlingRule(
    updates: CampaignResponseHandlingUpdate,
): Promise<CampaignResponseHandling> {
    // Mock implementation - return updated rule
    const existingRule = DEFAULT_RULES[0]; // Just return first rule for mock

    return {
        ...existingRule,
        ...updates,
        updated_at: new Date().toISOString(),
    };
}

export async function deleteResponseHandlingRule(): Promise<boolean> {
    // Mock implementation - always return success
    return true;
}

export async function bulkCreateResponseHandlingRules(
    rules: CampaignResponseHandlingCreate[],
): Promise<CampaignResponseHandling[]> {
    // Mock implementation - return rules with generated IDs
    return rules.map((rule) => ({
        id: Math.random().toString(36).substr(2, 9),
        campaign_id: rule.campaign_id,
        workspace_id: rule.workspace_id,
        response_type: rule.response_type,
        response_mode: rule.response_mode,
        question_pattern: rule.question_pattern || null,
        custom_message: rule.custom_message || null,
        cta_url: rule.cta_url || null,
        research_website: rule.research_website || null,
        stop_campaign: rule.stop_campaign || false,
        unsubscribe: rule.unsubscribe || false,
        cc_owner: rule.cc_owner || false,
        priority: rule.priority || 0,
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
    }));
}

export async function deleteAllCampaignResponseHandlingRules(): Promise<boolean> {
    // Mock implementation - always return success
    return true;
}

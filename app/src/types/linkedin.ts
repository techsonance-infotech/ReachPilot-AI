export enum UserStatus {
    ACTIVE = "active",
    INACTIVE = "inactive",
}
export enum UserPlanType {
    FREE = "free",
    PLAN1 = "plan1",
    PLAN2 = "plan2",
}
export enum accountType {
    SALES_NAVIGATOR = "sales_navigator",
    BASIC_QUERY = "basic_query",
    CUSTOM = "custom",
    FOLLOWERS = "followers",
}
export const LinkedInCampaignStatus = {
    NEW: "new",
    IN_PROGRESS: "in-progress",
    COMPLETED: "completed",
    FAILED: "failed",
    PAUSED: "paused",
    STOPPED: "stopped",
    BLOCKED: "blocked",
    DRAFT: "draft",
};
export enum LinkedInCampaignStatusType {
    NEW = "new",
    IN_PROGRESS = "in-progress",
    COMPLETED = "completed",
    FAILED = "failed",
    PAUSED = "paused",
    STOPPED = "stopped",
    BLOCKED = "blocked",
    START = "start",
    DRAFT = "draft",
    WAITING = "waiting",
}

export type LinkedInUser = {
    email: string;
    id: string;
    workspace_id: string;
    linkedin_seller_personas:
        | { seller_persona_id: string; linkedin_account_id: string }[]
        | null;
    linkedin_url: string;
    reference_id: string;
    _id: string;
    liEmail: string;
    clientId: string;
    createdAt: Date;
    linkedInConnections: string[];
    loginAttempts: number;
    status: string;
    updatedAt: Date;
    userId: string;
    company: string;
    headline: string;
    location: string;
    profileImageUrl: string;
    profileLink: string;
    summary: string;
    name: string;
    accountType: accountType;
};
export type User = {
    _id: string;
    clientId: string;
    status: string;
    role: string;
    isTrial: boolean;
    isSubscribed: boolean;
    planType: string;
    callbackUrl: string;
    createdAt: string;
    updatedAt: string;
    linkedIns: LinkedInUser[];
};

export type LinkedinUserAccount = {
    user: User;
};

export type DeleteLinkedinUserBody = {
    liEmail: string;
    workspaceId: string;
};

export type DeleteLinkedinUserResponse = {
    message: string;
    data: {
        liEmail: string;
        clientId: string;
        current_workspace_id: string;
        isDeleted: true;
    };
};

export type GenerateLinkedInCampaignBody = {
    campaignName: string;
    liEmail: string;
    type: string;
    prospects: string[];
    isDraftCampaign?: boolean;
    reachPilotCampaignId: string;
    current_workspace_id: string;
    leadSearchJobId?: string;
    total_recipients: number;
};
export type GenerateLinkedInCampaignResponse = {
    message: string;
    campaign: {
        campaignName: string;
        userId: string;
        clientId: string;
        liEmail: string;
        type: accountType;
        status: LinkedInCampaignStatusType;
        isDeleted: boolean;
        error: string;
        total_recipients: number;
        unAvailableRecipients: number;
        recipients_awaiting_connection_request: number;
        connection_requests_sent: number;
        follow_action_counts: number;
        interact_action_counts: number;
        connections_accepted: number;
        not_accepted: number;
        openProfile: {
            totalOpenProfiles: number;
            responded: number;
            positiveResponses: number;
            negativeResponses: number;
        };
        inMailProspect: {
            totalInMailProspect: number;
            responded: number;
            positiveResponses: number;
            negativeResponses: number;
        };
        positive_responses: number;
        negative_responses: number;
        totalErrors: number;
        follow_ups_sent: {
            "1st_message": number;
            "2nd_message": number;
            "3rd_message": number;
            "4th_message": number;
        };
        rates: {
            acceptanceRate: number;
            positiveResponseRate: number;
            negativeResponseRate: number;
            noResponseRate: number;
            errorRate: number;
        };
        messageCounts: number;
        repliedCounts: number;
        dailyConnectRequests: object;
        dailyMessageRequests: object;
        dailyConnectionAccepts: object;
        dailyPositiveResponses: object;
        weeklyConnectRequests: object;
        weeklyMessageRequests: object;
        weeklyConnectionAccepts: object;
        weeklyPositiveResponses: object;
        dailyInMailMessageRequests: object;
        weeklyInMailMessageRequests: object;
        settings: {
            timezone: string;
            message1Delay: number;
            message2Delay: number;
            message3Delay: number;
            dailyActionLimit: number;
            dailyConnectLimit: number;
            dailyMessageLimit: number;
            weeklyConnectLimit: number;
            weeklyMessageLimit: number;
            dailyInMailMessageLimit: number;
            weeklyInMailMessageLimit: number;
        };
        _id: string;
        createdAt: Date;
        updatedAt: Date;
    };
};

export type StartLinkedInCampaignBody = {
    campaignId: string;
    liEmail: string;
};

export type LinkedInLeadSearchBody = {
    liEmail: string;
    searchUrl: string;
    leadTarget: string;
    campaignId: string;
};

export type LinkedInPostEngagementSearchBody = {
    liEmail: string;
    postUrl: string;
    leadTarget: string;
    campaignId: string;
};

export enum JobStatus {
    NEW = "new",
    IN_PROGRESS = "in_progress",
    COMPLETED = "completed",
    FAILED = "failed",
    NO_MORE_LEADS_AVAILABLE = "no_more_leads_available",
    PAUSED = "paused",
}

export enum Weekday {
    Mon = "Mon",
    Tue = "Tue",
    Wed = "Wed",
    Thu = "Thu",
    Fri = "Fri",
    Sat = "Sat",
    Sun = "Sun",
}

export type LinkedInCampaign = {
    campaignName: string;
    userId: string;
    clientId: string;
    liEmail: string;
    type: accountType;
    status: LinkedInCampaignStatusType;
    isDeleted: boolean;
    error: string;
    total_recipients: number;
    unAvailableRecipients: number;
    recipients_awaiting_connection_request: number;
    connection_requests_sent: number;
    follow_action_counts: number;
    withdrawal_action_counts: number;
    skipped_action_count?: number;
    endorse_action_counts: number;
    interact_action_counts: number;
    connections_accepted: number;
    not_accepted: number;
    openProfile: {
        totalOpenProfiles: number;
        responded: number;
        positiveResponses: number;
        negativeResponses: number;
    };
    inMailProspect: {
        totalInMailProspect: number;
        responded: number;
        positiveResponses: number;
        negativeResponses: number;
    };
    positive_responses: number;
    negative_responses: number;
    totalErrors: number;
    follow_ups_sent: {
        "1st_message": number;
        "2nd_message": number;
        "3rd_message": number;
        "4th_message": number;
    };
    rates: {
        acceptanceRate: number;
        positiveResponseRate: number;
        negativeResponseRate: number;
        noResponseRate: number;
        errorRate: number;
    };
    sending_schedule: Weekday[];
    current_workspace_id: string;
    reachPilotCampaignId: string;
    senderName: string;
    senderProfileImage: string;
    connectionCounts: number;
    messageCounts: number;
    repliedCounts: number;
    startDate?: Date;
    endDate?: Date;
    createdAt: Date;
    updatedAt: Date;
    deletedAt: Date;
    settings: {
        lastDailyActionDoneAt: Date;
        dailyActionLimit: number;
        dailyConnectLimit: number;
        dailyMessageLimit: number;
        weeklyConnectLimit: number;
        weeklyMessageLimit: number;
        dailyInMailMessageLimit: number;
        weeklyInMailMessageLimit: number;
        message1Delay: number;
        message2Delay: number;
        message3Delay: number;
        WHStartTime: number;
        WHDuration: number;
    };
    leadSearchStatus?: string;
    searchUrl?: string;
    leadTarget?: number;
    totalScheduledJobs?: number;
    completedProspect?: number;
    leadReceived?: number;
    _id: string;
};

export type DailyStat = {
    date: string; // YYYY-MM-DD
    connectionsSent: number;
    connectionsAccepted: number;
    messagesSent: number;
    repliesReceived: number;
};

export type MonthlyStat = {
    month: string; // YYYY-MM
    connectionsSent: number;
    connectionsAccepted: number;
    messagesSent: number;
    repliesReceived: number;
};

export type linkedinStatsResponse = {
    message: string;
    granularStats: DailyStat[] | MonthlyStat[];
};

export type linkedInCampaignByIdResponse = {
    message: string;
    campaign: { campaign: LinkedInCampaign; prospects: Prospect[] };
};

export type LinkedInCampaignResponse = {
    message: string;
    campaigns: LinkedInCampaign[];
};

export type deleteLinkedInCampaignResponse = {
    message: string;
    deletedCampaign: LinkedInCampaign;
};
export type PausedLinkedInCampaignResponse = {
    message: string;
    pausedCampaign: LinkedInCampaign;
};
export type ResumeLinkedInCampaignResponse = {
    message: string;
    resumedCampaign: LinkedInCampaign;
};

export enum LinkedinNextActions {
    CONNECT = "connect",
    SCHEDULE_MESSAGE_1 = "schedule-message-1",
    MESSAGE_1 = "message-1",
    SCHEDULE_MESSAGE_2 = "schedule-message-2",
    MESSAGE_2 = "message-2",
    SCHEDULE_MESSAGE_3 = "schedule-message-3",
    MESSAGE_3 = "message-3",
    SCHEDULE_MESSAGE_4 = "schedule-message-4",
    MESSAGE_4 = "message-4",
    CHECK_REPLY = "check-reply",
    DONE = "done",
    INMAIL_MESSAGE_1 = "inMail-message-1",
    INMAIL_MESSAGE_2 = "inMail-message-2",
    INMAIL_MESSAGE_3 = "inMail-message-3",
    INMAIL_MESSAGE_4 = "inMail-message-4",
}
export enum ProspectStatus {
    NEW = "new",
    NOT_REPLIED = "not-replied",
    REPLIED = "replied",
    NOT_FOUND = "not-found",
    ERROR = "error",
    STOPPED = "stopped",
}
export enum LiConnectionStatus {
    CONNECTED = "connected",
    PENDING = "pending",
    NOT_CONNECTED = "not-connected",
    FAILED = "failed",
    DISCONNECTED = "disconnected",
    OPEN_PROFILE = "open-profile",
    IN_MAIL = "inMail",
}
export enum LiMessageStatus {
    SENT = "sent",
    CONNECT_WITHOUT_MESSAGE = "Connect-w/o Message",
    ALREADY_CONNECTED = "Already-connected",
    FAILED = "failed",
    NOT_SENT = "not-sent",
    REPLIED = "replied",
}

export type LinkedinMessages = {
    prospects: Prospect[];
    campaign: LinkedInCampaign;
    totalCount: number;
};
export type AllLinkedinMessages = {
    prospects: Prospect[];
    campaigns: LinkedInCampaign[];
    totalCount: number;
};
export enum ProspectSentimentStatus {
    POSITIVE = "positive",
    NEGATIVE = "negative",
    NEUTRAL = "neutral",
    UNKNOWN = "unknown",
    UNANSWERED = "unanswered",
}

export type Prospect = {
    _id: string;
    linkedInUrl: string;
    campaignId: string;
    clientId: string;

    company?: string;
    location?: string;
    prospectName: string;
    prospectFirstName: string;
    prospectLastName: string;
    prospectProfileImage: string;
    prospectStatus: ProspectStatus;
    connectStatus: LiConnectionStatus;
    message0Status: LiMessageStatus;
    message1Status: LiMessageStatus;
    message2Status: LiMessageStatus;
    message3Status: LiMessageStatus;
    message4Status: LiMessageStatus;
    nextActionAt: string;
    nextAction: string;
    isOpenProfile: boolean;
    score: number;
    tags: string[];
    notes: string;
    customFields: Record<string, string>;
    replyMessage?: Array<{
        time: string | null;
        from: string;
        message: string;
        sentiment: string;
    }>;
    replySentimentStatus?: ProspectSentimentStatus;
    messagesSentFromReachPilot: MessageSent[];
    createdAt: string;
    updatedAt: string;
    __v: number;
    lastConnectStatusCheckAt: string;
    prospectTitle?: string;
    prospectHeadline?: string;
    title?: string;
};

export type MessageSent = {
    time: string;
    message: string;
    action: string;
    _id: string;
};

export type GetProspectsByStatusResponse = {
    prospects: Prospect[];
    totalCount: number;
    currentPage: number;
    limit: number;
};

export type LinkedInWorkflow = {
    _id: string;
    id: string;
    name: string;
    description?: string;
    type: string;
    status: string;
    isDefault?: boolean;
    createdAt: string;
    updatedAt: string;
};

export type LinkedInWorkflowsResponse = {
    message: string;
    data: LinkedInWorkflow[];
    pagination: {
        limit: number;
        page: number;
        pages: number;
        total: number;
    };
};

export type WorkflowDelay = {
    timeUnit: "DAYS" | "HOURS" | "MINUTES";
    value: number;
    millis: number;
};

export type WorkflowStep = {
    label: string;
    no: WorkflowStep | null;
    noDelay: WorkflowDelay;
    triggerType: string | null;
    type: string;
    yesDelay: WorkflowDelay;
    yes: WorkflowStep | null;
};

export type WorkflowRootStep = {
    label: string;
    no: WorkflowStep | null;
    noDelay: WorkflowDelay;
    triggerType: string | null;
    type: string;
    yesDelay: WorkflowDelay;
    yes: WorkflowStep | null;
};

export type WorkflowData = {
    _id: string;
    name: string;
    description: string;
    version: string;
    templateName: string;
    templateType: string;
    rootStep: WorkflowRootStep;
    isActive: boolean;
    workspaceId: string;
    isDefault: boolean;
    createdAt: string;
    updatedAt: string;
    __v: number;
};

export type WorkflowByIdResponse = {
    success: boolean;
    data: WorkflowData;
};

// Type for LinkedIn campaign prompt analytics response
export interface LinkedInPromptAnalyticsResponse {
    message: string;
    workspaceId: string;
    campaign: {
        id: string;
        name: string;
        reachPilotCampaignId: string;
    };
    summary: {
        totalPrompts: number;
        totalMessagesSent: number;
        totalReplies: number;
        totalPositiveReplies: number;
        totalNegativeReplies: number;
        overallReplyRate: string;
        overallPositiveReplyRate: string;
    };
    promptAnalytics: [
        {
            promptId: string;
            promptName: string;
            TotalMessageSent: string;
            totalreplied: string;
            positiveReplies: string;
            negativeReplies: string;
            neutralReplies: string;
            prospectsCount: string;
        },
    ];
}

import { Weekday } from "@reachpilot-ai/db";

export type AddContactsToLinkedInCampaignBody = {
    prospects: Array<{
        linkedInUrl: string;
        prospectName?: string;
        prospectFirstName?: string;
        prospectLastName?: string;
        company?: string;
        location?: string;
        title?: string;
    }>;
};

export type CampaignStatsCount = {
    sendConnectionCount: number;
    messageSentCount: number;
    connectionAcceptedCount: number;
    positiveResponseCount: number;
    negativeResponseCount: number;
};
export enum CampaignStatus {
    NEW = "new",
    IN_PROGRESS = "in-progress",
    COMPLETED = "completed",
    FAILED = "failed",
    PAUSED = "paused",
    STOPPED = "stopped",
    BLOCKED = "blocked",
    DRAFT = "draft",
}

export type LinkedInCampaign = {
    _id: string;
    campaignName: string;
    userId: string;
    clientId: string;
    liEmail: string;
    type: "sales_navigator" | "basic_query" | "custom" | "followers" | "basic";
    status: CampaignStatus;
    isDeleted: boolean;
    mock?: Record<string, unknown>;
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
    sending_schedule: Weekday[];
    current_workspace_id: string;
    reachPilotCampaignId: string;
    senderName: string;
    senderProfileImage: string;
    connectionCounts: number;
    messageCounts: number;
    repliedCounts: number;
    startDate?: string;
    endDate?: string;
    createdAt: string;
    updatedAt: string;
    deletedAt: string;
    campaignProgress?: {
        day: number;
        currentDate: string;

        visits?: number;
        connectRequests?: number;
        message1Sent?: number;
        message2Sent?: number;
        message3Sent?: number;

        connected?: number;
        replied?: number;
        failed?: number;
    }[];
    campaignSummary?: {
        campaignId: string;
        clientId: string;

        total_recipients?: number;
        totalVisits?: number;
        totalConnectRequests?: number;
        totalMessage1Sent?: number;
        totalMessage2Sent?: number;
        totalMessage3Sent?: number;

        totalConnected?: number;
        totalReplied?: number;
        totalFailed?: number;

        visitSuccessRate?: number;
        connectSuccessRate?: number;
        replySuccessRate?: number;
        averageReplyTime?: number;
        averageConnectTime?: number;

        startDate: string;
        endDate: string;

        status: CampaignStatus;
    };
    dailyStats?: Map<string, CampaignStatsCount>;
    weeklyStats?: Map<string, CampaignStatsCount>;
    monthlyStats?: Map<string, CampaignStatsCount>;
    settings: {
        lastDailyActionDoneAt: string;
        message1Delay: number;
        message2Delay: number;
        message3Delay: number;
        WHStartTime: number;
        WHDuration: number;
    };
    leadSearchUrl?: string;
    snLeadSearchUrl?: string;
    leadSearchStatus?: string;
    searchUrl?: string;
    leadTarget?: number;
    leadReceived?: number;

    // AI Response configuration
    enableAiResponses?: boolean;
    maxAiResponses?: number;
};

export enum ProspectStatus {
    NEW = "new",
    NOT_REPLIED = "not-replied",
    REPLIED = "replied",
    NOT_FOUND = "not-found",
    ERROR = "error",
    STOPPED = "stopped",
}
export enum ProspectSentimentStatus {
    POSITIVE = "positive",
    NEGATIVE = "negative",
    NEUTRAL = "neutral",
    UNKNOWN = "unknown",
    UNANSWERED = "unanswered",
}

export enum ProspectStage {
    NEW = "new",
    FOLLOW = "follow",
    INTERACT = "interact",
    CONNECT = "connect",
    CHECK_CONNECTION = "check-connection",
    SCHEDULE_MESSAGE_1 = "schedule-message-1",
    MESSAGE_1 = "message-1",
    SCHEDULE_MESSAGE_2 = "schedule-message-2",
    MESSAGE_2 = "message-2",
    SCHEDULE_MESSAGE_3 = "schedule-message-3",
    MESSAGE_3 = "message-3",
    CHECK_REPLY = "check-reply",
    AI_RESPONSE = "ai-response",
    AI_REPLY_CHECK = "ai-reply-check",
    DONE = "done",
    SCHEDULE_IN_MAIL_MESSAGE_1 = "schedule-inMail-message-1",
    IN_MAIL_MESSAGE_1 = "inMail-message-1",
    SCHEDULE_IN_MAIL_MESSAGE_2 = "schedule-inMail-message-2",
    IN_MAIL_MESSAGE_2 = "inMail-message-2",
    SCHEDULE_IN_MAIL_MESSAGE_3 = "schedule-inMail-message-3",
    IN_MAIL_MESSAGE_3 = "inMail-message-3",
    ENDORSE = "endorse",
}

export enum LiConnectionStatus {
    CONNECTED = "connected",
    FOLLOWED = "followed",
    INTERACTED = "interacted",
    PENDING = "pending",
    NOT_CONNECTED = "not-connected",
    FAILED = "failed",
    DISCONNECTED = "disconnected",
    OPEN_PROFILE = "open-profile",
    IN_MAIL = "in-mail",
}

export enum LiMessageStatus {
    SENT = "sent",
    CONNECT_WITHOUT_MESSAGE = "connect-w/o message",
    ALREADY_CONNECTED = "already-connected",
    FAILED = "failed",
    NOT_SENT = "not-sent",
    REPLIED = "replied",
}
export type Prospect = {
    linkedInUrl: string;
    campaignId: string;
    clientId: string;
    name?: string;
    email?: string;
    company?: string;
    location?: string;
    prospectName: string;
    prospectProfileImage: string;
    //scheduledConnectDay?: number;
    prospectStatus: ProspectStatus;

    //  currentAction?: ProspectStage;
    connectStatus: LiConnectionStatus;
    connectRequestSentAt?: string;
    connectedAt?: string;
    lastConnectStatusCheckAt?: string;

    message0Status: LiMessageStatus;
    message1Status: LiMessageStatus;
    message2Status: LiMessageStatus;
    message3Status: LiMessageStatus;
    lastMessageSentAt?: string;
    nextActionAt?: string;
    nextAction?: string;
    isOpenProfile?: boolean;
    isSalesNavigatorLead?: boolean;
    lastReplyCheckAt?: string;
    replyReceivedAt?: string;
    replyMessage?: Array<{
        time: string | null;
        from: string;
        message: string;
        sentiment: string;
    }>;
    messagesSentFromReachPilot?: Array<{
        time?: string | null;
        message?: string | null;
        action?: string | null;
    }>;
    score: number;

    tags?: string[];
    notes?: string;
    customFields?: Record<string, unknown>;
    replySentimentStatus?: ProspectSentimentStatus;

    // AI Response tracking fields
    aiResponseCount?: number;
    isAiResponseEnabled?: boolean;
    lastAiResponseAt?: string;

    error?: {
        error_message: string;
        timestamp: string;
        context: {
            prospect_id: string;
            linkedin_url: string;
            action: string;
        };
    };
    createdAt?: string;
    updatedAt?: string;
};

export type GetLinkedInCampaignResponse = {
    message: string;
    campaign: { campaign: LinkedInCampaign; prospects: Prospect[] };
};

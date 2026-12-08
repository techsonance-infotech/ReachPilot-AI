import { CampaignOffer, ContactRow, SellerPersonaRow } from "@reachpilot-ai/db";

export type Channel = "linkedin" | "email";

export interface SenderInfo {
    name: string;
    title?: string;
    signature?: string;
}

export interface BuyerPersona {
    persona_name: string;
    job_titles: string[];
    challenges: string[];
    solutions: string[];
    tantalizing_offers: string[];
}

export interface FreeformContext {
    context_description: string;
    sample_subject: string;
    sample_body: string;
    target_audience: string;
}

export interface CompanyContext {
    name: string;
    website: string;
    industry: string;
    valueProps: string[];
    tone: "formal" | "casual" | "professional";
    campaign_offer?: CampaignOffer[];
    buyer_persona?: BuyerPersona;
    seller_persona?: SellerPersonaRow | null;
    campaign_type?: string;
    is_freeform?: boolean;
    freeform_context?: FreeformContext;
}

export interface Message {
    sender: "company" | "prospect";
    content: string;
    timestamp: Date;
    channel: Channel;
    sentiment?: "positive" | "neutral" | "negative";
}

export interface MessageContext {
    channel: Channel;
    lead: ContactRow;
    previousMessages: Message[];
    customData?: Record<string, any>;
    currentAnalysis?: {
        sentiment: "positive" | "neutral" | "negative";
        intent: string;
    };
}

export interface PerplexityContext {
    companyWebsite?: string;
    companyFeatures?: string[];
    freeformContext?: {
        description: string;
        sampleSubject: string;
        sampleBody: string;
        targetAudience: string;
    };
}

export interface PerplexityResponse {
    message: {
        text: string;
        html: string;
    };
    nextAction: "send_message" | "done";
    metadata?: {
        sentiment?: "positive" | "neutral" | "negative";
        citations?: string[];
        isCompetitiveQuestion?: boolean;
        isInterestedProspect?: boolean;
    };
}

export interface AIGenerationConfig {
    usePerplexity: boolean;
    perplexityContext?: PerplexityContext;
    maxTokens?: number;
    temperature?: number;
}

export interface ResponseOptions {
    maxLength?: number;
    style?: "formal" | "casual" | "professional";
    aiConfig?: AIGenerationConfig;
    researchWebsite?: string;
    calendlyUrl?: string;
}

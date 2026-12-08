import { z } from "zod";

export const genericStatus = z.enum(["Ready", "Success", "Error", "Loading"]);
export type GenericStatus = z.infer<typeof genericStatus>;

export const emailActivityEventType = z.enum([
    "Open",
    "LinkClick",
    "Unsubscribe",
    "Reply",
    "Schedule",
    "Bounced",
    "Send",
    "Error",
    "VideoClick",
    "VideoWatch",
]);
export type ActivityEventType = z.infer<typeof emailActivityEventType>;

export const campaignStatus = z.enum([
    "Draft",
    "Planning",
    "Running",
    "Paused",
    "Completed",
    "Waiting for mailboxes",
]);
export type CampaignStatus = z.infer<typeof campaignStatus>;

export const companySizes = z.enum([
    "1-10",
    "11-50",
    "51-100",
    "101-500",
    "501-1000",
    "1001-5000",
    "5000+",
]);
export type CompanySizes = z.infer<typeof companySizes>;

export const contactEmailStatus = z.enum([
    "verified",
    "guessed",
    "unavailable",
    "bounced",
    "pending_manual_fulfillment",
    "extrapolated",
]);
export type ContactEmailStatus = z.infer<typeof contactEmailStatus>;

export const contactListImportStatus = z.enum(["PENDING", "FAILED", "SUCCESS"]);
export type ContactListImportStatus = z.infer<typeof contactListImportStatus>;

export const emailPsychology = z.enum([
    "Curiosity",
    "Urgency",
    "Scarcity",
    "Social proof",
    "Reciprocity",
    "Authority",
    "Liking",
    "Consistency",
]);
export type EmailPsychology = z.infer<typeof emailPsychology>;

export const emailStatus = z.enum([
    "Scheduled",
    "Sent",
    "Failed",
    "Bounced",
    "Received",
    "Cancelled",
    "Preview",
]);
export type EmailStatus = z.infer<typeof emailStatus>;

export const listType = z.enum(["CONTACT", "DOMAIN", "LINKEDIN", "VISITOR"]);
export type ListType = z.infer<typeof listType>;

export const mailboxProvider = z.enum([
    "gmail",
    "gmail_api",
    "outlook",
    "outlook_api",
    "custom",
]);
export type MailboxProvider = z.infer<typeof mailboxProvider>;

export const campaignRecipientTimezoneSetting = z.enum([
    "Automatic",
    "Fallback",
]);
export type CampaignRecipientTimezoneSetting = z.infer<
    typeof campaignRecipientTimezoneSetting
>;

export const mailboxStatus = z.enum(["Connected", "Disconnected"]);
export type MailboxStatus = z.infer<typeof mailboxStatus>;

export const workspaceRole = z.enum(["Owner", "Manager", "Viewer"]);
export type WorkspaceRole = z.infer<typeof workspaceRole>;
export const contactDoNotSendReason = z.enum([
    "Bounce",
    "Global unsubscribe",
    "Invalid email",
    "Has ESG",
]);
export type ContactDoNotSendReason = z.infer<typeof contactDoNotSendReason>;

export const listViewType = z.enum([
    "CONTACT",
    "LINKEDIN",
    "DOMAIN",
    "CAMPAIGN",
    "SALESFORCE",
    "HUBSPOT",
]);
export type ListViewType = z.infer<typeof listViewType>;

export const emailSentiment = z.enum([
    "Failed",
    "Scheduled",
    "Sent",
    "Replied",
    "Bounced",
    "Out of office",
    "Unsubscribed",
    "Scheduled",
    "Positive",
    "Neutral",
    "Negative",
    "Clicked",
    "Opened",
    "Video clicked",
    "Video watched",
    "Question",
]);
export type EmailSentiment = z.infer<typeof emailSentiment>;

export const contactNextAction = z.enum([
    "enrich_contact",
    "send_email_1",
    "send_email_2",
    "send_email_3",
    "send_email_4",
    "completed",
    "not_fit",
    "error",
    "unable_to_enrich",
]);
export type ContactNextAction = z.infer<typeof contactNextAction>;

export const feedbackLevel = z.enum(["Workspace", "Campaign", "Buyer persona"]);
export type FeedbackLevel = z.infer<typeof feedbackLevel>;

export const campaignType = z.enum([
    "One click",
    "Existing leads",
    "Demo",
    "Event",
    "ABM",
    "Product",

    "LinkedIn",
    "LinkedIn Basic Search",
    "LinkedIn Sales Navigator",
    "LinkedIn CSV Upload",
    "LinkedIn Post Engagement",
    "LINKEDIN_INTENT_SEARCH",

    "Trigger-Based",
]);
export type CampaignType = z.infer<typeof campaignType>;

export const intentPostStatus = z.enum([
    "NEW",
    "REJECTED_RULE",
    "CLASSIFIED",
    "QUALIFIED",
    "REJECTED_LLM",
]);
export type IntentPostStatus = z.infer<typeof intentPostStatus>;

export const intentLeadStatus = z.enum([
    "FOUND",
    "QUALIFIED",
    "APPROVED",
    "ENRICHED",
    "ENGAGED",
]);
export type IntentLeadStatus = z.infer<typeof intentLeadStatus>;

export const intentEmailStatus = z.enum(["FOUND", "NOT_FOUND", "ERROR"]);
export type IntentEmailStatus = z.infer<typeof intentEmailStatus>;

export const linkedinActionType = z.enum([
    "SEARCH",
    "PROFILE_VIEW",
    "COMMENT",
    "LIKE",
    "CONNECT",
    "MESSAGE",
]);
export type LinkedinActionType = z.infer<typeof linkedinActionType>;

export const linkedinActionStatus = z.enum([
    "SUCCESS",
    "FAILED",
    "SKIPPED",
    "DRY_RUN",
    "BLOCKED_SAFETY",
]);
export type LinkedinActionStatus = z.infer<typeof linkedinActionStatus>;

export const videoJobStatus = z.enum([
    "SUCCESS",
    "PROCESSING",
    "ERROR",
    "CANCELED",
    "PARTIAL_SUCCESS",
]);
export type VideoJobStatus = z.infer<typeof videoJobStatus>;

export const subscriptionStatusType = z.enum([
    "active",
    "cancelled",
    "paused",
    "expired",
    "upgrade",
    "downgrade",
]);
export type SubscriptionStatusType = z.infer<typeof subscriptionStatusType>;

export const weekday = z.enum([
    "Mon",
    "Tue",
    "Wed",
    "Thu",
    "Fri",
    "Sat",
    "Sun",
]);
export type Weekday = z.infer<typeof weekday>;

export const emailPromptsType = z.enum(["default", "custom"]);
export type EmailPromptsType = z.infer<typeof emailPromptsType>;

export const ctaPreferenceType = z.enum([
    "add_cta_link",
    "exclude_first_email",
    "do_not_add_cta_link",
]);
export type CTAPreferenceType = z.infer<typeof ctaPreferenceType>;

export const thirdPartyService = z.enum(["Apollo", "Perplexity"]);
export type ThirdPartyService = z.infer<typeof thirdPartyService>;

export const thirdPartyServiceEndpoint = z.enum([
    "search_people",
    "search_organizations",
    "enrich_people",
    "lead_fit_search",
    "account_fit_search",
]);
export type ThirdPartyServiceEndpoint = z.infer<
    typeof thirdPartyServiceEndpoint
>;

export const customDomainStatus = z.enum([
    "pending",
    "verified",
    "active",
    "failed",
]);
export type CustomDomainStatus = z.infer<typeof customDomainStatus>;

export const unsubscribeType = z.enum(["NO_DICE", "LINK", "SIGNATURE"]);
export type UnsubscribeType = z.infer<typeof unsubscribeType>;

export const subscriptionCreditSource = z.enum(["Plan", "Addon"]);
export type SubscriptionCreditSource = z.infer<typeof subscriptionCreditSource>;

export const responseType = z.enum([
    "out_of_office",
    "bounce",
    "negative_not_interested",
    "negative_nasty_unsubscribe",
    "unsubscribe",
    "neutral_wrong_person",
    "neutral_come_back_later",
    "positive_interested",
    "positive_with_question",
    "positive_wants_cta",
    "neutral_with_question",
    "other",
    "question_not_matched",
]);
export type ResponseType = z.infer<typeof responseType>;

export const responseMode = z.enum([
    "dont_respond",
    "pattern_match",
    "manual_response",
    "ai_research",
]);
export type ResponseMode = z.infer<typeof responseMode>;

export const emailProxyStatus = z.enum([
    "Active",
    "Creating",
    "Pending",
    "Failed",
]);
export type EmailProxyStatus = z.infer<typeof emailProxyStatus>;

export const creditType = z.enum([
    "bundle_credits",
    "account_fit_analysis",
    "account_search_credits",
    "video_credits",
    "email_warmup_credits",
    "lead_enrichment_credits",
    "customer_fit_credits",
    "lead_search_credits",
    "one_time_setup_credits",
    "campaign_credits",
    "email_credits",
    "workspace_credits",
    "seat_credits",
    "linkedin_credits",
    "uploaded_contacts_per_month",
    "reachpilot_leads_per_month",
    "reachpilot_emails_per_month",
    "ab_tests",
    "ai_research_credits",
    "linkedin_campaigns",
    "linkedin_seats",
    "linkedin_connects_per_day",
    "linkedin_messages_per_day",
    "linkedin_interacts_per_day",
    "linkedin_follows_per_day",
    "linkedin_leadsearch_per_day",
    "linkedin_lead_credits",
    "visitor_reveal_credits",
]);
export type CreditType = z.infer<typeof creditType>;

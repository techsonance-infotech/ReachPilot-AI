// The TypeScript definitions below are automatically generated.
// Do not touch them, or risk, your modifications being lost.

export enum AalLevel {
  Aal1 = "aal1",
  Aal2 = "aal2",
  Aal3 = "aal3",
}

export enum Action {
  Insert = "INSERT",
  Update = "UPDATE",
  Delete = "DELETE",
  Truncate = "TRUNCATE",
  Error = "ERROR",
}

export enum CampaignRecipientTimezoneSetting {
  Automatic = "Automatic",
  Fallback = "Fallback",
}

export enum CampaignStatus {
  Draft = "Draft",
  Planning = "Planning",
  Running = "Running",
  Paused = "Paused",
  Completed = "Completed",
  WaitingForMailboxes = "Waiting for mailboxes",
}

export enum CampaignType {
  OneClick = "One click",
  ExistingLeads = "Existing leads",
  Demo = "Demo",
  Event = "Event",
  LinkedIn = "LinkedIn",
  Abm = "ABM",
  Product = "Product",
  LinkedInBasicSearch = "LinkedIn Basic Search",
  LinkedInSalesNavigator = "LinkedIn Sales Navigator",
  LinkedInCsvUpload = "LinkedIn CSV Upload",
  TriggerBased = "Trigger-Based",
  LinkedInPostEngagement = "LinkedIn Post Engagement",
  LinkedinIntentSearch = "LINKEDIN_INTENT_SEARCH",
}

export enum IntentPostStatus {
  New = "NEW",
  RejectedRule = "REJECTED_RULE",
  Classified = "CLASSIFIED",
  Qualified = "QUALIFIED",
  RejectedLlm = "REJECTED_LLM",
}

export enum IntentLeadStatus {
  Found = "FOUND",
  Qualified = "QUALIFIED",
  Approved = "APPROVED",
  Enriched = "ENRICHED",
  Engaged = "ENGAGED",
}

export enum IntentEmailStatus {
  Found = "FOUND",
  NotFound = "NOT_FOUND",
  Error = "ERROR",
}

export enum LinkedinActionType {
  Search = "SEARCH",
  ProfileView = "PROFILE_VIEW",
  Comment = "COMMENT",
  Like = "LIKE",
  Connect = "CONNECT",
  Message = "MESSAGE",
}

export enum LinkedinActionStatus {
  Success = "SUCCESS",
  Failed = "FAILED",
  Skipped = "SKIPPED",
  DryRun = "DRY_RUN",
  BlockedSafety = "BLOCKED_SAFETY",
}

export enum CodeChallengeMethod {
  S256 = "s256",
  Plain = "plain",
}

export enum CompanySizes {
  "1-10" = "1-10",
  "11-50" = "11-50",
  "51-100" = "51-100",
  "101-500" = "101-500",
  "501-1000" = "501-1000",
  "1001-5000" = "1001-5000",
  "5000+" = "5000+",
}

export enum ContactDoNotSendReason {
  Bounce = "Bounce",
  GlobalUnsubscribe = "Global unsubscribe",
  InvalidEmail = "Invalid email",
  HasESG = "Has ESG",
}

export enum ContactEmailStatus {
  Verified = "verified",
  Guessed = "guessed",
  Unavailable = "unavailable",
  Bounced = "bounced",
  PendingManualFulfillment = "pending_manual_fulfillment",
  Extrapolated = "extrapolated",
}

export enum ContactListImportStatus {
  Pending = "PENDING",
  Failed = "FAILED",
  Success = "SUCCESS",
}

export enum ContactNextAction {
  SendEmail1 = "send_email_1",
  SendEmail2 = "send_email_2",
  SendEmail3 = "send_email_3",
  SendEmail4 = "send_email_4",
  Completed = "completed",
  EnrichContact = "enrich_contact",
  NotFit = "not_fit",
  Error = "error",
  UnableToEnrich = "unable_to_enrich",
}

export enum CreditType {
  BundleCredits = "bundle_credits",
  AccountFitAnalysis = "account_fit_analysis",
  AccountSearchCredits = "account_search_credits",
  VideoCredits = "video_credits",
  EmailWarmupCredits = "email_warmup_credits",
  LeadEnrichmentCredits = "lead_enrichment_credits",
  CustomerFitCredits = "customer_fit_credits",
  LeadSearchCredits = "lead_search_credits",
  OneTimeSetupCredits = "one_time_setup_credits",
  CampaignCredits = "campaign_credits",
  EmailCredits = "email_credits",
  WorkspaceCredits = "workspace_credits",
  SeatCredits = "seat_credits",
  LinkedinCredits = "linkedin_credits",
  UploadedContactsPerMonth = "uploaded_contacts_per_month",
  ReachpilotLeadsPerMonth = "reachpilot_leads_per_month",
  ReachpilotEmailsPerMonth = "reachpilot_emails_per_month",
  AbTests = "ab_tests",
  AiResearchCredits = "ai_research_credits",
  LinkedinCampaigns = "linkedin_campaigns",
  LinkedinSeats = "linkedin_seats",
  LinkedinConnectsPerDay = "linkedin_connects_per_day",
  LinkedinMessagesPerDay = "linkedin_messages_per_day",
  LinkedinInteractsPerDay = "linkedin_interacts_per_day",
  LinkedinFollowsPerDay = "linkedin_follows_per_day",
  LinkedinLeadsearchPerDay = "linkedin_leadsearch_per_day",
  LinkedinLeadCredits = "linkedin_lead_credits",
  VisitorRevealCredits = "visitor_reveal_credits",
}

export enum CtaLinkPreference {
  AddCtaLink = "add_cta_link",
  ExcludeFirstEmail = "exclude_first_email",
  DoNotAddCtaLink = "do_not_add_cta_link",
}

export enum CustomDomainStatus {
  Pending = "pending",
  Active = "active",
  Failed = "failed",
  Verified = "verified",
}

export enum CustomFieldType {
  Text = "text",
  Textarea = "textarea",
  Number = "number",
  Decimal = "decimal",
  Date = "date",
  Datetime = "datetime",
  Boolean = "boolean",
  Select = "select",
  MultiSelect = "multi_select",
  Email = "email",
  Phone = "phone",
  Url = "url",
  Formula = "formula",
  Lookup = "lookup",
  Currency = "currency",
}

export enum EmailActivityEvent {
  Open = "Open",
  LinkClick = "LinkClick",
  Unsubscribe = "Unsubscribe",
  Reply = "Reply",
  Schedule = "Schedule",
  Bounced = "Bounced",
  Send = "Send",
  Error = "Error",
  VideoClick = "VideoClick",
  VideoWatch = "VideoWatch",
}

export enum EmailProxyStatus {
  Pending = "Pending",
  Active = "Active",
  Failed = "Failed",
  Creating = "Creating",
}

export enum EmailPsychology {
  Curiosity = "Curiosity",
  Urgency = "Urgency",
  Scarcity = "Scarcity",
  SocialProof = "Social proof",
  Reciprocity = "Reciprocity",
  Authority = "Authority",
  Liking = "Liking",
  Consistency = "Consistency",
}

export enum EmailSentiment {
  Sent = "Sent",
  Replied = "Replied",
  OutOfOffice = "Out of office",
  Unsubscribed = "Unsubscribed",
  Scheduled = "Scheduled",
  Positive = "Positive",
  Negative = "Negative",
  Bounced = "Bounced",
  VideoClicked = "Video clicked",
  VideoWatched = "Video watched",
  Neutral = "Neutral",
  Failed = "Failed",
}

export enum EmailStatus {
  Scheduled = "Scheduled",
  Sent = "Sent",
  Failed = "Failed",
  Bounced = "Bounced",
  Received = "Received",
  Cancelled = "Cancelled",
  Preview = "Preview",
}

export enum EmailTestStatus {
  Pending = "PENDING",
  Sent = "SENT",
  Failed = "FAILED",
}

export enum EqualityOp {
  Eq = "eq",
  Neq = "neq",
  Lt = "lt",
  Lte = "lte",
  Gt = "gt",
  Gte = "gte",
  In = "in",
}

export enum FactorStatus {
  Unverified = "unverified",
  Verified = "verified",
}

export enum FactorType {
  Totp = "totp",
  Webauthn = "webauthn",
  Phone = "phone",
}

export enum FeedbackLevel {
  Workspace = "Workspace",
  Campaign = "Campaign",
  BuyerPersona = "Buyer persona",
}

export enum GenericStatus {
  Ready = "Ready",
  Success = "Success",
  Error = "Error",
  Loading = "Loading",
}

export enum KeyStatus {
  Default = "default",
  Valid = "valid",
  Invalid = "invalid",
  Expired = "expired",
}

export enum KeyType {
  AeadIetf = "aead-ietf",
  AeadDet = "aead-det",
  Hmacsha512 = "hmacsha512",
  Hmacsha256 = "hmacsha256",
  Auth = "auth",
  Shorthash = "shorthash",
  Generichash = "generichash",
  Kdf = "kdf",
  Secretbox = "secretbox",
  Secretstream = "secretstream",
  StreamXchacha20 = "stream_xchacha20",
}

export enum LeadActivityType {
  EmailSent = "email_sent",
  EmailOpened = "email_opened",
  EmailClicked = "email_clicked",
  EmailReplied = "email_replied",
  EmailBounced = "email_bounced",
  VideoClicked = "video_clicked",
  VideoWatched = "video_watched",
  MeetingBooked = "meeting_booked",
  MeetingAttended = "meeting_attended",
  MeetingNoShow = "meeting_no_show",
  FormSubmitted = "form_submitted",
  PageVisited = "page_visited",
  DocumentDownloaded = "document_downloaded",
  CrmStatusChanged = "crm_status_changed",
  QualificationUpdated = "qualification_updated",
  DemoRequested = "demo_requested",
}

export enum LeadScoreType {
  Engagement = "engagement",
  Intent = "intent",
  Fit = "fit",
  Activity = "activity",
  Negative = "negative",
}

export enum LinkedinAccountType {
  Basic = "basic",
  SalesNavigator = "sales_navigator",
}

export enum ListType {
  Contact = "CONTACT",
  Domain = "DOMAIN",
  Linkedin = "LINKEDIN",
  Visitor = "VISITOR",
}

export enum MailboxProvider {
  Gmail = "gmail",
  GmailApi = "gmail_api",
  OutlookApi = "outlook_api",
  Custom = "custom",
  Outlook = "outlook",
}

export enum MailboxStatus {
  Connected = "Connected",
  Disconnected = "Disconnected",
}

export enum OneTimeTokenType {
  ConfirmationToken = "confirmation_token",
  ReauthenticationToken = "reauthentication_token",
  RecoveryToken = "recovery_token",
  EmailChangeTokenNew = "email_change_token_new",
  EmailChangeTokenCurrent = "email_change_token_current",
  PhoneChangeToken = "phone_change_token",
}

export enum PlaceholderType {
  System = "system",
  ResearchMention = "research-mention",
}

export enum PromptTypeStatus {
  Default = "default",
  Custom = "custom",
}

export enum RequestStatus {
  Pending = "PENDING",
  Success = "SUCCESS",
  Error = "ERROR",
}

export enum ResponseModeEnum {
  DontRespond = "dont_respond",
  PatternMatch = "pattern_match",
  ManualResponse = "manual_response",
  AiResearch = "ai_research",
}

export enum ResponseTypeEnum {
  OutOfOffice = "out_of_office",
  Bounce = "bounce",
  NegativeNotInterested = "negative_not_interested",
  NegativeNastyUnsubscribe = "negative_nasty_unsubscribe",
  Unsubscribe = "unsubscribe",
  NeutralWrongPerson = "neutral_wrong_person",
  NeutralComeBackLater = "neutral_come_back_later",
  PositiveInterested = "positive_interested",
  PositiveWithQuestion = "positive_with_question",
  PositiveWantsCta = "positive_wants_cta",
  NeutralWithQuestion = "neutral_with_question",
  Other = "other",
  QuestionNotMatched = "question_not_matched",
}

export enum StatusEnum {
  Active = "active",
  Cancelled = "cancelled",
  Paused = "paused",
  Expired = "expired",
  Upgrade = "upgrade",
  Downgrade = "downgrade",
}

export enum SubscriptionCreditSource {
  Plan = "Plan",
  Addon = "Addon",
}

export enum ThirdPartyService {
  Apollo = "Apollo",
  Perplexity = "Perplexity",
}

export enum ThirdPartyServiceEndpoint {
  SearchPeople = "search_people",
  SearchOrganizations = "search_organizations",
  EnrichPeople = "enrich_people",
  LeadFitSearch = "lead_fit_search",
  AccountFitSearch = "account_fit_search",
}

export enum UnsubscribeType {
  NoDice = "NO_DICE",
  Link = "LINK",
  Signature = "SIGNATURE",
}

export enum VideoJobStatus {
  Success = "SUCCESS",
  Processing = "PROCESSING",
  Error = "ERROR",
  Canceled = "CANCELED",
  PartialSuccess = "PARTIAL_SUCCESS",
}

export enum Weekday {
  Sun = "Sun",
  Mon = "Mon",
  Tue = "Tue",
  Wed = "Wed",
  Thu = "Thu",
  Fri = "Fri",
  Sat = "Sat",
}

export enum WorkflowConditionOperator {
  Equals = "equals",
  NotEquals = "not_equals",
  GreaterThan = "greater_than",
  LessThan = "less_than",
  Contains = "contains",
  NotContains = "not_contains",
  In = "in",
  NotIn = "not_in",
  Exists = "exists",
  NotExists = "not_exists",
}

export enum WorkflowStageType {
  Wait = "wait",
  Campaign = "campaign",
  ScoreCheck = "score_check",
  CrmAction = "crm_action",
  MeetingAction = "meeting_action",
  SplitTest = "split_test",
}

export enum WorkflowTriggerEvent {
  CampaignCompleted = "campaign_completed",
  EmailOpened = "email_opened",
  EmailClicked = "email_clicked",
  EmailReplied = "email_replied",
  EmailBounced = "email_bounced",
  EmailUnsubscribed = "email_unsubscribed",
  MeetingBooked = "meeting_booked",
  MeetingCompleted = "meeting_completed",
  CrmFieldChanged = "crm_field_changed",
  LeadScoreThreshold = "lead_score_threshold",
  TimeElapsed = "time_elapsed",
  ManualTrigger = "manual_trigger",
  VisitorListAdded = "visitor_list_added",
}

export enum WorkspaceRole {
  Owner = "Owner",
  Manager = "Manager",
  Viewer = "Viewer",
}

export enum Table {
  ApiTokens = "api_tokens",
  ApolloContacts = "apollo_contacts",
  BulkMailboxJobs = "bulk_mailbox_jobs",
  BypassEmailVerification = "bypass_email_verification",
  CampaignAlertNotifications = "campaign_alert_notifications",
  CampaignCompanies = "campaign_companies",
  CampaignContacts = "campaign_contacts",
  CampaignOrganizations = "campaign_organizations",
  CampaignResponseHandling = "campaign_response_handling",
  CampaignSellerPersonas = "campaign_seller_personas",
  CampaignVideos = "campaign_videos",
  CampaignWorkflows = "campaign_workflows",
  Campaigns = "campaigns",
  CompanyDetails = "company_details",
  Contacts = "contacts",
  CreditUsageTransactions = "credit_usage_transactions",
  CrmAccountOwners = "crm_account_owners",
  CrmAccounts = "crm_accounts",
  CrmActivities = "crm_activities",
  CrmLeadOwners = "crm_lead_owners",
  CrmLeads = "crm_leads",
  CrmNotes = "crm_notes",
  CrmOpportunities = "crm_opportunities",
  CrmOpportunityLeads = "crm_opportunity_leads",
  CrmOpportunityStages = "crm_opportunity_stages",
  CrmUsers = "crm_users",
  CustomDomains = "custom_domains",
  CustomFieldDefinitions = "custom_field_definitions",
  CustomFieldValues = "custom_field_values",
  EmailActivityEvents = "email_activity_events",
  EmailMetrics = "email_metrics",
  EmailProxies = "email_proxies",
  EmailResponses = "email_responses",
  EmailTestPrompts = "email_test_prompts",
  EmailTests = "email_tests",
  Emails = "emails",
  ErrorMessages = "error_messages",
  HubspotAuth = "hubspot_auth",
  HubspotContactLists = "hubspot_contact_lists",
  HubspotContacts = "hubspot_contacts",
  HubspotSyncLogDetails = "hubspot_sync_log_details",
  HubspotSyncLogs = "hubspot_sync_logs",
  ImportedContacts = "imported_contacts",
  ImportedDomains = "imported_domains",
  IntentClassifications = "intent_classifications",
  IntentPosts = "intent_posts",
  Invitations = "invitations",
  LandingPageInfo = "landing_page_info",
  LeadActivities = "lead_activities",
  LeadScores = "lead_scores",
  LeadScoringRules = "lead_scoring_rules",
  LinkedinAccounts = "linkedin_accounts",
  LinkedinActionLog = "linkedin_action_log",
  LinkedinSellerPersonas = "linkedin_seller_personas",
  Lists = "lists",
  MailboxSellerPersonas = "mailbox_seller_personas",
  Mailboxes = "mailboxes",
  PricingPlans = "pricing_plans",
  Profiles = "profiles",
  SalesforceAuth = "salesforce_auth",
  SalesforceCampaignMembers = "salesforce_campaign_members",
  SalesforceCampaigns = "salesforce_campaigns",
  SalesforceSyncLogs = "salesforce_sync_logs",
  ScraperLeads = "scraper_leads",
  ScraperPageCache = "scraper_page_cache",
  ScraperRawItems = "scraper_raw_items",
  ScraperRuns = "scraper_runs",
  SellerPersonas = "seller_personas",
  StageTransitions = "stage_transitions",
  StopSequenceForLeads = "stop_sequence_for_leads",
  SubscriptionCreditProducts = "subscription_credit_products",
  SubscriptionCreditUsages = "subscription_credit_usages",
  SubscriptionCredits = "subscription_credits",
  SubscriptionNotifications = "subscription_notifications",
  Subscriptions = "subscriptions",
  SuppressionSettings = "suppression_settings",
  ThirdPartyServiceUsages = "third_party_service_usages",
  TrackingPixels = "tracking_pixels",
  UserAppAccessPermissions = "user_app_access_permissions",
  VideoLandingPageSettings = "video_landing_page_settings",
  VisitorContacts = "visitor_contacts",
  WebVisits = "web_visits",
  WorkflowEnrollments = "workflow_enrollments",
  WorkflowExecutionLog = "workflow_execution_log",
  WorkflowStages = "workflow_stages",
  WorkflowTriggers = "workflow_triggers",
  WorkspaceColumnPreferences = "workspace_column_preferences",
  WorkspaceSettings = "workspace_settings",
  WorkspaceUsers = "workspace_users",
  Workspaces = "workspaces",
}

export type Tables = {
  "api_tokens": ApiTokens,
  "apollo_contacts": ApolloContacts,
  "bulk_mailbox_jobs": BulkMailboxJobs,
  "bypass_email_verification": BypassEmailVerification,
  "campaign_alert_notifications": CampaignAlertNotifications,
  "campaign_companies": CampaignCompanies,
  "campaign_contacts": CampaignContacts,
  "campaign_organizations": CampaignOrganizations,
  "campaign_response_handling": CampaignResponseHandling,
  "campaign_seller_personas": CampaignSellerPersonas,
  "campaign_videos": CampaignVideos,
  "campaign_workflows": CampaignWorkflows,
  "campaigns": Campaigns,
  "company_details": CompanyDetails,
  "contacts": Contacts,
  "credit_usage_transactions": CreditUsageTransactions,
  "crm_account_owners": CrmAccountOwners,
  "crm_accounts": CrmAccounts,
  "crm_activities": CrmActivities,
  "crm_lead_owners": CrmLeadOwners,
  "crm_leads": CrmLeads,
  "crm_notes": CrmNotes,
  "crm_opportunities": CrmOpportunities,
  "crm_opportunity_leads": CrmOpportunityLeads,
  "crm_opportunity_stages": CrmOpportunityStages,
  "crm_users": CrmUsers,
  "custom_domains": CustomDomains,
  "custom_field_definitions": CustomFieldDefinitions,
  "custom_field_values": CustomFieldValues,
  "email_activity_events": EmailActivityEvents,
  "email_metrics": EmailMetrics,
  "email_proxies": EmailProxies,
  "email_responses": EmailResponses,
  "email_test_prompts": EmailTestPrompts,
  "email_tests": EmailTests,
  "emails": Emails,
  "error_messages": ErrorMessages,
  "hubspot_auth": HubspotAuth,
  "hubspot_contact_lists": HubspotContactLists,
  "hubspot_contacts": HubspotContacts,
  "hubspot_sync_log_details": HubspotSyncLogDetails,
  "hubspot_sync_logs": HubspotSyncLogs,
  "imported_contacts": ImportedContacts,
  "imported_domains": ImportedDomains,
  "intent_classifications": IntentClassifications,
  "intent_posts": IntentPosts,
  "invitations": Invitations,
  "landing_page_info": LandingPageInfo,
  "lead_activities": LeadActivities,
  "lead_scores": LeadScores,
  "lead_scoring_rules": LeadScoringRules,
  "linkedin_accounts": LinkedinAccounts,
  "linkedin_action_log": LinkedinActionLog,
  "linkedin_seller_personas": LinkedinSellerPersonas,
  "lists": Lists,
  "mailbox_seller_personas": MailboxSellerPersonas,
  "mailboxes": Mailboxes,
  "pricing_plans": PricingPlans,
  "profiles": Profiles,
  "salesforce_auth": SalesforceAuth,
  "salesforce_campaign_members": SalesforceCampaignMembers,
  "salesforce_campaigns": SalesforceCampaigns,
  "salesforce_sync_logs": SalesforceSyncLogs,
  "scraper_leads": ScraperLeads,
  "scraper_page_cache": ScraperPageCache,
  "scraper_raw_items": ScraperRawItems,
  "scraper_runs": ScraperRuns,
  "seller_personas": SellerPersonas,
  "stage_transitions": StageTransitions,
  "stop_sequence_for_leads": StopSequenceForLeads,
  "subscription_credit_products": SubscriptionCreditProducts,
  "subscription_credit_usages": SubscriptionCreditUsages,
  "subscription_credits": SubscriptionCredits,
  "subscription_notifications": SubscriptionNotifications,
  "subscriptions": Subscriptions,
  "suppression_settings": SuppressionSettings,
  "third_party_service_usages": ThirdPartyServiceUsages,
  "tracking_pixels": TrackingPixels,
  "user_app_access_permissions": UserAppAccessPermissions,
  "video_landing_page_settings": VideoLandingPageSettings,
  "visitor_contacts": VisitorContacts,
  "web_visits": WebVisits,
  "workflow_enrollments": WorkflowEnrollments,
  "workflow_execution_log": WorkflowExecutionLog,
  "workflow_stages": WorkflowStages,
  "workflow_triggers": WorkflowTriggers,
  "workspace_column_preferences": WorkspaceColumnPreferences,
  "workspace_settings": WorkspaceSettings,
  "workspace_users": WorkspaceUsers,
  "workspaces": Workspaces,
};

export type ApiTokens = {
  workspace_id: string;
  name: string;
  token: string;
  last_used_at: Date | null;
  last_regenerated_at: Date | null;
  created_at: Date;
  id: string;
};

export type ApolloContacts = {
  id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  name: string | null;
  linkedin_url: string | null;
  title: string | null;
  email_status: ContactEmailStatus | null;
  photo_url: string | null;
  twitter_url: string | null;
  github_url: string | null;
  facebook_url: string | null;
  extrapolated_email_confidence: number | null;
  headline: string | null;
  employment_history: unknown | null;
  organization: unknown | null;
  account: unknown | null;
  departments: string[] | null;
  subdepartments: string[] | null;
  functions: string[] | null;
  seniority: string | null;
  state: string | null;
  city: string | null;
  country: string | null;
  timezone: string | null;
  created_at: Date;
  updated_at: Date;
  account_id: string | null;
  email_domain_catchall: boolean | null;
  intent_strength: number | null;
  is_likely_to_engage: boolean | null;
  organization_id: string | null;
  phone_numbers: unknown | null;
  revealed_for_current_team: boolean | null;
  show_intent: boolean | null;
};

export type BulkMailboxJobs = {
  id: string;
  workspace_id: string;
  total_mailboxes: number;
  processed_mailboxes: number;
  successful_mailboxes: number;
  failed_mailboxes: number;
  status: string;
  current_mailbox: string | null;
  error_csv_url: string | null;
  failed_mailboxes_data: unknown | null;
  created_at: Date;
  completed_at: Date | null;
  updated_at: Date;
};

export type BypassEmailVerification = {
  id: string;
  email: string;
  reason: string | null;
  created_by: string | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type CampaignAlertNotifications = {
  id: string;
  campaign_id: string;
  alert_type: string;
  sent_at: Date;
  created_at: Date;
};

export type CampaignCompanies = {
  id: string;
  campaign_id: string;
  company_name: string;
  company_url: string | null;
  products: unknown | null;
  buyer_personas: unknown | null;
  job_titles: string[] | null;
  industries: string[] | null;
  company_sizes: CompanySizes[] | null;
  created_at: Date;
  updated_at: Date;
  locations: string[] | null;
  keywords: string[] | null;
  workspace_id: string;
  product_description: string | null;
  company_overview: string | null;
  fit_scoring_filters: unknown | null;
  include_similar_titles: boolean | null;
  job_seniorities: string[] | null;
  organization_locations: string[] | null;
};

export type CampaignContacts = {
  created_at: Date;
  updated_at: Date;
  contact_id: string;
  campaign_id: string;
  buyer_persona: unknown | null;
  unsubscribed_at: Date | null;
  workspace_id: string;
  next_action_at: Date | null;
  next_action_status: ContactNextAction | null;
  company_fit_score: string | null;
  error: string | null;
};

export type CampaignOrganizations = {
  id: string;
  campaign_id: string;
  name: string;
  website_url: string | null;
  linkedin_url: string | null;
  description: string | null;
  matching_criteria: unknown | null;
  primary_industry: string | null;
  match_percentage: number | null;
  created_at: Date | null;
};

export type CampaignResponseHandling = {
  id: string;
  campaign_id: string;
  workspace_id: string;
  response_type: ResponseTypeEnum;
  response_mode: ResponseModeEnum;
  question_pattern: string | null;
  custom_message: string | null;
  cta_url: string | null;
  research_website: string | null;
  stop_campaign: boolean | null;
  unsubscribe: boolean | null;
  cc_owner: boolean | null;
  priority: number | null;
  is_active: boolean | null;
  created_at: Date;
  updated_at: Date;
};

export type CampaignSellerPersonas = {
  campaign_id: string;
  seller_persona_id: string;
  created_at: Date;
};

export type CampaignVideos = {
  id: string;
  created_at: Date;
  updated_at: Date;
  video_url: string | null;
  contact_id: string | null;
  message_text: string | null;
  calendly_url: string | null;
  meeting_url: string | null;
  title: string | null;
  message_html: string | null;
  workspace_id: string;
  campaign_id: string | null;
  gif_url: string | null;
  banner_text: string | null;
  video_status: VideoJobStatus | null;
};

export type CampaignWorkflows = {
  id: string;
  workspace_id: string;
  name: string;
  description: string | null;
  is_active: boolean | null;
  is_template: boolean | null;
  entry_conditions: unknown | null;
  exit_conditions: unknown | null;
  settings: unknown | null;
  created_at: Date | null;
  updated_at: Date | null;
  execution_flow: unknown | null;
  entry_campaign_id: string | null;
  trigger_campaign_ids: string[] | null;
  visitor_list_id: string | null;
};

export type Campaigns = {
  id: string;
  status: CampaignStatus;
  name: string;
  url_submitted: string | null;
  created_at: Date;
  updated_at: Date;
  lead_count: number;
  metadata: Record<string, unknown>;
  recipient_timezone: CampaignRecipientTimezoneSetting;
  pitch_video_url: string | null;
  intro_video_url: string | null;
  workspace_id: string;
  type: CampaignType;
  campaign_owners: string[];
  exclude_leads_from_campaign_ids: string[] | null;
  video_landing_page_id: string | null;
  ended_at: Date | null;
  started_at: Date | null;
  sending_schedule: Weekday[];
  lead_info: unknown;
  offer: unknown[];
  account_fit_analysis: unknown | null;
  add_video_to_emails: boolean[] | null;
  auto_purchase_bundle_credit: boolean;
  credit_limit: number | null;
  enabled_prompt_ids: unknown | null;
  auto_purchased_credits: number;
  account_quantity: number | null;
  performance_tracking_enabled: boolean;
  unsubscribe_type: UnsubscribeType;
  deep_research_enabled: boolean;
  freeform_target_audience: string | null;
  freeform_sample_subject: string | null;
  freeform_sample_body: string | null;
  freeform_context_description: string | null;
  is_freeform_campaign: boolean | null;
  pause_reason: string | null;
  custom_signature: string | null;
  email_count_per_lead: number;
  day_count_between_emails: number;
  enable_email_ramp_up: boolean;
  intent_config: unknown | null;
  safety_paused_until: Date | null;
};

export type CompanyDetails = {
  id: string;
  company_name: string;
  company_website: string;
  use_in_campaigns: boolean | null;
  company_description: string | null;
  offerings: string | null;
  competitive_advantage: string | null;
  competitors: string[] | null;
  buyers: string[] | null;
  users: string[] | null;
  industries: string[] | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  created_at: Date;
  workspace_id: string;
  company_address: string;
  company_overview: string | null;
};

export type Contacts = {
  id: string;
  company_id: string | null;
  apollo_id: string | null;
  apollo_organization_id: string | null;
  apollo_account_id: string | null;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  name: string | null;
  title: string | null;
  email_status: ContactEmailStatus | null;
  company_name: string | null;
  linkedin_url: string | null;
  twitter_url: string | null;
  github_url: string | null;
  facebook_url: string | null;
  photo_url: string | null;
  website_url: string | null;
  phone_number: string | null;
  extrapolated_email_confidence: number | null;
  headline: string | null;
  employment_history: unknown | null;
  organization: unknown | null;
  account: unknown | null;
  departments: string[] | null;
  subdepartments: string[] | null;
  functions: string[] | null;
  seniority: string | null;
  state: string | null;
  city: string | null;
  country: string | null;
  timezone: string | null;
  source: string | null;
  created_at: Date;
  updated_at: Date;
  unsubscribed_at: Date | null;
  do_not_send_reason: ContactDoNotSendReason | null;
  source_id: string | null;
  enriched_at: Date | null;
  email_validated_at: Date | null;
  email_validation_status: unknown | null;
  source_post_id: string | null;
  source_post_url: string | null;
  intent_reason: string | null;
  intent_email_status: IntentEmailStatus | null;
  intent_status: IntentLeadStatus | null;
};

export type IntentPosts = {
  id: string;
  campaign_id: string;
  post_url: string;
  post_urn: string | null;
  post_text: string;
  posted_at_raw: string;
  posted_at_est: Date;
  author_url: string;
  author_name: string | null;
  author_headline: string | null;
  found_by_keyword: string;
  status: IntentPostStatus;
  reject_reason: string | null;
  created_at: Date;
};

export type IntentClassifications = {
  id: string;
  post_id: string;
  is_buyer: boolean;
  is_hiring_employee: boolean;
  is_vendor_or_bde: boolean;
  stage: string;
  service_needed: string;
  decision_maker: boolean;
  country: string | null;
  confidence: number;
  reason: string;
  model: string;
  prompt_version: string;
  raw_response: unknown | null;
  created_at: Date;
};

export type LinkedinActionLog = {
  id: string;
  account_id: string;
  campaign_id: string | null;
  action_type: LinkedinActionType;
  target_url: string | null;
  status: LinkedinActionStatus;
  idempotency_key: string | null;
  error_message: string | null;
  metadata: unknown | null;
  created_at: Date;
};

export type CreditUsageTransactions = {
  id: string;
  created_at: Date;
  amount: number;
  description: string | null;
  credit_type: CreditType;
  subscription_id: string;
};

export type CrmAccountOwners = {
  id: string;
  workspace_id: string;
  crm_account_id: string;
  crm_user_id: string;
  is_primary: boolean | null;
  created_at: Date | null;
};

export type CrmAccounts = {
  id: string;
  workspace_id: string;
  domain: string;
  name: string;
  industry: string | null;
  company_size: string | null;
  annual_revenue: string | null;
  website_url: string | null;
  description: string | null;
  account_status: string | null;
  account_type: string | null;
  lead_source: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  phone_number: string | null;
  last_contact_date: Date | null;
  next_followup_date: Date | null;
  tags: string[] | null;
  custom_fields: unknown | null;
  source_tables: string[] | null;
  created_at: Date | null;
  updated_at: Date | null;
  owner: string | null;
};

export type CrmActivities = {
  id: string;
  workspace_id: string;
  crm_account_id: string | null;
  crm_lead_id: string | null;
  crm_opportunity_id: string | null;
  activity_type: string;
  subject: string;
  description: string | null;
  activity_date: Date | null;
  due_date: Date | null;
  completed: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
  owner: string | null;
};

export type CrmLeadOwners = {
  id: string;
  workspace_id: string;
  crm_lead_id: string;
  crm_user_id: string;
  is_primary: boolean | null;
  created_at: Date | null;
};

export type CrmLeads = {
  id: string;
  workspace_id: string;
  crm_account_id: string | null;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  job_title: string | null;
  department: string | null;
  phone_number: string | null;
  mobile_number: string | null;
  linkedin_url: string | null;
  twitter_handle: string | null;
  lead_status: string | null;
  lead_score: number | null;
  lead_source: string | null;
  qualification_notes: string | null;
  address_line1: string | null;
  address_line2: string | null;
  city: string | null;
  state: string | null;
  country: string | null;
  postal_code: string | null;
  timezone: string | null;
  last_contact_date: Date | null;
  next_followup_date: Date | null;
  email_bounced: boolean | null;
  email_unsubscribed: boolean | null;
  do_not_contact: boolean | null;
  tags: string[] | null;
  custom_fields: unknown | null;
  source_tables: string[] | null;
  created_at: Date | null;
  updated_at: Date | null;
  owner: string | null;
  full_name: string | null;
};

export type CrmNotes = {
  id: string;
  lead_id: string;
  workspace_id: string;
  crm_user_id: string | null;
  content: string;
  created_at: Date;
  updated_at: Date;
};

export type CrmOpportunities = {
  id: string;
  workspace_id: string;
  crm_account_id: string | null;
  name: string;
  amount: string | null;
  currency: string | null;
  stage: string;
  probability: number | null;
  expected_close_date: Date | null;
  actual_close_date: Date | null;
  lead_source: string | null;
  opportunity_type: string | null;
  description: string | null;
  next_step: string | null;
  competitor_info: string | null;
  loss_reason: string | null;
  tags: string[] | null;
  custom_fields: unknown | null;
  created_at: Date | null;
  updated_at: Date | null;
  owner: string | null;
};

export type CrmOpportunityLeads = {
  id: string;
  opportunity_id: string;
  lead_id: string;
  role: string | null;
  is_primary_contact: boolean | null;
  created_at: Date | null;
};

export type CrmOpportunityStages = {
  id: string;
  workspace_id: string;
  name: string;
  probability: number | null;
  position: number;
  is_closed_won: boolean | null;
  is_closed_lost: boolean | null;
  stage_color: string | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type CrmUsers = {
  id: string;
  workspace_id: string;
  user_id: string;
  display_name: string | null;
  job_title: string | null;
  phone_number: string | null;
  mobile_number: string | null;
  department: string | null;
  bio: string | null;
  is_active: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type CustomDomains = {
  id: string;
  workspace_id: string;
  domain: string;
  status: CustomDomainStatus | null;
  created_at: Date | null;
  updated_at: Date | null;
  renewal_date: Date | null;
};

export type CustomFieldDefinitions = {
  id: string;
  workspace_id: string;
  table_name: string;
  field_name: string;
  field_label: string;
  field_type: CustomFieldType;
  field_order: number;
  is_required: boolean | null;
  is_visible: boolean | null;
  field_config: Record<string, unknown> | null;
  created_at: Date | null;
  updated_at: Date | null;
  created_by: string | null;
};

export type CustomFieldValues = {
  id: string;
  field_definition_id: string;
  record_id: string;
  text_value: string | null;
  number_value: string | null;
  boolean_value: boolean | null;
  date_value: Date | null;
  json_value: unknown | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type EmailActivityEvents = {
  id: string;
  email_id: string;
  type: EmailActivityEvent;
  payload: unknown;
  timestamp: Date | null;
  created_at: Date | null;
};

export type EmailMetrics = {
  campaign_id: string;
  date: Date;
  emails_sent: number;
  scheduled: number;
  opens: number;
  link_clicks: number;
  unsubscribes: number;
  replies: number;
  bounces: number;
  open_rate: string;
  reply_rate: string;
  click_rate: string;
  unsubscribe_rate: string;
  bounce_rate: string;
  workspace_id: string;
};

export type EmailProxies = {
  id: string;
  workspace_id: string | null;
  ec2_instance_id: string | null;
  created_at: Date;
  ip_address: string | null;
  status: EmailProxyStatus;
  is_running: boolean;
  updated_at: Date;
  last_rotated_at: Date | null;
};

export type EmailResponses = {
  id: string;
  mailbox_id: string;
  source: string;
  message_id: string;
  processed_at: Date | null;
  date: Date | null;
  created_at: Date;
  updated_at: Date;
  workspace_id: string;
};

export type EmailTestPrompts = {
  id: string;
  created_at: Date;
  prompt_type: PromptTypeStatus;
  workspace_id: string | null;
  campaign_id: string | null;
  body_prompt: string | null;
  subject_prompt: string | null;
  name: string;
  cta_preference: CtaLinkPreference | null;
  description: string | null;
  email_prompt_type: ContactNextAction | null;
  is_video_email: boolean | null;
  video_subject_prompt: string | null;
  video_body_prompt: string | null;
  example_subject: string | null;
  example_body: string | null;
  example_subject_video: string | null;
  example_body_video: string | null;
  example_sender: string | null;
  example_recipient: string | null;
  index: number;
  freeform_subject_prompt: string | null;
  freeform_body_prompt: string | null;
};

export type EmailTests = {
  id: string;
  workspace_id: string;
  campaign_id: string;
  email: unknown;
  recipient_email: string;
  created_at: Date;
  status: EmailTestStatus;
  video_generation_job_id: string | null;
};

export type Emails = {
  id: string;
  contact_id: string | null;
  campaign_id: string | null;
  mailbox_id: string;
  parent_email_id: string | null;
  sequence_number: number | null;
  status: EmailStatus;
  error: string | null;
  subject_psychology: EmailPsychology | null;
  body_psychology: EmailPsychology | null;
  source: string | null;
  headers: unknown | null;
  from_email: string;
  to_email: string[] | null;
  cc_email: string[] | null;
  bcc_email: string[] | null;
  has_attachments: boolean;
  reply_to: string[] | null;
  references: string | null;
  subject: string | null;
  body_text: string | null;
  body_html: string | null;
  message_id: string | null;
  subject_length: number | null;
  word_count: number | null;
  question_count: number | null;
  reading_level: number | null;
  positivity: number | null;
  spam_word_count: number | null;
  date: Date | null;
  send_at: Date | null;
  sent_at: Date | null;
  received_at: Date | null;
  created_at: Date;
  updated_at: Date;
  workspace_id: string;
  seller_persona_id: string | null;
  sentiments: string[] | null;
  buyer_persona_name: string | null;
  subject_test_prompt_id: string | null;
  body_test_prompt_id: string | null;
};

export type ErrorMessages = {
  id: string;
  feature: string;
  error_message: string;
  is_resolved: boolean | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type HubspotAuth = {
  id: string;
  user_email: string;
  hub_id: string;
  app_id: string;
  refresh_token: string;
  access_token: string;
  hub_domain: string;
  contact_fields: unknown | null;
  linkedin_url_field: string | null;
  lead_status_field: string | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
  last_synced_at: Date | null;
  sync_status: GenericStatus;
};

export type HubspotContactLists = {
  id: string;
  list_id: number;
  name: string;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type HubspotContacts = {
  id: string;
  contact_id: string;
  firstname: string | null;
  lastname: string | null;
  email: string | null;
  phone: string | null;
  company: string | null;
  jobtitle: string | null;
  address: string | null;
  city: string | null;
  state: string | null;
  zip: string | null;
  linkedin_url: string | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  list_id: number | null;
  workspace_id: string;
};

export type HubspotSyncLogDetails = {
  id: string;
  sync_log_id: string;
  contact_id: string;
  status: string;
  exception_details: string;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type HubspotSyncLogs = {
  id: string;
  sync_type: string;
  sync_entity: string;
  status: string;
  exception_details: string;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type ImportedContacts = {
  id: string;
  list_id: string;
  email: string | null;
  first_name: string | null;
  last_name: string | null;
  name: string | null;
  company_name: string | null;
  linkedin_url: string | null;
  phone_number: string | null;
  created_at: Date;
  updated_at: Date;
  workspace_id: string;
  website_url: string | null;
  job_title: string | null;
  country: string | null;
  custom_data: unknown | null;
};

export type ImportedDomains = {
  id: string;
  list_id: string;
  name: string;
  created_at: Date;
  updated_at: Date;
  workspace_id: string;
  company_linkedin_url: string | null;
  company_name: string | null;
};

export type Invitations = {
  id: string;
  token: string;
  workspace_id: string;
  inviter_id: string;
  email: string;
  created_at: Date;
  expires_at: Date;
  accepted: boolean;
  role: WorkspaceRole;
};

export type LandingPageInfo = {
  id: string;
  email: string;
  data: unknown | null;
  url: string | null;
  created_at: Date;
  updated_at: Date;
};

export type LeadActivities = {
  id: string;
  workspace_id: string;
  contact_id: string;
  activity_type: LeadActivityType;
  activity_data: unknown;
  email_id: string | null;
  campaign_id: string | null;
  workflow_id: string | null;
  crm_lead_id: string | null;
  score_points: number | null;
  occurred_at: Date | null;
  processed_for_scoring: boolean | null;
  created_at: Date | null;
};

export type LeadScores = {
  id: string;
  workspace_id: string;
  contact_id: string;
  score_type: LeadScoreType;
  current_score: number;
  lifetime_score: number;
  last_activity_at: Date | null;
  last_decay_at: Date | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type LeadScoringRules = {
  id: string;
  workspace_id: string;
  name: string;
  activity_type: LeadActivityType;
  score_type: LeadScoreType;
  points: number;
  conditions: unknown | null;
  decay_rate: string | null;
  max_occurrences: number | null;
  time_window_hours: number | null;
  is_active: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type LinkedinAccounts = {
  id: string;
  linkedin_url: string;
  workspace_id: string;
  email: string;
  reference_id: string;
  linkedin_account_type: LinkedinAccountType;
  linkedin_connect_used: number;
  linkedin_message_used: number;
  linkedin_interact_used: number;
  linkedin_follow_used: number;
  linkedin_leadsearch_used: number;
  usage_reset_date: Date;
};

export type LinkedinSellerPersonas = {
  created_at: Date;
  updated_at: Date;
  linkedin_account_id: string;
  seller_persona_id: string;
};

export type Lists = {
  id: string;
  name: string;
  import_status: ContactListImportStatus | null;
  import_error: string | null;
  type: ListType | null;
  created_at: Date;
  updated_at: Date;
  workspace_id: string;
  custom_fields: string[] | null;
  mapped_columns: unknown | null;
};

export type MailboxSellerPersonas = {
  mailbox_id: string;
  seller_persona_id: string;
  created_at: Date;
  updated_at: Date;
};

export type Mailboxes = {
  id: string;
  email: string;
  imap_host: string;
  imap_port: number;
  imap_username: string | null;
  imap_password: string | null;
  smtp_host: string;
  smtp_port: number;
  smtp_username: string | null;
  smtp_password: string | null;
  access_token: string | null;
  refresh_token: string | null;
  leadwarm_email_id: string | null;
  provider: MailboxProvider;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  status: MailboxStatus;
  workspace_id: string;
  error: string | null;
  consecutive_error_count: number;
  deleted_at: Date | null;
  email_proxy_id: string | null;
  last_disconnected_at: Date | null;
};

export type PricingPlans = {
  id: string;
  plan_name: string;
  email_credits: number;
  campaign_credits: number;
  linkedin_campaign: boolean;
  gif_email: boolean;
  video_email: boolean;
  feedback_loop: boolean;
  workspace_credits: number;
  newsletter: boolean;
  created_at: Date;
  updated_at: Date;
  interval: string;
  monthly_price: number;
  seat_credits: number;
  stripe_product_id: string;
  annual_price: number;
  customer_fit_credits: number;
  lead_enrichment_credits: number;
  lead_search_credits: number;
  video_credits: number;
  email_warmup_credits: number;
  linkedin_credits: number;
  ab_tests: number;
  advanced_analytics: boolean;
  chat_support: boolean;
  export_capabilities: boolean;
  hubspot_integration: boolean;
  reachpilot_emails_per_month: number;
  reachpilot_leads_per_month: number;
  salesforce_integration: boolean;
  uploaded_contacts_per_month: number;
  discount_annually: number;
  is_most_popular: boolean;
  ai_research_credits: number;
  plan_level: number;
  is_enterprise_plan: boolean | null;
  description: string | null;
  what_others_typically_charge: string | null;
  sdr_cost: string | null;
  linkedin_lead_credits: number;
  linkedin_messages_per_day: number;
  linkedin_campaigns: number;
  linkedin_seats: number;
  linkedin_connects_per_day: number;
  linkedin_interacts_per_day: number;
  linkedin_follows_per_day: number;
  linkedin_leadsearch_per_day: number;
  dedicated_ip_credits: number;
  visitor_reveal_credits: number;
  is_deprecated: boolean;
};

export type Profiles = {
  id: string;
  customer_id: string | null;
  price_id: string | null;
  has_access: boolean | null;
  first_name: string | null;
  last_name: string | null;
  signature: string | null;
  email: string | null;
};

export type SalesforceAuth = {
  id: string;
  refresh_token: string;
  access_token: string;
  instance_url: string;
  linkedin_url_field: string | null;
  lead_status_field: string | null;
  standard_fields: unknown | null;
  custom_fields: unknown | null;
  fields_synced: boolean | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  sf_user_id: string | null;
  sf_user_type: string | null;
  workspace_id: string;
  last_synced_at: Date | null;
  sync_status: GenericStatus;
};

export type SalesforceCampaignMembers = {
  id: string;
  campaign_member_id: string;
  campaign_id: string;
  lead_id: string | null;
  contact_id: string | null;
  account_id: string | null;
  name: string | null;
  status: string | null;
  title: string | null;
  email: string | null;
  type: string | null;
  description: string | null;
  linkedin_url: string | null;
  is_deleted: boolean | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type SalesforceCampaigns = {
  id: string;
  campaign_id: string;
  name: string;
  status: string | null;
  is_deleted: boolean | null;
  is_active: boolean | null;
  description: string | null;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type SalesforceSyncLogs = {
  id: string;
  sync_type: string;
  sync_entity: string;
  status: string;
  exception_details: string;
  created_at: Date;
  updated_at: Date;
  last_refreshed_at: Date;
  workspace_id: string;
};

export type ScraperLeads = {
  id: string;
  workspace_id: string;
  raw_item_id: string | null;
  first_name: string | null;
  last_name: string | null;
  role: string | null;
  company_name: string;
  domain: string | null;
  country: string | null;
  linkedin_url: string | null;
  linkedin_search_url: string | null;
  email: string | null;
  email_status: string;
  funded: boolean;
  funding_round: string | null;
  funding_amount: string | null;
  funding_amount_usd: number | null;
  funding_date: Date | null;
  need_summary: string;
  buying_signals: unknown;
  reason: string;
  service_match: string;
  confidence: number;
  prompt_version: string;
  score: number;
  tier: string;
  source: string;
  source_url: string;
  signal_date: Date;
  status: string;
  contact_id: string | null;
  crm_lead_id: string | null;
  campaign_id: string | null;
  contacted_at: Date | null;
  dedupe_key: string | null;
  created_at: Date;
  updated_at: Date;
};

export type ScraperPageCache = {
  url_hash: string;
  url: string;
  domain: string;
  status_code: number;
  content_text: string;
  expires_at: Date;
  created_at: Date;
};

export type ScraperRawItems = {
  id: string;
  workspace_id: string;
  source: string;
  source_url: string;
  external_id: string;
  title: string;
  text: string;
  meta: unknown;
  posted_at: Date;
  processed: boolean;
  processing_error: string | null;
  prompt_version: string | null;
  created_at: Date;
};

export type ScraperRuns = {
  id: string;
  workspace_id: string;
  job_type: string;
  trigger_type: string;
  started_at: Date;
  finished_at: Date | null;
  status: string;
  items_fetched: number;
  items_new: number;
  items_classified: number;
  leads_created: number;
  leads_skipped_dedupe: number;
  errors: unknown;
};

export type SellerPersonas = {
  id: string;
  name: string;
  title: string;
  owner_email: string | null;
  company_name: string;
  company_url: string;
  linkedin_url: string | null;
  photo_url: string | null;
  signature_html: string;
  email_psychology: EmailPsychology[] | null;
  created_at: Date;
  updated_at: Date;
  responsibilities: string[] | null;
  goals: string[] | null;
  signature_text: string;
  company_phone_number: string | null;
  meeting_url: string | null;
  product_description: string | null;
  tone: string | null;
  workspace_id: string;
};

export type StageTransitions = {
  id: string;
  from_stage_id: string;
  to_stage_id: string | null;
  trigger_event: WorkflowTriggerEvent;
  conditions: unknown | null;
  delay_hours: number | null;
  priority: number | null;
  is_active: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type StopSequenceForLeads = {
  id: string;
  workspace_id: string;
  campaign_id: string;
  email: string | null;
  created_at: Date;
};

export type SubscriptionCreditProducts = {
  id: string;
  name: string;
  unit_amount: number;
  price_per_unit: number;
  stripe_price_id: string;
  created_at: Date;
  updated_at: Date;
  internal_name: string;
  minimum_required_plan: string;
};

export type SubscriptionCreditUsages = {
  id: string;
  created_at: Date;
  mailboxes_used: number;
  subscription_id: string;
  ai_research_credits: number;
  bundle_credits: number;
  customer_fit_credits: number;
  email_warmup_credits: number;
  lead_enrichment_credits: number;
  lead_search_credits: number;
  one_time_setup_credits: number;
  video_credits: number;
  ab_tests: number;
  campaign_credits: number;
  email_credits: number;
  reachpilot_emails_per_month: number;
  reachpilot_leads_per_month: number;
  linkedin_credits: number;
  seat_credits: number;
  uploaded_contacts_per_month: number;
  workspace_credits: number;
  linkedin_campaigns: number;
  linkedin_seats: number;
  linkedin_connects_per_day: number;
  linkedin_messages_per_day: number;
  linkedin_interacts_per_day: number;
  linkedin_follows_per_day: number;
  linkedin_leadsearch_per_day: number;
  linkedin_lead_credits: number;
  visitor_reveal_credits: number;
};

export type SubscriptionCredits = {
  id: string;
  subscription_id: string;
  created_at: Date;
  updated_at: Date;
  campaign_credits: number;
  email_credits: number;
  customer_fit_credits: number;
  expires_at: Date | null;
  lead_enrichment_credits: number;
  lead_search_credits: number;
  video_credits: number;
  email_warmup_credits: number;
  seat_credits: number;
  workspace_credits: number;
  linkedin_credits: number;
  bundle_credits: number | null;
  one_time_setup_credits: number | null;
  ab_tests: number;
  advanced_analytics: boolean;
  chat_support: boolean | null;
  export_capabilities: boolean;
  hubspot_integration: boolean;
  reachpilot_emails_per_month: number;
  reachpilot_leads_per_month: number;
  salesforce_integration: boolean;
  uploaded_contacts_per_month: number;
  ai_research_credits: number;
  source: SubscriptionCreditSource;
  linkedin_campaigns: number;
  linkedin_seats: number;
  linkedin_connects_per_day: number;
  linkedin_messages_per_day: number;
  linkedin_interacts_per_day: number;
  linkedin_follows_per_day: number;
  linkedin_leadsearch_per_day: number;
  linkedin_lead_credits: number;
  dedicated_ip_credits: number;
  visitor_reveal_credits: number;
};

export type SubscriptionNotifications = {
  id: string;
  subscription_id: string;
  feature_name: string;
  notified_at: Date;
};

export type Subscriptions = {
  id: string;
  plan_id: string;
  renewal_period: string;
  renewal_date: Date;
  start_date: Date;
  end_date: Date;
  auto_credit_topup: boolean | null;
  threshold: number | null;
  topup_amount: string | null;
  created_at: Date;
  updated_at: Date;
  status: StatusEnum;
  stripe_subscription_id: string | null;
  is_default: boolean | null;
  cancelled_at: Date | null;
};

export type SuppressionSettings = {
  id: string;
  workspace_id: string;
  campaign_id: string | null;
  is_workspace_level: boolean;
  suppressed_lists: string[];
  created_at: Date | null;
  updated_at: Date | null;
};

export type ThirdPartyServiceUsages = {
  id: string;
  created_at: Date;
  campaign_id: string;
  timestamp: Date;
  endpoint: ThirdPartyServiceEndpoint;
  service: ThirdPartyService;
  call_count: number;
};

export type TrackingPixels = {
  id: string;
  workspace_id: string;
  name: string;
  token: string;
  visitor_list_id: string | null;
  allowed_domains: string[] | null;
  active: boolean;
  created_at: Date;
  updated_at: Date;
  custom_domain_id: string | null;
};

export type UserAppAccessPermissions = {
  id: string;
  created_at: Date;
  email: string;
  allow_app_access: boolean;
};

export type VideoLandingPageSettings = {
  id: string;
  name: string;
  workspace_id: string;
  background_color: string;
  primary_button_color: string;
  logo_image: string;
  hero_banner_image: string;
  embed_url: string | null;
  call_to_action_text: string | null;
  call_to_action_url: string | null;
  created_at: Date | null;
  updated_at: Date | null;
  feature_widgets: unknown[];
  features_background_color: string | null;
  features_card_background_color: string | null;
  features_card_text_color: string | null;
  features_header_color: string | null;
  features_show_section: boolean | null;
  features_title: string | null;
  footer_company_name: string | null;
  header_background_gradient: string | null;
  header_message: string | null;
  header_text_color: string | null;
  hero_alternative_meeting_button_text: string | null;
  hero_alternative_meeting_url: string | null;
  hero_background_gradient: string | null;
  hero_cta_text_color: string | null;
  hero_subtitle: string;
  hero_text_color: string | null;
  hero_video_url: string;
  primary_color: string | null;
  secondary_color: string | null;
  testimonial_widgets: unknown[];
  testimonials_background_color: string | null;
  testimonials_card_background_color: string | null;
  testimonials_card_text_color: string | null;
  testimonials_header_color: string | null;
  testimonials_show_section: boolean | null;
  testimonials_title: string | null;
  logo_text: string | null;
};

export type VisitorContacts = {
  id: string;
  workspace_id: string;
  tracking_pixel_id: string;
  visitor_list_id: string;
  email: string;
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  linkedin_url: string | null;
  created_at: Date;
};

export type WebVisits = {
  id: string;
  workspace_id: string;
  tracking_pixel_id: string | null;
  session_id: string | null;
  domain: string | null;
  path: string | null;
  search: string | null;
  referrer: string | null;
  page_title: string | null;
  user_agent: string | null;
  timezone: string | null;
  screen_size: string | null;
  viewport_size: string | null;
  scroll_depth: number | null;
  idle_time: number | null;
  click_events: unknown | null;
  mouse_path: unknown | null;
  utm: unknown | null;
  hem: unknown | null;
  form_data: unknown | null;
  time_on_page_secs: string | null;
  remote_ip: string | null;
  created_at: Date;
};

export type WorkflowEnrollments = {
  id: string;
  workflow_id: string;
  contact_id: string;
  current_stage_id: string | null;
  enrolled_at: Date | null;
  current_stage_entered_at: Date | null;
  next_action_at: Date | null;
  status: string | null;
  enrollment_source: string | null;
  context: unknown | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type WorkflowExecutionLog = {
  id: string;
  enrollment_id: string;
  from_stage_id: string | null;
  to_stage_id: string | null;
  trigger_event: WorkflowTriggerEvent;
  execution_data: unknown | null;
  success: boolean;
  error_message: string | null;
  executed_at: Date | null;
};

export type WorkflowStages = {
  id: string;
  workflow_id: string;
  name: string;
  stage_type: WorkflowStageType;
  position: number;
  configuration: unknown;
  is_active: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type WorkflowTriggers = {
  id: string;
  workspace_id: string;
  workflow_id: string;
  name: string;
  trigger_event: WorkflowTriggerEvent;
  conditions: unknown;
  target_stage_id: string | null;
  is_active: boolean | null;
  created_at: Date | null;
  updated_at: Date | null;
};

export type WorkspaceColumnPreferences = {
  id: string;
  workspace_id: string;
  table_name: string;
  column_settings: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
};

export type WorkspaceSettings = {
  id: string;
  workspace_id: string;
  max_emails_per_mailbox_per_day: number;
  max_emails_per_domain_per_day: number;
  created_at: Date;
  updated_at: Date;
};

export type WorkspaceUsers = {
  id: string;
  workspace_id: string;
  user_id: string;
  role: WorkspaceRole;
  created_at: Date;
  updated_at: Date;
};

export type Workspaces = {
  id: string;
  name: string;
  owner_id: string;
  created_at: Date;
  updated_at: Date;
  subscription_id: string | null;
  status: string | null;
  stripe_customer_id: string | null;
  has_default_payment_method: boolean | null;
  skipped_onboarding_steps: string[] | null;
};

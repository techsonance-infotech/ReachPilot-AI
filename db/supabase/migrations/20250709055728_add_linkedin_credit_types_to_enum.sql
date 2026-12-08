-- Add LinkedIn-specific credit types to the credit_type enum
alter type "public"."credit_type" rename to "credit_type__old_version_to_be_dropped";

create type "public"."credit_type" as enum (
    'bundle_credits', 
    'account_fit_analysis', 
    'account_search_credits', 
    'video_credits', 
    'email_warmup_credits', 
    'lead_enrichment_credits', 
    'customer_fit_credits', 
    'lead_search_credits', 
    'one_time_setup_credits', 
    'campaign_credits', 
    'email_credits', 
    'workspace_credits', 
    'seat_credits', 
    'linkedin_credits', 
    'uploaded_contacts_per_month', 
    'reachpilot_leads_per_month', 
    'reachpilot_emails_per_month', 
    'ab_tests', 
    'ai_research_credits',
    'linkedin_campaigns',
    'linkedin_seats',
    'linkedin_connects_per_day',
    'linkedin_messages_per_day',
    'linkedin_interacts_per_day',
    'linkedin_follows_per_day',
    'linkedin_leadsearch_per_day',
    'linkedin_lead_credits'
);

alter table "public"."credit_usage_transactions" alter column credit_type type "public"."credit_type" using credit_type::text::"public"."credit_type";

drop type "public"."credit_type__old_version_to_be_dropped";


-- Add missing LinkedIn credit columns to subscription_credit_usages table
ALTER TABLE "public"."subscription_credit_usages"
ADD COLUMN "linkedin_campaigns" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_seats" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_connects_per_day" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_messages_per_day" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_interacts_per_day" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_follows_per_day" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_leadsearch_per_day" integer NOT NULL DEFAULT 0,
ADD COLUMN "linkedin_lead_credits" integer NOT NULL DEFAULT 0;
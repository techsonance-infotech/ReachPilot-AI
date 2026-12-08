-- Phase 1: LINKEDIN_INTENT_SEARCH foundation

-- 1. Extend campaign_type enum (keep campaign_status unchanged; safety pauses use Paused + safety_paused_until)
alter type "public"."campaign_type" rename to "campaign_type__old_version_to_be_dropped";

create type "public"."campaign_type" as enum (
    'One click',
    'Existing leads',
    'Demo',
    'Event',
    'LinkedIn',
    'ABM',
    'Product',
    'LinkedIn Basic Search',
    'LinkedIn Sales Navigator',
    'LinkedIn CSV Upload',
    'Trigger-Based',
    'LinkedIn Post Engagement',
    'LINKEDIN_INTENT_SEARCH'
);

alter table "public"."campaigns"
    alter column type type "public"."campaign_type"
    using type::text::"public"."campaign_type";

drop type "public"."campaign_type__old_version_to_be_dropped";

-- 2. Add intent_config and safety_paused_until to campaigns
alter table "public"."campaigns"
    add column if not exists "intent_config" jsonb,
    add column if not exists "safety_paused_until" timestamp with time zone;

-- 3. New enums for intent posts, lead statuses, email status, and action log
create type "public"."intent_post_status" as enum (
    'NEW',
    'REJECTED_RULE',
    'CLASSIFIED',
    'QUALIFIED',
    'REJECTED_LLM'
);

create type "public"."intent_lead_status" as enum (
    'FOUND',
    'QUALIFIED',
    'APPROVED',
    'ENRICHED',
    'ENGAGED'
);

create type "public"."intent_email_status" as enum (
    'FOUND',
    'NOT_FOUND',
    'ERROR'
);

create type "public"."linkedin_action_type" as enum (
    'SEARCH',
    'PROFILE_VIEW',
    'COMMENT',
    'LIKE',
    'CONNECT',
    'MESSAGE'
);

create type "public"."linkedin_action_status" as enum (
    'SUCCESS',
    'FAILED',
    'SKIPPED',
    'DRY_RUN',
    'BLOCKED_SAFETY'
);

-- 4. intent_posts table
create table if not exists "public"."intent_posts" (
    "id" uuid primary key default gen_random_uuid(),
    "campaign_id" uuid not null references "public"."campaigns"("id") on delete cascade,
    "post_url" text not null,
    "post_urn" text,
    "post_text" text not null,
    "posted_at_raw" text not null,
    "posted_at_est" timestamp with time zone not null,
    "author_url" text not null,
    "author_name" text,
    "author_headline" text,
    "found_by_keyword" text not null,
    "status" "public"."intent_post_status" not null default 'NEW',
    "reject_reason" text,
    "created_at" timestamp with time zone not null default now(),
    constraint "intent_posts_post_url_unique" unique ("post_url")
);

create index if not exists "idx_intent_posts_campaign_status"
    on "public"."intent_posts" ("campaign_id", "status");

create index if not exists "idx_intent_posts_author_url"
    on "public"."intent_posts" (lower("author_url"));

-- 5. intent_classifications table
create table if not exists "public"."intent_classifications" (
    "id" uuid primary key default gen_random_uuid(),
    "post_id" uuid not null references "public"."intent_posts"("id") on delete cascade,
    "is_buyer" boolean not null,
    "is_hiring_employee" boolean not null,
    "is_vendor_or_bde" boolean not null,
    "stage" text not null,
    "service_needed" text not null,
    "decision_maker" boolean not null,
    "country" text,
    "confidence" integer not null,
    "reason" text not null,
    "model" text not null,
    "prompt_version" text not null,
    "raw_response" jsonb,
    "created_at" timestamp with time zone not null default now(),
    constraint "intent_classifications_post_id_unique" unique ("post_id")
);

-- 6. linkedin_action_log table
create table if not exists "public"."linkedin_action_log" (
    "id" uuid primary key default gen_random_uuid(),
    "account_id" uuid not null references "public"."linkedin_accounts"("id") on delete cascade,
    "campaign_id" uuid references "public"."campaigns"("id") on delete set null,
    "action_type" "public"."linkedin_action_type" not null,
    "target_url" text,
    "status" "public"."linkedin_action_status" not null default 'SUCCESS',
    "idempotency_key" text,
    "error_message" text,
    "metadata" jsonb,
    "created_at" timestamp with time zone not null default now()
);

create unique index if not exists "idx_linkedin_action_log_idempotency_key"
    on "public"."linkedin_action_log" ("idempotency_key")
    where "idempotency_key" is not null;

create index if not exists "idx_linkedin_action_log_account_action_created"
    on "public"."linkedin_action_log" ("account_id", "action_type", "created_at" desc);

-- 7. Lead record extensions on contacts (separate intent_email_status; contact_email_status untouched)
alter table "public"."contacts"
    add column if not exists "source_post_id" uuid references "public"."intent_posts"("id") on delete set null,
    add column if not exists "source_post_url" text,
    add column if not exists "intent_reason" text,
    add column if not exists "intent_email_status" "public"."intent_email_status",
    add column if not exists "intent_status" "public"."intent_lead_status";

-- Enforce one lead per author_url globally for linkedin_intent leads
create unique index if not exists "idx_contacts_linkedin_intent_author_url_unique"
    on "public"."contacts" (lower("linkedin_url"))
    where "source" = 'linkedin_intent' and "linkedin_url" is not null;

-- 8. RLS and permissions matching existing public tables
alter table "public"."intent_posts" enable row level security;
alter table "public"."intent_classifications" enable row level security;
alter table "public"."linkedin_action_log" enable row level security;

grant all on table "public"."intent_posts" to "anon", "authenticated", "service_role";
grant all on table "public"."intent_classifications" to "anon", "authenticated", "service_role";
grant all on table "public"."linkedin_action_log" to "anon", "authenticated", "service_role";

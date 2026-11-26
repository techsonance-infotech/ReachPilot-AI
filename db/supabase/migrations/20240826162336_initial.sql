
SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

CREATE EXTENSION IF NOT EXISTS "pg_net" WITH SCHEMA "extensions";

CREATE SCHEMA IF NOT EXISTS "pgsodium";

CREATE EXTENSION IF NOT EXISTS "pgsodium" WITH SCHEMA "pgsodium";

COMMENT ON SCHEMA "public" IS 'standard public schema';

CREATE EXTENSION IF NOT EXISTS "pg_graphql" WITH SCHEMA "graphql";

CREATE EXTENSION IF NOT EXISTS "pg_stat_statements" WITH SCHEMA "extensions";

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";

CREATE EXTENSION IF NOT EXISTS "pgjwt" WITH SCHEMA "extensions";

CREATE EXTENSION IF NOT EXISTS "supabase_vault" WITH SCHEMA "vault";

CREATE EXTENSION IF NOT EXISTS "uuid-ossp" WITH SCHEMA "extensions";

CREATE TYPE "public"."campaign_recipient_timezone_setting" AS ENUM (
    'Automatic',
    'Fallback'
);

ALTER TYPE "public"."campaign_recipient_timezone_setting" OWNER TO "postgres";

CREATE TYPE "public"."campaign_status" AS ENUM (
    'Draft',
    'Planning',
    'Running',
    'Paused',
    'Completed'
);

ALTER TYPE "public"."campaign_status" OWNER TO "postgres";

CREATE TYPE "public"."company_sizes" AS ENUM (
    '1-10',
    '11-50',
    '51-100',
    '101-500',
    '501-1000',
    '1000+'
);

ALTER TYPE "public"."company_sizes" OWNER TO "postgres";

CREATE TYPE "public"."contact_do_not_send_reason" AS ENUM (
    'Bounce',
    'Global unsubscribe'
);

ALTER TYPE "public"."contact_do_not_send_reason" OWNER TO "postgres";

CREATE TYPE "public"."contact_email_status" AS ENUM (
    'verified',
    'guessed',
    'unavailable',
    'bounced',
    'pending_manual_fulfillment',
    'extrapolated'
);

ALTER TYPE "public"."contact_email_status" OWNER TO "postgres";

CREATE TYPE "public"."contact_list_import_status" AS ENUM (
    'PENDING',
    'FAILED',
    'SUCCESS'
);

ALTER TYPE "public"."contact_list_import_status" OWNER TO "postgres";

CREATE TYPE "public"."email_activity_event" AS ENUM (
    'Open',
    'LinkClick',
    'Unsubscribe',
    'Reply',
    'Schedule',
    'Bounce',
    'Send',
    'Error'
);

ALTER TYPE "public"."email_activity_event" OWNER TO "postgres";

CREATE TYPE "public"."email_psychology" AS ENUM (
    'Curiosity',
    'Urgency',
    'Scarcity',
    'Social proof',
    'Reciprocity',
    'Authority',
    'Liking',
    'Consistency'
);

ALTER TYPE "public"."email_psychology" OWNER TO "postgres";

CREATE TYPE "public"."email_response_type" AS ENUM (
    'Positive',
    'Negative',
    'Unsubscribe',
    'Out-of-office',
    'General',
    'None'
);

ALTER TYPE "public"."email_response_type" OWNER TO "postgres";

CREATE TYPE "public"."email_status" AS ENUM (
    'Scheduled',
    'Sent',
    'Failed',
    'Bounced',
    'Received',
    'Cancelled'
);

ALTER TYPE "public"."email_status" OWNER TO "postgres";

CREATE TYPE "public"."list_type" AS ENUM (
    'CONTACT',
    'DOMAIN'
);

ALTER TYPE "public"."list_type" OWNER TO "postgres";

CREATE TYPE "public"."mailbox_provider" AS ENUM (
    'gmail',
    'gmail_api',
    'outlook_api',
    'custom',
    'outlook'
);

ALTER TYPE "public"."mailbox_provider" OWNER TO "postgres";

CREATE TYPE "public"."mailbox_status" AS ENUM (
    'Connected',
    'Disconnected'
);

ALTER TYPE "public"."mailbox_status" OWNER TO "postgres";

CREATE TYPE "public"."workspace_role" AS ENUM (
    'Owner',
    'Manager',
    'Viewer'
);

ALTER TYPE "public"."workspace_role" OWNER TO "postgres";

CREATE OR REPLACE FUNCTION "public"."check_user_can_access_app"() RETURNS "trigger"
    LANGUAGE "plpgsql" SECURITY DEFINER
    AS $$
DECLARE 
    workspace_id UUID;
BEGIN
    BEGIN
        IF EXISTS (
            SELECT
                1
            FROM
                public.user_app_access_permissions
            WHERE
                email = NEW.email
                AND allow_app_access = TRUE
        )
        OR (
            NEW.raw_app_meta_data->>'provider' = 'google'
            AND NOT (NEW.email ILIKE '%@gmail.com')
        ) THEN
            -- can access app

            -- Check if the user already has a workspace
            SELECT id INTO workspace_id FROM public.workspaces WHERE owner_id = NEW.id;

            -- If no workspace exists, create one
            IF workspace_id IS NULL THEN
                set session_replication_role to replica;
                INSERT INTO public.workspaces (owner_id, name)
                VALUES (NEW.id, 'My Workspace')
                RETURNING id INTO workspace_id;
               
                INSERT INTO public.workspace_users (workspace_id, user_id, role)
                VALUES (workspace_id, NEW.id, 'Owner');
               
                -- Set the created workspace as current
                NEW.raw_app_meta_data := jsonb_set(
                    NEW.raw_app_meta_data, 
                    '{current_workspace_id}', 
                    to_jsonb(workspace_id::TEXT)
                );
            END IF;
           
            
           

    -- Ensure session_replication_role is reset at the end of the function
    set session_replication_role to default;
            RETURN NEW;
        END IF;

        -- can't access app
        RAISE EXCEPTION
	USING HINT = 'Email hasn''t got permission to access the app';

    EXCEPTION
        WHEN OTHERS THEN
            -- Ensure session_replication_role is always set back to default
            set session_replication_role to default;
            RAISE; -- Re-raise the exception
    END;

END;

$$;

ALTER FUNCTION "public"."check_user_can_access_app"() OWNER TO "postgres";

CREATE OR REPLACE FUNCTION "public"."exec_query"("query" "text") RETURNS "void"
    LANGUAGE "plpgsql"
    AS $$
begin
    execute query;
end;
$$;

ALTER FUNCTION "public"."exec_query"("query" "text") OWNER TO "postgres";

CREATE OR REPLACE FUNCTION "public"."get_campaign_list_with_stats"("workspaceid" "uuid") RETURNS TABLE("campaign_id" "uuid", "name" character varying, "status" "public"."campaign_status", "emails_sent" bigint, "scheduled" bigint, "opens" bigint, "link_clicks" bigint, "unsubscribes" bigint, "replies" bigint, "bounces" bigint, "open_rate" numeric, "reply_rate" numeric, "click_rate" numeric, "unsubscribe_rate" numeric, "bounce_rate" numeric)
    LANGUAGE "plpgsql"
    AS $$
BEGIN
    RETURN QUERY
        WITH unique_events AS (
            SELECT DISTINCT ON (e.id, eae.type)
                e.id AS email_id,
                eae.type
            FROM
                emails e
            LEFT JOIN
                email_activity_events eae ON e.id = eae.email_id
            WHERE
                e.workspace_id = workspaceid
            AND
                eae.type IS NOT NULL
        )
        SELECT
            c.id AS campaign_id,
            c.name,
            c.status,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) AS emails_sent,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END), 0) AS scheduled,
            COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END), 0) AS opens,
            COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END), 0) AS link_clicks,
            COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END), 0) AS unsubscribes,
            COALESCE(SUM(CASE WHEN ue.type = 'Reply' THEN 1 ELSE 0 END), 0) AS replies,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END), 0) AS bounces,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS open_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Reply' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS reply_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS click_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS unsubscribe_rate,
            ROUND(
                COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS bounce_rate
        FROM
            campaigns c
        LEFT JOIN
            emails e ON e.campaign_id = c.id
        LEFT JOIN
            unique_events ue ON ue.email_id = e.id
        WHERE
            c.workspace_id = workspaceid
        GROUP BY
            c.id, c.name, c.status;
END;
$$;

ALTER FUNCTION "public"."get_campaign_list_with_stats"("workspaceid" "uuid") OWNER TO "postgres";

SET default_tablespace = '';

SET default_table_access_method = "heap";

CREATE TABLE IF NOT EXISTS "public"."apollo_contacts" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "apollo_id" "text",
    "apollo_organization_id" "text",
    "apollo_account_id" "text",
    "email" character varying(255) NOT NULL,
    "first_name" character varying(255),
    "last_name" character varying(255),
    "name" character varying(255),
    "linkedin_url" character varying(255),
    "title" character varying(255),
    "email_status" "public"."contact_email_status" DEFAULT 'verified'::"public"."contact_email_status",
    "photo_url" character varying(255),
    "twitter_url" character varying(255),
    "github_url" character varying(255),
    "facebook_url" character varying(255),
    "extrapolated_email_confidence" double precision,
    "headline" "text",
    "employment_history" "jsonb",
    "organization" "jsonb",
    "account" "jsonb",
    "departments" "text"[],
    "subdepartments" "text"[],
    "functions" "text"[],
    "seniority" "text",
    "state" character varying(255),
    "city" character varying(255),
    "country" character varying(255),
    "timezone" character varying(255),
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

ALTER TABLE "public"."apollo_contacts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."campaign_companies" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "campaign_id" "uuid" NOT NULL,
    "company_name" "text" NOT NULL,
    "company_url" character varying(255),
    "products" "jsonb",
    "buyer_personas" "jsonb",
    "job_titles" "text"[],
    "industries" "text"[],
    "company_sizes" "public"."company_sizes"[],
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "locations" "text"[],
    "keywords" "text"[],
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."campaign_companies" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."campaign_contacts" (
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "contact_id" "uuid" NOT NULL,
    "customer_fit_score" numeric,
    "campaign_id" "uuid" NOT NULL,
    "buyer_persona" "jsonb",
    "unsubscribed_at" timestamp with time zone,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."campaign_contacts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."campaign_seller_personas" (
    "campaign_id" "uuid" NOT NULL,
    "seller_persona_id" "uuid" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."campaign_seller_personas" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."campaign_videos" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "video_url" "text",
    "contact_id" "uuid" NOT NULL,
    "message_text" "text",
    "calendly_url" "text",
    "meeting_url" "text",
    "title" "text",
    "message_html" "text",
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."campaign_videos" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."campaigns" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "status" "public"."campaign_status" DEFAULT 'Planning'::"public"."campaign_status" NOT NULL,
    "name" character varying(255) NOT NULL,
    "url_submitted" character varying(255),
    "offer" "text" NOT NULL,
    "cta_text" "text" NOT NULL,
    "cta_url" character varying(255) NOT NULL,
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "lead_count" integer DEFAULT 1000 NOT NULL,
    "metadata" "json" DEFAULT '{}'::"json" NOT NULL,
    "recipient_timezone" "public"."campaign_recipient_timezone_setting" DEFAULT 'Automatic'::"public"."campaign_recipient_timezone_setting" NOT NULL,
    "pitch_video_url" character varying,
    "intro_video_url" character varying,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."campaigns" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."company_details" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "company_name" character varying(255) NOT NULL,
    "company_website" character varying(255) NOT NULL,
    "use_in_campaigns" boolean DEFAULT false,
    "company_description" "text",
    "offerings" "text",
    "competitive_advantage" "text",
    "competitors" "text"[],
    "buyers" "text"[],
    "users" "text"[],
    "industries" "text"[],
    "linkedin_url" character varying(255),
    "twitter_url" character varying(255),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL,
    "company_address" character varying(255)
);

ALTER TABLE "public"."company_details" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."contacts" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "company_id" "uuid",
    "apollo_id" "text",
    "apollo_organization_id" "text",
    "apollo_account_id" "text",
    "email" character varying(255) NOT NULL,
    "first_name" character varying(255),
    "last_name" character varying(255),
    "name" character varying(255),
    "title" character varying(255),
    "email_status" "public"."contact_email_status" DEFAULT 'verified'::"public"."contact_email_status",
    "company_name" "text",
    "linkedin_url" character varying(255),
    "twitter_url" character varying(255),
    "github_url" character varying(255),
    "facebook_url" character varying(255),
    "photo_url" character varying(255),
    "website_url" character varying(255),
    "phone_number" character varying(255),
    "extrapolated_email_confidence" double precision,
    "headline" "text",
    "employment_history" "jsonb",
    "organization" "jsonb",
    "account" "jsonb",
    "departments" "text"[],
    "subdepartments" "text"[],
    "functions" "text"[],
    "seniority" "text",
    "state" character varying(255),
    "city" character varying(255),
    "country" character varying(255),
    "timezone" character varying(255),
    "source" character varying(50),
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "unsubscribed_at" timestamp with time zone,
    "do_not_send_reason" "public"."contact_do_not_send_reason"
);

ALTER TABLE "public"."contacts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."email_activity_events" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "email_id" "uuid" NOT NULL,
    "type" "public"."email_activity_event" NOT NULL,
    "payload" "jsonb" NOT NULL,
    "timestamp" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT "now"()
);

ALTER TABLE "public"."email_activity_events" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."email_metrics" (
    "campaign_id" "uuid" NOT NULL,
    "date" "date" NOT NULL,
    "emails_sent" integer NOT NULL,
    "scheduled" integer NOT NULL,
    "opens" integer NOT NULL,
    "link_clicks" integer NOT NULL,
    "unsubscribes" integer NOT NULL,
    "replies" integer NOT NULL,
    "bounces" integer NOT NULL,
    "open_rate" numeric NOT NULL,
    "reply_rate" numeric NOT NULL,
    "click_rate" numeric NOT NULL,
    "unsubscribe_rate" numeric NOT NULL,
    "bounce_rate" numeric NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."email_metrics" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."email_responses" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "mailbox_id" "uuid" NOT NULL,
    "source" "text" NOT NULL,
    "message_id" "text" NOT NULL,
    "processed_at" timestamp with time zone,
    "date" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."email_responses" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."emails" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contact_id" "uuid",
    "campaign_id" "uuid",
    "mailbox_id" "uuid" NOT NULL,
    "parent_email_id" "uuid",
    "sequence_number" integer,
    "status" "public"."email_status" DEFAULT 'Scheduled'::"public"."email_status" NOT NULL,
    "error" "text",
    "response_type" "public"."email_response_type",
    "subject_psychology" "public"."email_psychology",
    "body_psychology" "public"."email_psychology",
    "source" "text",
    "headers" "jsonb",
    "from_email" "text" NOT NULL,
    "to_email" "text"[],
    "cc_email" "text"[],
    "bcc_email" "text"[],
    "has_attachments" boolean DEFAULT false NOT NULL,
    "reply_to" "text"[],
    "references" "text",
    "subject" "text",
    "body_text" "text",
    "body_html" "text",
    "message_id" "text",
    "subject_length" integer,
    "word_count" integer,
    "question_count" integer,
    "reading_level" integer,
    "positivity" double precision,
    "spam_word_count" integer,
    "date" timestamp with time zone,
    "send_at" timestamp with time zone,
    "sent_at" timestamp with time zone,
    "received_at" timestamp with time zone,
    "created_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp with time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."emails" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."error_messages" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "feature" character varying(255) NOT NULL,
    "error_message" "text" NOT NULL,
    "is_resolved" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."error_messages" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."hubspot_auth" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "user_email" "text" NOT NULL,
    "hub_id" character varying(255) NOT NULL,
    "app_id" character varying(255) NOT NULL,
    "refresh_token" "text" NOT NULL,
    "access_token" "text" NOT NULL,
    "hub_domain" "text" NOT NULL,
    "contact_fields" "jsonb",
    "linkedin_url_field" character varying(255),
    "status_field" character varying(255),
    "responded_field" character varying(255),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."hubspot_auth" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."hubspot_contact_lists" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "list_id" integer NOT NULL,
    "name" character varying(255) NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."hubspot_contact_lists" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."hubspot_contacts" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "contact_id" character varying(255) NOT NULL,
    "firstname" character varying(255),
    "lastname" character varying(255),
    "email" character varying(255),
    "phone" character varying(255),
    "company" character varying(255),
    "jobtitle" character varying(255),
    "address" character varying(255),
    "city" character varying(255),
    "state" character varying(255),
    "zip" character varying(255),
    "linkedin_url" character varying(255),
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "list_id" integer,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."hubspot_contacts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."hubspot_sync_log_details" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "sync_log_id" character varying(255) NOT NULL,
    "contact_id" character varying(255) NOT NULL,
    "status" character varying(255) NOT NULL,
    "exception_details" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."hubspot_sync_log_details" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."hubspot_sync_logs" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "sync_type" character varying(255) NOT NULL,
    "sync_entity" character varying(255) NOT NULL,
    "status" character varying(255) NOT NULL,
    "exception_details" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."hubspot_sync_logs" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."imported_contacts" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "list_id" "uuid" NOT NULL,
    "email" character varying(255) NOT NULL,
    "first_name" character varying(255),
    "last_name" character varying(255),
    "name" character varying(255),
    "company_name" character varying(255),
    "linkedin_url" character varying(255),
    "phone_number" character varying(255),
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."imported_contacts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."imported_domains" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "list_id" "uuid" NOT NULL,
    "name" character varying(255) NOT NULL,
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."imported_domains" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."invitations" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "token" character varying(255) NOT NULL,
    "workspace_id" "uuid" NOT NULL,
    "inviter_id" "uuid" NOT NULL,
    "email" character varying(255) NOT NULL,
    "created_at" timestamp without time zone DEFAULT "now"() NOT NULL,
    "expires_at" timestamp without time zone DEFAULT ("now"() + '7 days'::interval) NOT NULL,
    "accepted" boolean DEFAULT false NOT NULL,
    "role" "public"."workspace_role" NOT NULL
);

ALTER TABLE "public"."invitations" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."landing_page_info" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "email" "text" NOT NULL,
    "data" "jsonb",
    "url" character varying,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."landing_page_info" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."linkedin_accounts" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "linkedin_url" "text" NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."linkedin_accounts" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."lists" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "name" character varying(255) NOT NULL,
    "import_status" "public"."contact_list_import_status",
    "import_error" character varying(255),
    "type" "public"."list_type",
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."lists" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."mailbox_seller_personas" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "mailbox_id" "uuid" NOT NULL,
    "seller_persona_id" "uuid" NOT NULL,
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL
);

ALTER TABLE "public"."mailbox_seller_personas" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."mailboxes" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "email" "text" NOT NULL,
    "imap_host" "text" NOT NULL,
    "imap_port" integer NOT NULL,
    "imap_username" "text",
    "imap_password" "text",
    "smtp_host" "text" NOT NULL,
    "smtp_port" integer NOT NULL,
    "smtp_username" "text",
    "smtp_password" "text",
    "access_token" "text",
    "refresh_token" "text",
    "leadwarm_email_id" character varying,
    "provider" "public"."mailbox_provider" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "status" "public"."mailbox_status" DEFAULT 'Connected'::"public"."mailbox_status" NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."mailboxes" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."profiles" (
    "id" "uuid" NOT NULL,
    "customer_id" "text",
    "price_id" "text",
    "has_access" boolean,
    "first_name" "text",
    "last_name" "text",
    "signature" "text",
    "email" "text"
);

ALTER TABLE "public"."profiles" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."salesforce_auth" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "refresh_token" "text" NOT NULL,
    "access_token" "text" NOT NULL,
    "instance_url" "text" NOT NULL,
    "linkedin_url_field" character varying(255),
    "status_field" character varying(255),
    "responded_field" character varying(255),
    "standard_fields" "jsonb",
    "custom_fields" "jsonb",
    "fields_synced" boolean DEFAULT false,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "sf_user_id" character varying(255),
    "sf_user_type" character varying(255),
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."salesforce_auth" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."salesforce_campaign_members" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "campaign_member_id" character varying(255) NOT NULL,
    "campaign_id" character varying(255) NOT NULL,
    "lead_id" character varying(255),
    "contact_id" character varying(255),
    "account_id" character varying(255),
    "name" character varying(255),
    "status" character varying(255),
    "title" character varying(255),
    "email" character varying(255),
    "type" character varying(255),
    "description" "text",
    "linkedin_url" "text",
    "is_deleted" boolean,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."salesforce_campaign_members" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."salesforce_campaigns" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "campaign_id" character varying(255) NOT NULL,
    "name" character varying(255) NOT NULL,
    "status" character varying(255),
    "is_deleted" boolean,
    "is_active" boolean,
    "description" "text",
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."salesforce_campaigns" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."salesforce_sync_logs" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "sync_type" character varying(255) NOT NULL,
    "sync_entity" character varying(255) NOT NULL,
    "status" character varying(255) NOT NULL,
    "exception_details" "text" NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "last_refreshed_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."salesforce_sync_logs" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."seller_personas" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "name" "text" NOT NULL,
    "title" "text" NOT NULL,
    "owner_email" "text",
    "company_name" "text" NOT NULL,
    "company_url" "text" NOT NULL,
    "linkedin_url" "text",
    "photo_url" "text",
    "signature_html" "text",
    "email_psychology" "public"."email_psychology"[],
    "created_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "updated_at" timestamp without time zone DEFAULT CURRENT_TIMESTAMP NOT NULL,
    "responsibilities" "text"[],
    "goals" "text"[],
    "signature_text" "text",
    "company_phone_number" "text",
    "meeting_url" "text",
    "product_description" "text",
    "tone" "text",
    "workspace_id" "uuid" NOT NULL
);

ALTER TABLE "public"."seller_personas" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."user_app_access_permissions" (
    "id" "uuid" DEFAULT "gen_random_uuid"() NOT NULL,
    "created_at" timestamp with time zone DEFAULT "now"() NOT NULL,
    "email" character varying NOT NULL,
    "allow_app_access" boolean DEFAULT false NOT NULL
);

ALTER TABLE "public"."user_app_access_permissions" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."workspace_users" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "workspace_id" "uuid" NOT NULL,
    "user_id" "uuid" NOT NULL,
    "role" "public"."workspace_role" NOT NULL,
    "created_at" timestamp without time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp without time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."workspace_users" OWNER TO "postgres";

CREATE TABLE IF NOT EXISTS "public"."workspaces" (
    "id" "uuid" DEFAULT "extensions"."uuid_generate_v4"() NOT NULL,
    "name" character varying(255) NOT NULL,
    "owner_id" "uuid" NOT NULL,
    "created_at" timestamp without time zone DEFAULT "now"() NOT NULL,
    "updated_at" timestamp without time zone DEFAULT "now"() NOT NULL
);

ALTER TABLE "public"."workspaces" OWNER TO "postgres";

ALTER TABLE ONLY "public"."email_activity_events"
    ADD CONSTRAINT "activity_events_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."apollo_contacts"
    ADD CONSTRAINT "apollo_contacts_apollo_id_key" UNIQUE ("apollo_id");

ALTER TABLE ONLY "public"."apollo_contacts"
    ADD CONSTRAINT "apollo_contacts_email_key" UNIQUE ("email");

ALTER TABLE ONLY "public"."apollo_contacts"
    ADD CONSTRAINT "apollo_contacts_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."seller_personas"
    ADD CONSTRAINT "campaign_seller_personas_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."campaign_seller_personas"
    ADD CONSTRAINT "campaign_seller_personas_pkey1" PRIMARY KEY ("campaign_id", "seller_persona_id");

ALTER TABLE ONLY "public"."campaign_videos"
    ADD CONSTRAINT "campaign_videos_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."campaigns"
    ADD CONSTRAINT "campaigns_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."campaign_companies"
    ADD CONSTRAINT "companies_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."company_details"
    ADD CONSTRAINT "company_details_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."contacts"
    ADD CONSTRAINT "contacts_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."email_responses"
    ADD CONSTRAINT "email_responses_message_id_key" UNIQUE ("message_id");

ALTER TABLE ONLY "public"."email_responses"
    ADD CONSTRAINT "email_responses_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_message_id_key" UNIQUE ("message_id");

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."error_messages"
    ADD CONSTRAINT "error_messages_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."hubspot_auth"
    ADD CONSTRAINT "hubspot_auth_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."hubspot_contact_lists"
    ADD CONSTRAINT "hubspot_contact_lists_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."hubspot_contacts"
    ADD CONSTRAINT "hubspot_contacts_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."hubspot_sync_log_details"
    ADD CONSTRAINT "hubspot_sync_log_details_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."hubspot_sync_logs"
    ADD CONSTRAINT "hubspot_sync_logs_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."imported_contacts"
    ADD CONSTRAINT "imported_contacts_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."imported_domains"
    ADD CONSTRAINT "imported_domains_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."invitations"
    ADD CONSTRAINT "invitations_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."invitations"
    ADD CONSTRAINT "invitations_token_key" UNIQUE ("token");

ALTER TABLE ONLY "public"."landing_page_info"
    ADD CONSTRAINT "landing_page_info_email_key" UNIQUE ("email");

ALTER TABLE ONLY "public"."landing_page_info"
    ADD CONSTRAINT "landing_page_info_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."linkedin_accounts"
    ADD CONSTRAINT "linkedin_accounts_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."lists"
    ADD CONSTRAINT "lists_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."mailbox_seller_personas"
    ADD CONSTRAINT "mailbox_seller_personas_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."mailboxes"
    ADD CONSTRAINT "mailboxes_email_key" UNIQUE ("email");

ALTER TABLE ONLY "public"."mailboxes"
    ADD CONSTRAINT "mailboxes_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."salesforce_auth"
    ADD CONSTRAINT "salesforce_auth_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."salesforce_campaign_members"
    ADD CONSTRAINT "salesforce_campaign_members_campaign_member_id_key" UNIQUE ("campaign_member_id");

ALTER TABLE ONLY "public"."salesforce_campaign_members"
    ADD CONSTRAINT "salesforce_campaign_members_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."salesforce_campaigns"
    ADD CONSTRAINT "salesforce_campaigns_campaign_id_key" UNIQUE ("campaign_id");

ALTER TABLE ONLY "public"."salesforce_campaigns"
    ADD CONSTRAINT "salesforce_campaigns_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."salesforce_sync_logs"
    ADD CONSTRAINT "salesforce_sync_logs_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."user_app_access_permissions"
    ADD CONSTRAINT "user_app_access_permissions_email_key" UNIQUE ("email");

ALTER TABLE ONLY "public"."user_app_access_permissions"
    ADD CONSTRAINT "user_app_access_permissions_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."workspace_users"
    ADD CONSTRAINT "workspace_users_pkey" PRIMARY KEY ("id");

ALTER TABLE ONLY "public"."workspace_users"
    ADD CONSTRAINT "workspace_users_workspace_id_user_id_key" UNIQUE ("workspace_id", "user_id");

ALTER TABLE ONLY "public"."workspaces"
    ADD CONSTRAINT "workspaces_pkey" PRIMARY KEY ("id");

CREATE UNIQUE INDEX "campaign_contacts_contact_id_IDX" ON "public"."campaign_contacts" USING "btree" ("contact_id", "campaign_id");

CREATE UNIQUE INDEX "contacts_email_key" ON "public"."contacts" USING "btree" ("email");

ALTER TABLE ONLY "public"."email_activity_events"
    ADD CONSTRAINT "activity_events_email_id_fkey" FOREIGN KEY ("email_id") REFERENCES "public"."emails"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_companies"
    ADD CONSTRAINT "campaign_companies_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."campaign_contacts"
    ADD CONSTRAINT "campaign_contacts_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_contacts"
    ADD CONSTRAINT "campaign_contacts_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_contacts"
    ADD CONSTRAINT "campaign_contacts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."campaign_seller_personas"
    ADD CONSTRAINT "campaign_seller_personas_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_seller_personas"
    ADD CONSTRAINT "campaign_seller_personas_seller_persona_id_fkey" FOREIGN KEY ("seller_persona_id") REFERENCES "public"."seller_personas"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_videos"
    ADD CONSTRAINT "campaign_videos_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."campaign_videos"
    ADD CONSTRAINT "campaign_videos_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."campaigns"
    ADD CONSTRAINT "campaigns_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."campaign_companies"
    ADD CONSTRAINT "companies_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."company_details"
    ADD CONSTRAINT "company_details_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."contacts"
    ADD CONSTRAINT "contacts_company_id_fkey" FOREIGN KEY ("company_id") REFERENCES "public"."campaign_companies"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."email_metrics"
    ADD CONSTRAINT "email_metrics_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."email_responses"
    ADD CONSTRAINT "email_responses_mailbox_id_fkey" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailboxes"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."email_responses"
    ADD CONSTRAINT "email_responses_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "public"."campaigns"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_contact_id_fkey" FOREIGN KEY ("contact_id") REFERENCES "public"."contacts"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_mailbox_id_fkey" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailboxes"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_parent_email_id_fkey" FOREIGN KEY ("parent_email_id") REFERENCES "public"."emails"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."emails"
    ADD CONSTRAINT "emails_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."error_messages"
    ADD CONSTRAINT "error_messages_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."hubspot_auth"
    ADD CONSTRAINT "hubspot_auth_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."hubspot_contact_lists"
    ADD CONSTRAINT "hubspot_contact_lists_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."hubspot_contacts"
    ADD CONSTRAINT "hubspot_contacts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."hubspot_sync_log_details"
    ADD CONSTRAINT "hubspot_sync_log_details_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."hubspot_sync_logs"
    ADD CONSTRAINT "hubspot_sync_logs_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."imported_contacts"
    ADD CONSTRAINT "imported_contacts_list_id_fkey" FOREIGN KEY ("list_id") REFERENCES "public"."lists"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."imported_contacts"
    ADD CONSTRAINT "imported_contacts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."imported_domains"
    ADD CONSTRAINT "imported_domains_list_id_fkey" FOREIGN KEY ("list_id") REFERENCES "public"."lists"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."imported_domains"
    ADD CONSTRAINT "imported_domains_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."invitations"
    ADD CONSTRAINT "invitations_inviter_id_fkey" FOREIGN KEY ("inviter_id") REFERENCES "auth"."users"("id") ON DELETE SET NULL;

ALTER TABLE ONLY "public"."invitations"
    ADD CONSTRAINT "invitations_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."linkedin_accounts"
    ADD CONSTRAINT "linkedin_accounts_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."lists"
    ADD CONSTRAINT "lists_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."mailbox_seller_personas"
    ADD CONSTRAINT "mailbox_seller_personas_mailbox_id_fkey" FOREIGN KEY ("mailbox_id") REFERENCES "public"."mailboxes"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."mailbox_seller_personas"
    ADD CONSTRAINT "mailbox_seller_personas_seller_persona_id_fkey" FOREIGN KEY ("seller_persona_id") REFERENCES "public"."seller_personas"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."mailboxes"
    ADD CONSTRAINT "mailboxes_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."profiles"
    ADD CONSTRAINT "profiles_id_fkey" FOREIGN KEY ("id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."salesforce_auth"
    ADD CONSTRAINT "salesforce_auth_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."salesforce_campaign_members"
    ADD CONSTRAINT "salesforce_campaign_members_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."salesforce_campaigns"
    ADD CONSTRAINT "salesforce_campaigns_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."salesforce_sync_logs"
    ADD CONSTRAINT "salesforce_sync_logs_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."seller_personas"
    ADD CONSTRAINT "seller_personas_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id");

ALTER TABLE ONLY "public"."workspace_users"
    ADD CONSTRAINT "workspace_users_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."workspace_users"
    ADD CONSTRAINT "workspace_users_workspace_id_fkey" FOREIGN KEY ("workspace_id") REFERENCES "public"."workspaces"("id") ON DELETE CASCADE;

ALTER TABLE ONLY "public"."workspaces"
    ADD CONSTRAINT "workspaces_owner_id_fkey" FOREIGN KEY ("owner_id") REFERENCES "auth"."users"("id") ON DELETE CASCADE;

CREATE OR REPLACE FUNCTION "public"."current_workspace_id"() RETURNS "text"
    LANGUAGE "sql" STABLE
    AS $$
  select 
   nullif(
       ((current_setting('request.jwt.claims')::jsonb ->> 'app_metadata')::jsonb ->> 'current_workspace_id'),
     ''
     )::text
$$;

ALTER FUNCTION "public"."current_workspace_id"() OWNER TO "postgres";

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."campaign_companies" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."campaigns" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."email_metrics" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."email_responses" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."emails" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."error_messages" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."hubspot_auth" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."hubspot_contact_lists" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."hubspot_contacts" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."hubspot_sync_log_details" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."hubspot_sync_logs" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."imported_contacts" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."imported_domains" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."lists" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."mailboxes" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."salesforce_auth" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."salesforce_campaign_members" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."salesforce_campaigns" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable delete for users based on workspace_id" ON "public"."salesforce_sync_logs" FOR DELETE USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable insert for authenticated users only" ON "public"."campaign_companies" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."campaigns" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."email_metrics" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."email_responses" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."emails" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."error_messages" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."hubspot_auth" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."hubspot_contact_lists" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."hubspot_contacts" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."hubspot_sync_log_details" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."hubspot_sync_logs" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."imported_contacts" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."imported_domains" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."lists" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."mailboxes" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."salesforce_auth" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."salesforce_campaign_members" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."salesforce_campaigns" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."salesforce_sync_logs" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable insert for authenticated users only" ON "public"."seller_personas" FOR INSERT TO "authenticated" WITH CHECK (true);

CREATE POLICY "Enable read for users' own items only" ON "public"."campaign_companies" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."campaigns" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."email_metrics" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."email_responses" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."emails" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."error_messages" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."hubspot_auth" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."hubspot_contact_lists" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."hubspot_contacts" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."hubspot_sync_log_details" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."hubspot_sync_logs" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."imported_contacts" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."imported_domains" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."lists" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."mailboxes" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."salesforce_auth" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."salesforce_campaign_members" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."salesforce_campaigns" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."salesforce_sync_logs" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable read for users' own items only" ON "public"."seller_personas" FOR SELECT USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable select for user's workspaces" ON "public"."workspaces" TO "authenticated" USING ((EXISTS ( SELECT 1
   FROM "public"."workspace_users" "wu"
  WHERE (("wu"."workspace_id" = "workspaces"."id") AND ("wu"."user_id" = "auth"."uid"())))));

CREATE POLICY "Enable select for users based on workspace_id" ON "public"."workspace_users" USING ((( SELECT "auth"."uid"() AS "uid") = "user_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."campaigns" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."email_metrics" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."hubspot_auth" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."hubspot_contact_lists" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."hubspot_contacts" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."hubspot_sync_log_details" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."hubspot_sync_logs" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."imported_contacts" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."imported_domains" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."lists" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."mailboxes" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."salesforce_auth" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."salesforce_sync_logs" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

CREATE POLICY "Enable update only for the authenticated user" ON "public"."seller_personas" FOR UPDATE TO "authenticated" USING ((( SELECT ("public"."current_workspace_id"())::"uuid" AS "current_workspace_id") = "workspace_id"));

ALTER TABLE "public"."apollo_contacts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."campaign_companies" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."campaign_contacts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."campaign_seller_personas" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."campaign_videos" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."campaigns" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."company_details" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."contacts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."email_activity_events" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."email_metrics" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."email_responses" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."emails" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."error_messages" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."hubspot_contact_lists" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."hubspot_contacts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."hubspot_sync_log_details" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."hubspot_sync_logs" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."imported_contacts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."imported_domains" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."invitations" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."landing_page_info" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."linkedin_accounts" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."lists" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."mailbox_seller_personas" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."mailboxes" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."profiles" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."salesforce_auth" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."salesforce_campaign_members" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."salesforce_campaigns" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."salesforce_sync_logs" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."seller_personas" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."user_app_access_permissions" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."workspace_users" ENABLE ROW LEVEL SECURITY;

ALTER TABLE "public"."workspaces" ENABLE ROW LEVEL SECURITY;

ALTER PUBLICATION "supabase_realtime" OWNER TO "postgres";

GRANT USAGE ON SCHEMA "public" TO "postgres";
GRANT USAGE ON SCHEMA "public" TO "anon";
GRANT USAGE ON SCHEMA "public" TO "authenticated";
GRANT USAGE ON SCHEMA "public" TO "service_role";

GRANT ALL ON FUNCTION "public"."check_user_can_access_app"() TO "anon";
GRANT ALL ON FUNCTION "public"."check_user_can_access_app"() TO "authenticated";
GRANT ALL ON FUNCTION "public"."check_user_can_access_app"() TO "service_role";

GRANT ALL ON FUNCTION "public"."exec_query"("query" "text") TO "anon";
GRANT ALL ON FUNCTION "public"."exec_query"("query" "text") TO "authenticated";
GRANT ALL ON FUNCTION "public"."exec_query"("query" "text") TO "service_role";

GRANT ALL ON FUNCTION "public"."get_campaign_list_with_stats"("workspaceid" "uuid") TO "anon";
GRANT ALL ON FUNCTION "public"."get_campaign_list_with_stats"("workspaceid" "uuid") TO "authenticated";
GRANT ALL ON FUNCTION "public"."get_campaign_list_with_stats"("workspaceid" "uuid") TO "service_role";

GRANT ALL ON TABLE "public"."apollo_contacts" TO "anon";
GRANT ALL ON TABLE "public"."apollo_contacts" TO "authenticated";
GRANT ALL ON TABLE "public"."apollo_contacts" TO "service_role";

GRANT ALL ON TABLE "public"."campaign_companies" TO "anon";
GRANT ALL ON TABLE "public"."campaign_companies" TO "authenticated";
GRANT ALL ON TABLE "public"."campaign_companies" TO "service_role";

GRANT ALL ON TABLE "public"."campaign_contacts" TO "anon";
GRANT ALL ON TABLE "public"."campaign_contacts" TO "authenticated";
GRANT ALL ON TABLE "public"."campaign_contacts" TO "service_role";

GRANT ALL ON TABLE "public"."campaign_seller_personas" TO "anon";
GRANT ALL ON TABLE "public"."campaign_seller_personas" TO "authenticated";
GRANT ALL ON TABLE "public"."campaign_seller_personas" TO "service_role";

GRANT ALL ON TABLE "public"."campaign_videos" TO "anon";
GRANT ALL ON TABLE "public"."campaign_videos" TO "authenticated";
GRANT ALL ON TABLE "public"."campaign_videos" TO "service_role";

GRANT ALL ON TABLE "public"."campaigns" TO "anon";
GRANT ALL ON TABLE "public"."campaigns" TO "authenticated";
GRANT ALL ON TABLE "public"."campaigns" TO "service_role";

GRANT ALL ON TABLE "public"."company_details" TO "anon";
GRANT ALL ON TABLE "public"."company_details" TO "authenticated";
GRANT ALL ON TABLE "public"."company_details" TO "service_role";

GRANT ALL ON TABLE "public"."contacts" TO "anon";
GRANT ALL ON TABLE "public"."contacts" TO "authenticated";
GRANT ALL ON TABLE "public"."contacts" TO "service_role";

GRANT ALL ON TABLE "public"."email_activity_events" TO "anon";
GRANT ALL ON TABLE "public"."email_activity_events" TO "authenticated";
GRANT ALL ON TABLE "public"."email_activity_events" TO "service_role";

GRANT ALL ON TABLE "public"."email_metrics" TO "anon";
GRANT ALL ON TABLE "public"."email_metrics" TO "authenticated";
GRANT ALL ON TABLE "public"."email_metrics" TO "service_role";

GRANT ALL ON TABLE "public"."email_responses" TO "anon";
GRANT ALL ON TABLE "public"."email_responses" TO "authenticated";
GRANT ALL ON TABLE "public"."email_responses" TO "service_role";

GRANT ALL ON TABLE "public"."emails" TO "anon";
GRANT ALL ON TABLE "public"."emails" TO "authenticated";
GRANT ALL ON TABLE "public"."emails" TO "service_role";

GRANT ALL ON TABLE "public"."error_messages" TO "anon";
GRANT ALL ON TABLE "public"."error_messages" TO "authenticated";
GRANT ALL ON TABLE "public"."error_messages" TO "service_role";

GRANT ALL ON TABLE "public"."hubspot_auth" TO "anon";
GRANT ALL ON TABLE "public"."hubspot_auth" TO "authenticated";
GRANT ALL ON TABLE "public"."hubspot_auth" TO "service_role";

GRANT ALL ON TABLE "public"."hubspot_contact_lists" TO "anon";
GRANT ALL ON TABLE "public"."hubspot_contact_lists" TO "authenticated";
GRANT ALL ON TABLE "public"."hubspot_contact_lists" TO "service_role";

GRANT ALL ON TABLE "public"."hubspot_contacts" TO "anon";
GRANT ALL ON TABLE "public"."hubspot_contacts" TO "authenticated";
GRANT ALL ON TABLE "public"."hubspot_contacts" TO "service_role";

GRANT ALL ON TABLE "public"."hubspot_sync_log_details" TO "anon";
GRANT ALL ON TABLE "public"."hubspot_sync_log_details" TO "authenticated";
GRANT ALL ON TABLE "public"."hubspot_sync_log_details" TO "service_role";

GRANT ALL ON TABLE "public"."hubspot_sync_logs" TO "anon";
GRANT ALL ON TABLE "public"."hubspot_sync_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."hubspot_sync_logs" TO "service_role";

GRANT ALL ON TABLE "public"."imported_contacts" TO "anon";
GRANT ALL ON TABLE "public"."imported_contacts" TO "authenticated";
GRANT ALL ON TABLE "public"."imported_contacts" TO "service_role";

GRANT ALL ON TABLE "public"."imported_domains" TO "anon";
GRANT ALL ON TABLE "public"."imported_domains" TO "authenticated";
GRANT ALL ON TABLE "public"."imported_domains" TO "service_role";

GRANT ALL ON TABLE "public"."invitations" TO "anon";
GRANT ALL ON TABLE "public"."invitations" TO "authenticated";
GRANT ALL ON TABLE "public"."invitations" TO "service_role";

GRANT ALL ON TABLE "public"."landing_page_info" TO "anon";
GRANT ALL ON TABLE "public"."landing_page_info" TO "authenticated";
GRANT ALL ON TABLE "public"."landing_page_info" TO "service_role";

GRANT ALL ON TABLE "public"."linkedin_accounts" TO "anon";
GRANT ALL ON TABLE "public"."linkedin_accounts" TO "authenticated";
GRANT ALL ON TABLE "public"."linkedin_accounts" TO "service_role";

GRANT ALL ON TABLE "public"."lists" TO "anon";
GRANT ALL ON TABLE "public"."lists" TO "authenticated";
GRANT ALL ON TABLE "public"."lists" TO "service_role";

GRANT ALL ON TABLE "public"."mailbox_seller_personas" TO "anon";
GRANT ALL ON TABLE "public"."mailbox_seller_personas" TO "authenticated";
GRANT ALL ON TABLE "public"."mailbox_seller_personas" TO "service_role";

GRANT ALL ON TABLE "public"."mailboxes" TO "anon";
GRANT ALL ON TABLE "public"."mailboxes" TO "authenticated";
GRANT ALL ON TABLE "public"."mailboxes" TO "service_role";

GRANT ALL ON TABLE "public"."profiles" TO "anon";
GRANT ALL ON TABLE "public"."profiles" TO "authenticated";
GRANT ALL ON TABLE "public"."profiles" TO "service_role";

GRANT ALL ON TABLE "public"."salesforce_auth" TO "anon";
GRANT ALL ON TABLE "public"."salesforce_auth" TO "authenticated";
GRANT ALL ON TABLE "public"."salesforce_auth" TO "service_role";

GRANT ALL ON TABLE "public"."salesforce_campaign_members" TO "anon";
GRANT ALL ON TABLE "public"."salesforce_campaign_members" TO "authenticated";
GRANT ALL ON TABLE "public"."salesforce_campaign_members" TO "service_role";

GRANT ALL ON TABLE "public"."salesforce_campaigns" TO "anon";
GRANT ALL ON TABLE "public"."salesforce_campaigns" TO "authenticated";
GRANT ALL ON TABLE "public"."salesforce_campaigns" TO "service_role";

GRANT ALL ON TABLE "public"."salesforce_sync_logs" TO "anon";
GRANT ALL ON TABLE "public"."salesforce_sync_logs" TO "authenticated";
GRANT ALL ON TABLE "public"."salesforce_sync_logs" TO "service_role";

GRANT ALL ON TABLE "public"."seller_personas" TO "anon";
GRANT ALL ON TABLE "public"."seller_personas" TO "authenticated";
GRANT ALL ON TABLE "public"."seller_personas" TO "service_role";

GRANT ALL ON TABLE "public"."user_app_access_permissions" TO "anon";
GRANT ALL ON TABLE "public"."user_app_access_permissions" TO "authenticated";
GRANT ALL ON TABLE "public"."user_app_access_permissions" TO "service_role";

GRANT ALL ON TABLE "public"."workspace_users" TO "anon";
GRANT ALL ON TABLE "public"."workspace_users" TO "authenticated";
GRANT ALL ON TABLE "public"."workspace_users" TO "service_role";

GRANT ALL ON TABLE "public"."workspaces" TO "anon";
GRANT ALL ON TABLE "public"."workspaces" TO "authenticated";
GRANT ALL ON TABLE "public"."workspaces" TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON SEQUENCES  TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON FUNCTIONS  TO "service_role";

ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "postgres";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "anon";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "authenticated";
ALTER DEFAULT PRIVILEGES FOR ROLE "postgres" IN SCHEMA "public" GRANT ALL ON TABLES  TO "service_role";

RESET ALL;

--
-- Dumped schema changes for auth and storage
--

CREATE OR REPLACE TRIGGER "check_user_can_access_app" BEFORE INSERT ON "auth"."users" FOR EACH ROW EXECUTE FUNCTION "public"."check_user_can_access_app"();

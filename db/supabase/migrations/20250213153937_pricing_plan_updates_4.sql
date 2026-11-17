create type "public"."third_party_service" as enum ('Apollo', 'Perplexity');

create type "public"."third_party_service_endpoint" as enum ('search_people', 'search_organizations', 'enrich_people', 'perplexity_search');

revoke delete on table "public"."campaigns_apollo_usage" from "anon";

revoke insert on table "public"."campaigns_apollo_usage" from "anon";

revoke references on table "public"."campaigns_apollo_usage" from "anon";

revoke select on table "public"."campaigns_apollo_usage" from "anon";

revoke trigger on table "public"."campaigns_apollo_usage" from "anon";

revoke truncate on table "public"."campaigns_apollo_usage" from "anon";

revoke update on table "public"."campaigns_apollo_usage" from "anon";

revoke delete on table "public"."campaigns_apollo_usage" from "authenticated";

revoke insert on table "public"."campaigns_apollo_usage" from "authenticated";

revoke references on table "public"."campaigns_apollo_usage" from "authenticated";

revoke select on table "public"."campaigns_apollo_usage" from "authenticated";

revoke trigger on table "public"."campaigns_apollo_usage" from "authenticated";

revoke truncate on table "public"."campaigns_apollo_usage" from "authenticated";

revoke update on table "public"."campaigns_apollo_usage" from "authenticated";

revoke delete on table "public"."campaigns_apollo_usage" from "service_role";

revoke insert on table "public"."campaigns_apollo_usage" from "service_role";

revoke references on table "public"."campaigns_apollo_usage" from "service_role";

revoke select on table "public"."campaigns_apollo_usage" from "service_role";

revoke trigger on table "public"."campaigns_apollo_usage" from "service_role";

revoke truncate on table "public"."campaigns_apollo_usage" from "service_role";

revoke update on table "public"."campaigns_apollo_usage" from "service_role";

alter table "public"."campaigns_apollo_usage" drop constraint "campaigns_apollo_usage_campaign_id_fkey";

alter table "public"."campaigns_apollo_usage" drop constraint "campaigns_apollo_usage_campaign_id_key";

alter table "public"."campaigns_apollo_usage" drop constraint "campaigns_apollo_usage_pkey";

drop index if exists "public"."campaigns_apollo_usage_campaign_id_key";

drop index if exists "public"."campaigns_apollo_usage_pkey";

drop table "public"."campaigns_apollo_usage";

create table "public"."third_party_service_usages" (
    "id" uuid not null default gen_random_uuid(),
    "created_at" timestamp with time zone not null default now(),
    "campaign_id" uuid not null,
    "timestamp" timestamp with time zone not null,
    "endpoint" third_party_service_endpoint not null,
    "service" third_party_service not null,
    "call_count" integer not null
);


alter table "public"."third_party_service_usages" enable row level security;

alter table "public"."pricing_plans" rename column "campaign_limit" to "campaign_credits";

alter table "public"."pricing_plans" rename column "email_limit" to "email_credits";

alter table "public"."pricing_plans" rename column "no_of_people" to "seat_credits";

alter table "public"."pricing_plans" rename column "sequence_limit" to "sequence_credits";

alter table "public"."pricing_plans" rename column "workspaces_limit" to "workspace_credits";

alter table "public"."pricing_plans" add column "customer_fit_credits" integer not null default 0;

alter table "public"."pricing_plans" add column "lead_enrich_credits" integer not null default 0;

alter table "public"."pricing_plans" add column "lead_search_credits" integer not null default 0;

alter table "public"."pricing_plans" add column "video_credits" integer not null default 0;

alter table "public"."subscription_credits" rename column "total_campaign_credits" to "campaign_credits";

alter table "public"."subscription_credits" rename column "total_email_credits" to "email_credits";

alter table "public"."subscription_credits" rename column "total_sequence_credits" to "sequence_credits";

alter table "public"."subscription_credits" add column "customer_fit_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "expires_at" timestamp with time zone not null default now() + interval '1 month';

alter table "public"."subscription_credits" add column "lead_enrich_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "lead_search_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "video_credits" integer not null default 0;

alter table "public"."subscription_credits" alter column "created_at" set data type timestamp with time zone using "created_at"::timestamp with time zone;

alter table "public"."subscription_credits" alter column "updated_at" set data type timestamp with time zone using "updated_at"::timestamp with time zone;

alter table "public"."subscriptions" drop column "stripe_customer_id";

CREATE UNIQUE INDEX "subscriptions_stripe_subscription_id_IDX" ON public.subscriptions USING btree (stripe_subscription_id);

CREATE UNIQUE INDEX campaigns_apollo_usage_pkey ON public.third_party_service_usages USING btree (id);

alter table "public"."third_party_service_usages" add constraint "campaigns_apollo_usage_pkey" PRIMARY KEY using index "campaigns_apollo_usage_pkey";

alter table "public"."third_party_service_usages" add constraint "campaigns_apollo_usage_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."third_party_service_usages" validate constraint "campaigns_apollo_usage_campaign_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.check_user_can_access_app()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE 
    workspace_id UUID;
    free_plan_pricing_plan_id UUID;
    new_subscription_id UUID;  -- Variable to store the new subscription id
    _campaign_credits integer;
    _email_credits integer;
    _sequence_credits integer;
    _customer_fit_credits integer;
    _lead_enrich_credits integer;
    _lead_search_credits integer;
    _video_credits integer;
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
            -- Log access check result
            RAISE NOTICE 'User % has access to the app', NEW.email;

            -- Check if the user already has a workspace
            SELECT id INTO workspace_id FROM public.workspaces WHERE owner_id = NEW.id;

            -- If no workspace exists, create one
            IF workspace_id IS NULL THEN
                -- Log before changing session_replication_role
                RAISE NOTICE 'Creating new workspace for user %', NEW.id;
                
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
                
                -- Select the Free Plan pricing plan ID
                SELECT id
                INTO free_plan_pricing_plan_id
                FROM public.pricing_plans
                WHERE plan_name = 'Free Plan';

                -- Throw an error if no plan_id is found
                IF free_plan_pricing_plan_id IS NULL THEN
                    RAISE EXCEPTION 'No Free Plan pricing plan found';
                END IF;
                
                -- Create an entry in the subscription table using the Free Plan pricing plan ID
                INSERT INTO public.subscriptions (
                    plan_id, end_date,
                    renewal_date, renewal_period, start_date, status,
                    threshold, topup_amount, is_default
                ) VALUES (
                    free_plan_pricing_plan_id, -- using the selected Free Plan pricing plan ID
                    NOW() + INTERVAL '1 month', -- or your desired value for end_date
                    NOW() + INTERVAL '1 month', -- or your desired value for renewal_date
                    'monthly', -- assuming monthly renewal
                    NOW(), -- start_date
                    'active', -- default status
                    90,
                    0,
                    true
                ) RETURNING id INTO new_subscription_id;  -- Capture the subscription_id

                SELECT campaign_credits, email_credits, sequence_credits, customer_fit_credits, lead_enrich_credits, lead_search_credits, video_credits
                INTO _campaign_credits, _email_credits, _sequence_credits, _customer_fit_credits, _lead_enrich_credits, _lead_search_credits, _video_credits
                FROM public.pricing_plans
                WHERE id = free_plan_pricing_plan_id;

                INSERT INTO public.subscription_credits (
                  subscription_id,
                  campaign_credits,
                  email_credits,
                  sequence_credits,
                  customer_fit_credits,
                  lead_enrich_credits,
                  lead_search_credits,
                  video_credits
                ) VALUES (
                  new_subscription_id,
                  _campaign_credits,
                  _email_credits,
                  _sequence_credits,
                  _customer_fit_credits,
                  _lead_enrich_credits,
                  _lead_search_credits,
                  _video_credits
                );

                 -- Update the workspace and add new_subscription_id to subscription_id column
                UPDATE public.workspaces
                SET subscription_id = new_subscription_id
                WHERE id = workspace_id;
               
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

END;$function$
;

grant delete on table "public"."third_party_service_usages" to "anon";

grant insert on table "public"."third_party_service_usages" to "anon";

grant references on table "public"."third_party_service_usages" to "anon";

grant select on table "public"."third_party_service_usages" to "anon";

grant trigger on table "public"."third_party_service_usages" to "anon";

grant truncate on table "public"."third_party_service_usages" to "anon";

grant update on table "public"."third_party_service_usages" to "anon";

grant delete on table "public"."third_party_service_usages" to "authenticated";

grant insert on table "public"."third_party_service_usages" to "authenticated";

grant references on table "public"."third_party_service_usages" to "authenticated";

grant select on table "public"."third_party_service_usages" to "authenticated";

grant trigger on table "public"."third_party_service_usages" to "authenticated";

grant truncate on table "public"."third_party_service_usages" to "authenticated";

grant update on table "public"."third_party_service_usages" to "authenticated";

grant delete on table "public"."third_party_service_usages" to "service_role";

grant insert on table "public"."third_party_service_usages" to "service_role";

grant references on table "public"."third_party_service_usages" to "service_role";

grant select on table "public"."third_party_service_usages" to "service_role";

grant trigger on table "public"."third_party_service_usages" to "service_role";

grant truncate on table "public"."third_party_service_usages" to "service_role";

grant update on table "public"."third_party_service_usages" to "service_role";

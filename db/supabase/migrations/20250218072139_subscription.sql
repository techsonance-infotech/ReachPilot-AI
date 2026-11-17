revoke delete on table "public"."subscription_credit_logs" from "anon";

revoke insert on table "public"."subscription_credit_logs" from "anon";

revoke references on table "public"."subscription_credit_logs" from "anon";

revoke select on table "public"."subscription_credit_logs" from "anon";

revoke trigger on table "public"."subscription_credit_logs" from "anon";

revoke truncate on table "public"."subscription_credit_logs" from "anon";

revoke update on table "public"."subscription_credit_logs" from "anon";

revoke delete on table "public"."subscription_credit_logs" from "authenticated";

revoke insert on table "public"."subscription_credit_logs" from "authenticated";

revoke references on table "public"."subscription_credit_logs" from "authenticated";

revoke select on table "public"."subscription_credit_logs" from "authenticated";

revoke trigger on table "public"."subscription_credit_logs" from "authenticated";

revoke truncate on table "public"."subscription_credit_logs" from "authenticated";

revoke update on table "public"."subscription_credit_logs" from "authenticated";

revoke delete on table "public"."subscription_credit_logs" from "service_role";

revoke insert on table "public"."subscription_credit_logs" from "service_role";

revoke references on table "public"."subscription_credit_logs" from "service_role";

revoke select on table "public"."subscription_credit_logs" from "service_role";

revoke trigger on table "public"."subscription_credit_logs" from "service_role";

revoke truncate on table "public"."subscription_credit_logs" from "service_role";

revoke update on table "public"."subscription_credit_logs" from "service_role";

alter table "public"."subscription_credit_logs" drop constraint "subscription_credit_logs_subscription_id_fkey";

alter table "public"."subscription_credit_logs" drop constraint "subscription_credit_logs_pkey";

drop index if exists "public"."subscription_credit_logs_pkey";

drop table "public"."subscription_credit_logs";

alter table "public"."pricing_plans" rename column "lead_enrich_credits" to "lead_enrichment_credits";

alter table "public"."pricing_plans" drop column "sequence_credits";

alter table "public"."pricing_plans" add column "email_warmup_credits" integer not null default 0;

alter table "public"."subscription_credit_products" add column "internal_name" character varying not null;

alter table "public"."subscription_credits" rename column "lead_enrich_credits" to "lead_enrichment_credits";

alter table "public"."subscription_credits" drop column "sequence_credits";

alter table "public"."subscription_credits" add column "email_warmup_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "seat_credits" integer not null default 0;

alter table "public"."subscription_credits" add column "workspace_credits" integer not null default 0;

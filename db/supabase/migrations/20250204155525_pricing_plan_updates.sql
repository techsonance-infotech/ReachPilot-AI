revoke delete on table "public"."subscription_usage" from "anon";

revoke insert on table "public"."subscription_usage" from "anon";

revoke references on table "public"."subscription_usage" from "anon";

revoke select on table "public"."subscription_usage" from "anon";

revoke trigger on table "public"."subscription_usage" from "anon";

revoke truncate on table "public"."subscription_usage" from "anon";

revoke update on table "public"."subscription_usage" from "anon";

revoke delete on table "public"."subscription_usage" from "authenticated";

revoke insert on table "public"."subscription_usage" from "authenticated";

revoke references on table "public"."subscription_usage" from "authenticated";

revoke select on table "public"."subscription_usage" from "authenticated";

revoke trigger on table "public"."subscription_usage" from "authenticated";

revoke truncate on table "public"."subscription_usage" from "authenticated";

revoke update on table "public"."subscription_usage" from "authenticated";

revoke delete on table "public"."subscription_usage" from "service_role";

revoke insert on table "public"."subscription_usage" from "service_role";

revoke references on table "public"."subscription_usage" from "service_role";

revoke select on table "public"."subscription_usage" from "service_role";

revoke trigger on table "public"."subscription_usage" from "service_role";

revoke truncate on table "public"."subscription_usage" from "service_role";

revoke update on table "public"."subscription_usage" from "service_role";

alter table "public"."subscription_usage" drop constraint "subscription_usage_subscription_id_fkey";

alter table "public"."subscription_usage" drop constraint "subscription_usage_pkey";

drop index if exists "public"."subscription_usage_pkey";

drop table "public"."subscription_usage";

alter table "public"."pricing_plans" alter column "no_of_people" set not null;

alter table "public"."subscriptions" alter column "end_date" set not null;

alter table "public"."subscriptions" alter column "start_date" set not null;



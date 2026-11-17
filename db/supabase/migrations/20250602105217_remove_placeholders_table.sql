drop trigger if exists "update_placeholder_updated_at" on "public"."placeholders";

drop policy "Users can delete non-system placeholders in their workspaces" on "public"."placeholders";

drop policy "Users can insert placeholders in their workspaces" on "public"."placeholders";

drop policy "Users can update non-system placeholders in their workspaces" on "public"."placeholders";

drop policy "Users can view system placeholders or placeholders in their wor" on "public"."placeholders";

revoke delete on table "public"."placeholders" from "anon";

revoke insert on table "public"."placeholders" from "anon";

revoke references on table "public"."placeholders" from "anon";

revoke select on table "public"."placeholders" from "anon";

revoke trigger on table "public"."placeholders" from "anon";

revoke truncate on table "public"."placeholders" from "anon";

revoke update on table "public"."placeholders" from "anon";

revoke delete on table "public"."placeholders" from "authenticated";

revoke insert on table "public"."placeholders" from "authenticated";

revoke references on table "public"."placeholders" from "authenticated";

revoke select on table "public"."placeholders" from "authenticated";

revoke trigger on table "public"."placeholders" from "authenticated";

revoke truncate on table "public"."placeholders" from "authenticated";

revoke update on table "public"."placeholders" from "authenticated";

revoke delete on table "public"."placeholders" from "service_role";

revoke insert on table "public"."placeholders" from "service_role";

revoke references on table "public"."placeholders" from "service_role";

revoke select on table "public"."placeholders" from "service_role";

revoke trigger on table "public"."placeholders" from "service_role";

revoke truncate on table "public"."placeholders" from "service_role";

revoke update on table "public"."placeholders" from "service_role";

alter table "public"."placeholders" drop constraint "check_workspace_id_for_non_system";

alter table "public"."placeholders" drop constraint "placeholders_workspace_id_fkey";

alter table "public"."placeholders" drop constraint "placeholders_pkey";

drop index if exists "public"."idx_placeholders_created_at";

drop index if exists "public"."idx_placeholders_is_system";

drop index if exists "public"."idx_placeholders_name";

drop index if exists "public"."idx_placeholders_type";

drop index if exists "public"."idx_placeholders_workspace_id";

drop index if exists "public"."idx_unique_name_per_workspace_type";

drop index if exists "public"."idx_unique_system_placeholder_names";

drop index if exists "public"."placeholders_pkey";

drop table "public"."placeholders";



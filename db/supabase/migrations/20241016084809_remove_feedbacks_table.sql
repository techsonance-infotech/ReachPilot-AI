revoke delete on table "public"."feedbacks" from "anon";

revoke insert on table "public"."feedbacks" from "anon";

revoke references on table "public"."feedbacks" from "anon";

revoke select on table "public"."feedbacks" from "anon";

revoke trigger on table "public"."feedbacks" from "anon";

revoke truncate on table "public"."feedbacks" from "anon";

revoke update on table "public"."feedbacks" from "anon";

revoke delete on table "public"."feedbacks" from "authenticated";

revoke insert on table "public"."feedbacks" from "authenticated";

revoke references on table "public"."feedbacks" from "authenticated";

revoke select on table "public"."feedbacks" from "authenticated";

revoke trigger on table "public"."feedbacks" from "authenticated";

revoke truncate on table "public"."feedbacks" from "authenticated";

revoke update on table "public"."feedbacks" from "authenticated";

revoke delete on table "public"."feedbacks" from "service_role";

revoke insert on table "public"."feedbacks" from "service_role";

revoke references on table "public"."feedbacks" from "service_role";

revoke select on table "public"."feedbacks" from "service_role";

revoke trigger on table "public"."feedbacks" from "service_role";

revoke truncate on table "public"."feedbacks" from "service_role";

revoke update on table "public"."feedbacks" from "service_role";

alter table "public"."feedbacks" drop constraint "feedbacks_campaign_id_fkey";

alter table "public"."feedbacks" drop constraint "feedbacks_workspace_id_fkey";

alter table "public"."feedbacks" drop constraint "feedbacks_pkey";

drop index if exists "public"."feedbacks_pkey";

drop table "public"."feedbacks";



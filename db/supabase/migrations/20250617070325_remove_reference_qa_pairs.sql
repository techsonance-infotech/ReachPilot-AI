drop policy "Allow read access for authenticated users" on "public"."qa_pairs";

revoke delete on table "public"."qa_pairs" from "anon";

revoke insert on table "public"."qa_pairs" from "anon";

revoke references on table "public"."qa_pairs" from "anon";

revoke select on table "public"."qa_pairs" from "anon";

revoke trigger on table "public"."qa_pairs" from "anon";

revoke truncate on table "public"."qa_pairs" from "anon";

revoke update on table "public"."qa_pairs" from "anon";

revoke delete on table "public"."qa_pairs" from "authenticated";

revoke insert on table "public"."qa_pairs" from "authenticated";

revoke references on table "public"."qa_pairs" from "authenticated";

revoke select on table "public"."qa_pairs" from "authenticated";

revoke trigger on table "public"."qa_pairs" from "authenticated";

revoke truncate on table "public"."qa_pairs" from "authenticated";

revoke update on table "public"."qa_pairs" from "authenticated";

revoke delete on table "public"."qa_pairs" from "service_role";

revoke insert on table "public"."qa_pairs" from "service_role";

revoke references on table "public"."qa_pairs" from "service_role";

revoke select on table "public"."qa_pairs" from "service_role";

revoke trigger on table "public"."qa_pairs" from "service_role";

revoke truncate on table "public"."qa_pairs" from "service_role";

revoke update on table "public"."qa_pairs" from "service_role";

alter table "public"."qa_pairs" drop constraint "qa_pairs_pkey";

drop index if exists "public"."qa_pairs_pkey";

drop table "public"."qa_pairs";



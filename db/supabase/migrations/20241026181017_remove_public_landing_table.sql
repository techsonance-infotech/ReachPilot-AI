revoke delete on table "public"."public_video_landing_details" from "anon";

revoke insert on table "public"."public_video_landing_details" from "anon";

revoke references on table "public"."public_video_landing_details" from "anon";

revoke select on table "public"."public_video_landing_details" from "anon";

revoke trigger on table "public"."public_video_landing_details" from "anon";

revoke truncate on table "public"."public_video_landing_details" from "anon";

revoke update on table "public"."public_video_landing_details" from "anon";

revoke delete on table "public"."public_video_landing_details" from "authenticated";

revoke insert on table "public"."public_video_landing_details" from "authenticated";

revoke references on table "public"."public_video_landing_details" from "authenticated";

revoke select on table "public"."public_video_landing_details" from "authenticated";

revoke trigger on table "public"."public_video_landing_details" from "authenticated";

revoke truncate on table "public"."public_video_landing_details" from "authenticated";

revoke update on table "public"."public_video_landing_details" from "authenticated";

revoke delete on table "public"."public_video_landing_details" from "service_role";

revoke insert on table "public"."public_video_landing_details" from "service_role";

revoke references on table "public"."public_video_landing_details" from "service_role";

revoke select on table "public"."public_video_landing_details" from "service_role";

revoke trigger on table "public"."public_video_landing_details" from "service_role";

revoke truncate on table "public"."public_video_landing_details" from "service_role";

revoke update on table "public"."public_video_landing_details" from "service_role";

alter table "public"."public_video_landing_details" drop constraint "unique_email_video_url";

alter table "public"."public_video_landing_details" drop constraint "public_video_landing_details_pkey";

drop index if exists "public"."public_video_landing_details_pkey";

drop index if exists "public"."unique_email_video_url";

drop table "public"."public_video_landing_details";

ALTER TABLE campaign_videos
DROP CONSTRAINT IF EXISTS campaign_videos_campaign_id_fkey;

ALTER TABLE campaign_videos
ADD CONSTRAINT campaign_videos_campaign_id_fkey
FOREIGN KEY (campaign_id)
REFERENCES campaigns(id)
ON DELETE CASCADE;

alter table "public"."campaign_videos" validate constraint "campaign_videos_campaign_id_fkey";


ALTER TABLE "public"."campaign_videos" ADD COLUMN IF NOT EXISTS "campaign_id" uuid;

ALTER TABLE "public"."campaign_videos" ADD COLUMN IF NOT EXISTS "gif_url" text;

CREATE UNIQUE INDEX IF NOT EXISTS unique_campaign_contact ON public.campaign_videos USING btree (campaign_id, contact_id);

alter table "public"."campaign_videos" add constraint "unique_campaign_contact" UNIQUE using index "unique_campaign_contact";

create type "public"."video_job_status" as enum ('SUCCESS', 'PROCESSING', 'ERROR', 'CANCELED');

alter table "public"."campaign_videos" add column "banner_text" text;

alter table "public"."campaign_videos" add column "video_status" video_job_status;

alter type "public"."contact_next_action" rename to "contact_next_action__old_version_to_be_dropped";

create type "public"."contact_next_action" as enum ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4', 'completed', 'enrich_contact', 'not_fit', 'error');

alter table "public"."campaign_contacts" alter column next_action_status type "public"."contact_next_action" using next_action_status::text::"public"."contact_next_action";

drop type "public"."contact_next_action__old_version_to_be_dropped";
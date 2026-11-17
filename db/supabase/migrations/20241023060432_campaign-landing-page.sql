alter table "public"."video_landing_page_settings" drop constraint "fk_campaign";

alter table "public"."video_landing_page_settings" drop column "campaign_id";

alter table "public"."campaigns" add column "video_landing_page_id" uuid;

alter table "public"."campaigns" add constraint "campaigns_video_landing_page_id_fkey" FOREIGN KEY (video_landing_page_id) REFERENCES video_landing_page_settings(id) not valid;

alter table "public"."campaigns" validate constraint "campaigns_video_landing_page_id_fkey";



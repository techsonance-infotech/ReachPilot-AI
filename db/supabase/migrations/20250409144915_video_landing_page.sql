alter table "public"."video_landing_page_settings" add column "feature_widgets" jsonb not null default '[]'::jsonb;

alter table "public"."video_landing_page_settings" add column "features_background_color" text;

alter table "public"."video_landing_page_settings" add column "features_card_background_color" text;

alter table "public"."video_landing_page_settings" add column "features_card_text_color" text;

alter table "public"."video_landing_page_settings" add column "features_header_color" text;

alter table "public"."video_landing_page_settings" add column "features_show_section" boolean;

alter table "public"."video_landing_page_settings" add column "features_title" text;

alter table "public"."video_landing_page_settings" add column "footer_company_name" text;

alter table "public"."video_landing_page_settings" add column "header_background_gradient" text;


alter table "public"."video_landing_page_settings" add column "header_message" text;

alter table "public"."video_landing_page_settings" add column "header_text_color" text;

alter table "public"."video_landing_page_settings" add column "hero_alternative_meeting_button_text" text;

alter table "public"."video_landing_page_settings" add column "hero_alternative_meeting_url" text;

alter table "public"."video_landing_page_settings" add column "hero_background_gradient" text;


alter table "public"."video_landing_page_settings" add column "hero_cta_text_color" text;

alter table "public"."video_landing_page_settings" add column "hero_subtitle" text not null;

alter table "public"."video_landing_page_settings" add column "hero_text_color" text;

alter table "public"."video_landing_page_settings" add column "hero_video_url" text not null;

alter table "public"."video_landing_page_settings" add column "primary_color" text;

alter table "public"."video_landing_page_settings" add column "secondary_color" text;

alter table "public"."video_landing_page_settings" add column "testimonial_widgets" jsonb not null default '[]'::jsonb;

alter table "public"."video_landing_page_settings" add column "testimonials_background_color" text;

alter table "public"."video_landing_page_settings" add column "testimonials_card_background_color" text;

alter table "public"."video_landing_page_settings" add column "testimonials_card_text_color" text;

alter table "public"."video_landing_page_settings" add column "testimonials_header_color" text;

alter table "public"."video_landing_page_settings" add column "testimonials_show_section" boolean;

alter table "public"."video_landing_page_settings" add column "testimonials_title" text;

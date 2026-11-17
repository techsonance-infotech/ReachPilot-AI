create table "public"."public_video_landing_details" (
    "id" uuid not null default gen_random_uuid(),
    "email_video_url" character varying(255) not null,
    "person_name" character varying(255) not null,
    "company_name" character varying(255) not null,
    "background_color" character varying(7) not null,
    "primary_button_color" character varying(7) not null,
    "logo_image" character varying(255) not null,
    "hero_banner_image" character varying(255) not null,
    "embed_url" character varying(255),
    "call_to_action_text" character varying(255),
    "call_to_action_url" character varying(255),
    "video_url_in_s3" character varying(255),
    "gif_url_in_s3" character varying(255),
    "created_at" timestamp without time zone default CURRENT_TIMESTAMP,
    "updated_at" timestamp without time zone default CURRENT_TIMESTAMP,
    "settings_id" uuid not null,
    "custom_message" character varying
);


alter table "public"."public_video_landing_details" enable row level security;

CREATE UNIQUE INDEX public_video_landing_details_pkey ON public.public_video_landing_details USING btree (id);

alter table "public"."public_video_landing_details" add constraint "public_video_landing_details_pkey" PRIMARY KEY using index "public_video_landing_details_pkey";

grant delete on table "public"."public_video_landing_details" to "anon";

grant insert on table "public"."public_video_landing_details" to "anon";

grant references on table "public"."public_video_landing_details" to "anon";

grant select on table "public"."public_video_landing_details" to "anon";

grant trigger on table "public"."public_video_landing_details" to "anon";

grant truncate on table "public"."public_video_landing_details" to "anon";

grant update on table "public"."public_video_landing_details" to "anon";

grant delete on table "public"."public_video_landing_details" to "authenticated";

grant insert on table "public"."public_video_landing_details" to "authenticated";

grant references on table "public"."public_video_landing_details" to "authenticated";

grant select on table "public"."public_video_landing_details" to "authenticated";

grant trigger on table "public"."public_video_landing_details" to "authenticated";

grant truncate on table "public"."public_video_landing_details" to "authenticated";

grant update on table "public"."public_video_landing_details" to "authenticated";

grant delete on table "public"."public_video_landing_details" to "service_role";

grant insert on table "public"."public_video_landing_details" to "service_role";

grant references on table "public"."public_video_landing_details" to "service_role";

grant select on table "public"."public_video_landing_details" to "service_role";

grant trigger on table "public"."public_video_landing_details" to "service_role";

grant truncate on table "public"."public_video_landing_details" to "service_role";

grant update on table "public"."public_video_landing_details" to "service_role";



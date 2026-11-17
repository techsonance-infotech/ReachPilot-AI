create table "public"."video_landing_page_settings" (
    "id" uuid not null default gen_random_uuid(),
    "name" text not null,
    "workspace_id" uuid not null,
    "campaign_id" uuid,
    "background_color" text not null,
    "primary_button_color" text not null,
    "logo_image" text not null,
    "hero_banner_image" text not null,
    "embed_url" text,
    "call_to_action_text" text,
    "call_to_action_url" text,
    "created_at" timestamp without time zone default CURRENT_TIMESTAMP,
    "updated_at" timestamp without time zone default CURRENT_TIMESTAMP
);


alter table "public"."video_landing_page_settings" enable row level security;

CREATE UNIQUE INDEX video_landing_pages_pkey ON public.video_landing_page_settings USING btree (id);

alter table "public"."video_landing_page_settings" add constraint "video_landing_pages_pkey" PRIMARY KEY using index "video_landing_pages_pkey";

alter table "public"."video_landing_page_settings" add constraint "fk_campaign" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) not valid;

alter table "public"."video_landing_page_settings" validate constraint "fk_campaign";

alter table "public"."video_landing_page_settings" add constraint "fk_workspace" FOREIGN KEY (workspace_id) REFERENCES workspaces(id) not valid;

alter table "public"."video_landing_page_settings" validate constraint "fk_workspace";

grant delete on table "public"."video_landing_page_settings" to "anon";

grant insert on table "public"."video_landing_page_settings" to "anon";

grant references on table "public"."video_landing_page_settings" to "anon";

grant select on table "public"."video_landing_page_settings" to "anon";

grant trigger on table "public"."video_landing_page_settings" to "anon";

grant truncate on table "public"."video_landing_page_settings" to "anon";

grant update on table "public"."video_landing_page_settings" to "anon";

grant delete on table "public"."video_landing_page_settings" to "authenticated";

grant insert on table "public"."video_landing_page_settings" to "authenticated";

grant references on table "public"."video_landing_page_settings" to "authenticated";

grant select on table "public"."video_landing_page_settings" to "authenticated";

grant trigger on table "public"."video_landing_page_settings" to "authenticated";

grant truncate on table "public"."video_landing_page_settings" to "authenticated";

grant update on table "public"."video_landing_page_settings" to "authenticated";

grant delete on table "public"."video_landing_page_settings" to "service_role";

grant insert on table "public"."video_landing_page_settings" to "service_role";

grant references on table "public"."video_landing_page_settings" to "service_role";

grant select on table "public"."video_landing_page_settings" to "service_role";

grant trigger on table "public"."video_landing_page_settings" to "service_role";

grant truncate on table "public"."video_landing_page_settings" to "service_role";

grant update on table "public"."video_landing_page_settings" to "service_role";



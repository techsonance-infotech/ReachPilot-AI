create table "public"."campaign_alert_notifications" (
    "id" uuid not null default gen_random_uuid(),
    "campaign_id" uuid not null,
    "alert_type" character varying(100) not null,
    "sent_at" timestamp with time zone not null default now(),
    "created_at" timestamp with time zone not null default now()
);

alter table "public"."campaign_alert_notifications" enable row level security;

CREATE UNIQUE INDEX campaign_alert_notifications_pkey ON public.campaign_alert_notifications USING btree (id);

CREATE INDEX campaign_alert_notifications_campaign_id_alert_type_sent_at_idx ON public.campaign_alert_notifications USING btree (campaign_id, alert_type, sent_at);

alter table "public"."campaign_alert_notifications" add constraint "campaign_alert_notifications_pkey" PRIMARY KEY using index "campaign_alert_notifications_pkey";

alter table "public"."campaign_alert_notifications" add constraint "campaign_alert_notifications_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."campaign_alert_notifications" validate constraint "campaign_alert_notifications_campaign_id_fkey";

grant delete on table "public"."campaign_alert_notifications" to "anon";
grant insert on table "public"."campaign_alert_notifications" to "anon";
grant references on table "public"."campaign_alert_notifications" to "anon";
grant select on table "public"."campaign_alert_notifications" to "anon";
grant trigger on table "public"."campaign_alert_notifications" to "anon";
grant truncate on table "public"."campaign_alert_notifications" to "anon";
grant update on table "public"."campaign_alert_notifications" to "anon";

grant delete on table "public"."campaign_alert_notifications" to "authenticated";
grant insert on table "public"."campaign_alert_notifications" to "authenticated";
grant references on table "public"."campaign_alert_notifications" to "authenticated";
grant select on table "public"."campaign_alert_notifications" to "authenticated";
grant trigger on table "public"."campaign_alert_notifications" to "authenticated";
grant truncate on table "public"."campaign_alert_notifications" to "authenticated";
grant update on table "public"."campaign_alert_notifications" to "authenticated";

grant delete on table "public"."campaign_alert_notifications" to "service_role";
grant insert on table "public"."campaign_alert_notifications" to "service_role";
grant references on table "public"."campaign_alert_notifications" to "service_role";
grant select on table "public"."campaign_alert_notifications" to "service_role";
grant trigger on table "public"."campaign_alert_notifications" to "service_role";
grant truncate on table "public"."campaign_alert_notifications" to "service_role";
grant update on table "public"."campaign_alert_notifications" to "service_role"; 
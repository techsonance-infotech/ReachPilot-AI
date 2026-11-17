create table "public"."campaigns_apollo_usage" (
    "id" uuid not null default gen_random_uuid(),
    "created_at" timestamp with time zone not null default now(),
    "campaign_id" uuid not null,
    "search_people_count" integer,
    "search_organizations_count" integer,
    "enrich_people_count" integer
);


alter table "public"."campaigns_apollo_usage" enable row level security;

CREATE UNIQUE INDEX campaigns_apollo_usage_campaign_id_key ON public.campaigns_apollo_usage USING btree (campaign_id);

CREATE UNIQUE INDEX campaigns_apollo_usage_pkey ON public.campaigns_apollo_usage USING btree (id);

alter table "public"."campaigns_apollo_usage" add constraint "campaigns_apollo_usage_pkey" PRIMARY KEY using index "campaigns_apollo_usage_pkey";

alter table "public"."campaigns_apollo_usage" add constraint "campaigns_apollo_usage_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."campaigns_apollo_usage" validate constraint "campaigns_apollo_usage_campaign_id_fkey";

alter table "public"."campaigns_apollo_usage" add constraint "campaigns_apollo_usage_campaign_id_key" UNIQUE using index "campaigns_apollo_usage_campaign_id_key";

grant delete on table "public"."campaigns_apollo_usage" to "anon";

grant insert on table "public"."campaigns_apollo_usage" to "anon";

grant references on table "public"."campaigns_apollo_usage" to "anon";

grant select on table "public"."campaigns_apollo_usage" to "anon";

grant trigger on table "public"."campaigns_apollo_usage" to "anon";

grant truncate on table "public"."campaigns_apollo_usage" to "anon";

grant update on table "public"."campaigns_apollo_usage" to "anon";

grant delete on table "public"."campaigns_apollo_usage" to "authenticated";

grant insert on table "public"."campaigns_apollo_usage" to "authenticated";

grant references on table "public"."campaigns_apollo_usage" to "authenticated";

grant select on table "public"."campaigns_apollo_usage" to "authenticated";

grant trigger on table "public"."campaigns_apollo_usage" to "authenticated";

grant truncate on table "public"."campaigns_apollo_usage" to "authenticated";

grant update on table "public"."campaigns_apollo_usage" to "authenticated";

grant delete on table "public"."campaigns_apollo_usage" to "service_role";

grant insert on table "public"."campaigns_apollo_usage" to "service_role";

grant references on table "public"."campaigns_apollo_usage" to "service_role";

grant select on table "public"."campaigns_apollo_usage" to "service_role";

grant trigger on table "public"."campaigns_apollo_usage" to "service_role";

grant truncate on table "public"."campaigns_apollo_usage" to "service_role";

grant update on table "public"."campaigns_apollo_usage" to "service_role";



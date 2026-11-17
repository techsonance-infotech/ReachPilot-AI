create table "public"."campaign_organizations" (
    "id" uuid not null default gen_random_uuid(),
    "campaign_id" uuid not null,
    "name" text not null,
    "website_url" text,
    "linkedin_url" text,
    "description" text,
    "matching_criteria" jsonb,
    "primary_industry" text,
    "match_percentage" integer,
    "created_at" timestamp with time zone default now()
);


CREATE UNIQUE INDEX campaign_organizations_pkey ON public.campaign_organizations USING btree (id);

CREATE INDEX idx_campaign_organizations_campaign_id ON public.campaign_organizations USING btree (campaign_id);

alter table "public"."campaign_organizations" add constraint "campaign_organizations_pkey" PRIMARY KEY using index "campaign_organizations_pkey";

alter table "public"."campaign_organizations" add constraint "campaign_organizations_campaign_id_fkey" FOREIGN KEY (campaign_id) REFERENCES campaigns(id) ON DELETE CASCADE not valid;

alter table "public"."campaign_organizations" validate constraint "campaign_organizations_campaign_id_fkey";

grant delete on table "public"."campaign_organizations" to "anon";

grant insert on table "public"."campaign_organizations" to "anon";

grant references on table "public"."campaign_organizations" to "anon";

grant select on table "public"."campaign_organizations" to "anon";

grant trigger on table "public"."campaign_organizations" to "anon";

grant truncate on table "public"."campaign_organizations" to "anon";

grant update on table "public"."campaign_organizations" to "anon";

grant delete on table "public"."campaign_organizations" to "authenticated";

grant insert on table "public"."campaign_organizations" to "authenticated";

grant references on table "public"."campaign_organizations" to "authenticated";

grant select on table "public"."campaign_organizations" to "authenticated";

grant trigger on table "public"."campaign_organizations" to "authenticated";

grant truncate on table "public"."campaign_organizations" to "authenticated";

grant update on table "public"."campaign_organizations" to "authenticated";

grant delete on table "public"."campaign_organizations" to "service_role";

grant insert on table "public"."campaign_organizations" to "service_role";

grant references on table "public"."campaign_organizations" to "service_role";

grant select on table "public"."campaign_organizations" to "service_role";

grant trigger on table "public"."campaign_organizations" to "service_role";

grant truncate on table "public"."campaign_organizations" to "service_role";

grant update on table "public"."campaign_organizations" to "service_role";



alter table "public"."apollo_contacts" drop constraint "apollo_contacts_apollo_id_key";

drop index if exists "public"."apollo_contacts_apollo_id_key";

alter table "public"."apollo_contacts" drop column "apollo_account_id";

alter table "public"."apollo_contacts" drop column "apollo_id";

alter table "public"."apollo_contacts" drop column "apollo_organization_id";

alter table "public"."apollo_contacts" add column "account_id" text;

alter table "public"."apollo_contacts" add column "email_domain_catchall" boolean default false;

alter table "public"."apollo_contacts" add column "intent_strength" integer;

alter table "public"."apollo_contacts" add column "is_likely_to_engage" boolean;

alter table "public"."apollo_contacts" add column "organization_id" text;

alter table "public"."apollo_contacts" add column "phone_numbers" jsonb;

alter table "public"."apollo_contacts" add column "revealed_for_current_team" boolean;

alter table "public"."apollo_contacts" add column "show_intent" boolean;

alter table "public"."apollo_contacts" alter column "id" drop default;

alter table "public"."apollo_contacts" alter column "id" set data type text using "id"::text;

alter table "public"."contacts" alter column "source_id" set data type text using "source_id"::text;

CREATE UNIQUE INDEX apollo_contacts_apollo_id_key ON public.apollo_contacts USING btree (id);

alter table "public"."apollo_contacts" add constraint "apollo_contacts_apollo_id_key" UNIQUE using index "apollo_contacts_apollo_id_key";

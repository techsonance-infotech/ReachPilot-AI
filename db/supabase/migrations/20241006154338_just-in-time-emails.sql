
alter table "public"."apollo_contacts" drop constraint if exists"apollo_contacts_email_key";
drop index if exists "public"."apollo_contacts_email_key";

DROP INDEX IF EXISTS contacts_email_key;
CREATE INDEX contacts_email_idx ON public.contacts USING btree (email);

alter table "public"."apollo_contacts" alter column "email" drop not null;
alter table "public"."contacts" alter column "email" drop not null;

ALTER TABLE public.contacts ADD CONSTRAINT contacts_email_apolloid_key UNIQUE (email, apollo_id);
ALTER TABLE public.contacts ADD CONSTRAINT contacts_email_key UNIQUE (email);

ALTER TABLE campaign_contacts DROP CONSTRAINT IF EXISTS campaign_contacts_pkey;
DROP INDEX IF EXISTS campaign_contacts_pkey;
CREATE UNIQUE INDEX campaign_contacts_pkey ON public.campaign_contacts USING btree (campaign_id, contact_id);
alter table "public"."campaign_contacts" add constraint "campaign_contacts_pkey" PRIMARY KEY using index "campaign_contacts_pkey";

create type "public"."contact_next_action" as enum ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4', 'completed', 'enrich_contact');
alter table "public"."campaign_contacts" add column "next_action_at" timestamp without time zone;
alter table "public"."campaign_contacts" add column "next_action_status" contact_next_action;

alter table "public"."contacts" add column "source_id" uuid;
alter table "public"."contacts" add column "enriched_at" timestamp without time zone;

alter table "public"."mailboxes" add column "emails_sent" smallint default '0'::smallint;
alter table "public"."mailboxes" add column "limit_reset_dt" date;

CREATE UNIQUE INDEX unique_apollo_id ON contacts (apollo_id) WHERE apollo_id IS NOT NULL;
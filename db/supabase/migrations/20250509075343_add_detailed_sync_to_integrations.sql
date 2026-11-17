create type "public"."generic_status" as enum ('Ready', 'Success', 'Error', 'Loading');

alter table "public"."hubspot_auth" drop column "responded_field";

alter table "public"."hubspot_auth" rename column "status_field" to "lead_status_field";

alter table "public"."hubspot_auth" add column "last_synced_at" timestamp with time zone;

alter table "public"."hubspot_auth" add column "sync_status" generic_status not null default 'Ready'::generic_status;

alter table "public"."salesforce_auth" drop column "responded_field";

alter table "public"."salesforce_auth" rename column "status_field" to "lead_status_field";

alter table "public"."salesforce_auth" add column "last_synced_at" timestamp with time zone;

alter table "public"."salesforce_auth" add column "sync_status" generic_status not null default 'Ready'::generic_status;

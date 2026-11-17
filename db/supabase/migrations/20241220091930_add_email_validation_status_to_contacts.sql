alter type "public"."contact_do_not_send_reason" add value if not exists 'Invalid email';

alter table "public"."campaign_contacts" add column "error" character varying;

alter table "public"."contacts" add column "email_validated_at" timestamp with time zone;

alter table "public"."contacts" add column "email_validation_status" jsonb;

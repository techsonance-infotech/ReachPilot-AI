alter table "public"."subscription_credits" alter column "campaign_credits" set not null;

alter table "public"."subscription_credits" alter column "email_credits" set not null;

alter table "public"."subscription_credits" alter column "sequence_credits" set not null;



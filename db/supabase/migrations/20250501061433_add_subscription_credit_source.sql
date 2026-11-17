create type "public"."subscription_credit_source" as enum ('Plan', 'Addon');

alter table "public"."subscription_credits" add column "source" subscription_credit_source not null default 'Plan'::subscription_credit_source;



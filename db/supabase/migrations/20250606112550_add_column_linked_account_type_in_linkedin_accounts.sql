create type "public"."linkedin_account_type" as enum ('basic', 'sales_navigator');

alter table "public"."linkedin_accounts" add column "linkedin_account_type" linkedin_account_type not null default 'basic'::linkedin_account_type;



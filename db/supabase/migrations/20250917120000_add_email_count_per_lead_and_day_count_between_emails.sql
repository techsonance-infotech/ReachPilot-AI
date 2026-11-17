alter table "public"."campaigns" add column "email_count_per_lead" int4 not null default 4;
alter table "public"."campaigns" add column "day_count_between_emails" int4 not null default 2;

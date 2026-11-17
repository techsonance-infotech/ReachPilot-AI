alter table "public"."mailboxes" drop column "emails_sent";

alter table "public"."mailboxes" drop column "limit_reset_dt";

alter table "public"."mailboxes" add column "consecutive_error_count" smallint not null default 0;



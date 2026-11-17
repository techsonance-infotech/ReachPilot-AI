alter type "public"."email_sentiment" add value if not exists 'Failed';

alter table "public"."mailboxes" add column "error" character varying;


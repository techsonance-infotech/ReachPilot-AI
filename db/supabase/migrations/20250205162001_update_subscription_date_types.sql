alter table "public"."subscriptions" drop column "cancel_at";

alter table "public"."subscriptions" add column "cancelled_at" timestamp with time zone;

alter table "public"."subscriptions" alter column "created_at" set data type timestamp with time zone using "created_at"::timestamp with time zone;

alter table "public"."subscriptions" alter column "end_date" set data type timestamp with time zone using "end_date"::timestamp with time zone;

alter table "public"."subscriptions" alter column "renewal_date" set data type timestamp with time zone using "renewal_date"::timestamp with time zone;

alter table "public"."subscriptions" alter column "start_date" set data type timestamp with time zone using "start_date"::timestamp with time zone;

alter table "public"."subscriptions" alter column "updated_at" set data type timestamp with time zone using "updated_at"::timestamp with time zone;



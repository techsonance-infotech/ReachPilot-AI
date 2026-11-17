alter table "public"."pricing_plans" alter column "interval" set not null;

alter table "public"."pricing_plans" alter column "price" set not null;

alter table "public"."subscriptions" add column "cancel_at" timestamp without time zone;



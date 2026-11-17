alter table "public"."pricing_plans" add column "discount_annually" integer not null default 0;

alter table "public"."pricing_plans" add column "discount_per_month" integer not null default 0;

alter table "public"."pricing_plans" add column "most_popular_annually" boolean not null default false;

alter table "public"."pricing_plans" add column "most_popular_per_month" boolean not null default false;



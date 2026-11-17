alter table "public"."pricing_plans" add column "interval" character varying(20) default 'monthly'::character varying;

alter table "public"."pricing_plans" add column "price" integer default 0;



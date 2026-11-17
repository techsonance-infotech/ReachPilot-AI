alter table "public"."pricing_plans" rename column "price" to "monthly_price";

alter table "public"."pricing_plans" add column "annual_price" int4;

-- Update existing plans with annual price (price * 10 for 2 months free)
update "public"."pricing_plans" set annual_price = monthly_price * 10; 

alter table "public"."pricing_plans" alter column "annual_price" set not null;

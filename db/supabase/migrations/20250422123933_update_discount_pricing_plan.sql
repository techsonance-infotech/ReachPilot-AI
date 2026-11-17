alter table "public"."pricing_plans" drop column "discount_per_month";

alter table "public"."pricing_plans" drop column "most_popular_annually";

alter table "public"."pricing_plans" drop column "most_popular_per_month";

alter table "public"."pricing_plans" add column "is_most_popular" boolean not null default false;


-- Update for Starter Tier
UPDATE "public"."pricing_plans"
SET monthly_price = 199,
    discount_annually = 20
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';


-- Update for Pro Tier
UPDATE "public"."pricing_plans"
SET is_most_popular = true,
    monthly_price = 399
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';
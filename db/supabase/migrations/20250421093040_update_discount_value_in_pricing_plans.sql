-- Update discount for Starter Tier
UPDATE "public"."pricing_plans"
SET discount_per_month = 0,
    discount_annually = 15,
    most_popular_per_month = true
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- Update discount for Pro Tier
UPDATE "public"."pricing_plans"
SET discount_per_month = 0,
    discount_annually = 20,
    most_popular_annually = true
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';
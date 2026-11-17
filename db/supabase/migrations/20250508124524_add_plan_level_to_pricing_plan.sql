alter table "public"."pricing_plans" add column "plan_level" smallint not null default '0'::smallint;


-- Free Tier
UPDATE public.pricing_plans
SET
    plan_level = 1
WHERE
    id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- Starter Tier
UPDATE public.pricing_plans
SET
    plan_level = 2
WHERE
    id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- Pro Tier
UPDATE public.pricing_plans
SET
    plan_level = 3,
    hubspot_integration = true,
    salesforce_integration = true

WHERE
    id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';
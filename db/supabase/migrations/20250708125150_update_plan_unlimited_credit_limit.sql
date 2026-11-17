BEGIN;

-- UPDATE FREE TIER
UPDATE pricing_plans
SET
    ab_tests = 1000000 -- unlimited
WHERE
    id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- UPDATE STARTER TIER
UPDATE pricing_plans
SET
    ab_tests = 1000000 -- unlimited
WHERE
    id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- UPDATE PRO TIER
UPDATE pricing_plans
SET
    ab_tests = 1000000, -- unlimited
    campaign_credits = 1000000 -- unlimited
WHERE
    id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

-- UPDATE ENTERPRISE TIER
UPDATE pricing_plans
SET
    seat_credits =  1000000, -- unlimited
    ab_tests = 1000000, -- unlimited
    campaign_credits = 1000000 -- unlimited
WHERE
    id = '3dd149ee-6cf2-4379-ba5b-49abc0d3700d';

COMMIT;
-- Add visitor_reveal_credits to existing pricing plans
-- FREE PLAN ID = eae3cb1f-6dac-48e3-acb8-71e66113b0b8
-- STARTER TIER ID = 91b0dafd-9946-44c7-a04c-7cf917662f90
-- PRO TIER ID = e1aeb64a-96b8-4a53-b3de-b411bb753760

-- UPDATE FREE TIER
UPDATE pricing_plans
SET visitor_reveal_credits = 50
WHERE id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- UPDATE STARTER TIER
UPDATE pricing_plans
SET visitor_reveal_credits = 200
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- UPDATE PRO TIER
UPDATE pricing_plans
SET visitor_reveal_credits = 500
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

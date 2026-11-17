-- Update credits for Free plan
UPDATE pricing_plans
SET email_warmup_credits = 1
WHERE id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- Update credits for Pro plan
UPDATE pricing_plans
SET email_warmup_credits = 30
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

-- Free plan
UPDATE public.pricing_plans
SET
    stripe_product_id = 'prod_Rgf6uFLZygFhBt'
WHERE
    id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- Basic AI
UPDATE public.pricing_plans
SET
    stripe_product_id = 'prod_RgigLXJGP6ZALA'
WHERE
    id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- Premium
UPDATE public.pricing_plans
SET
    stripe_product_id = 'prod_RgihVEUgd8wIHt'
WHERE
    id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

-- Premium Multi Channel
UPDATE public.pricing_plans
SET
    stripe_product_id = 'prod_Rgih7u7tVGq0UJ'
WHERE
    id = '855a914a-176b-4a61-8ed9-5aa62663e98a';

-- Custom
UPDATE public.pricing_plans
SET
    stripe_product_id = 'prod_R1kyBUxvO0YeJ3'
WHERE
    id = '1c507c6e-c053-43e6-80d6-f4555a822f5e';

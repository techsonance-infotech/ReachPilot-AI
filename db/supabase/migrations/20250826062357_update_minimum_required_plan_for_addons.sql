update "public"."subscription_credit_products"
set
  minimum_required_plan = '91b0dafd-9946-44c7-a04c-7cf917662f90'
where
  id in (
    '058b48dd-251b-45de-affa-62b8ac27d328', -- Video Email Credits
    '9940fde5-aafd-4465-be6d-d36ef45bb7c0', -- Lead Search Credits
    '8c247ecc-1b28-425c-b0c6-0e6650442b4f', -- Lead Fit Analysis
    '899eba0c-7667-4158-b37c-974b176f6728', -- Mailbox Setup
    '6bacaa36-8d27-45af-9f24-7773fcc1b4de', -- Lead Enrichment Credits
    '87169037-1481-441d-8ed2-927987a7d540', -- AI Research
    '8fac7879-a132-4ef4-bc77-677da7addc39', -- Research & Enrichment Bundle
    'e6f4e425-4702-4e43-9b88-1eb2f0a821e2'  -- Dedicated IP Credits
  );
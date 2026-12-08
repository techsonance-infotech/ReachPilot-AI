-- FREE PLAN ID = eae3cb1f-6dac-48e3-acb8-71e66113b0b8
-- STARTER TIER ID = 91b0dafd-9946-44c7-a04c-7cf917662f90
-- PRO TIER ID = e1aeb64a-96b8-4a53-b3de-b411bb753760


-- UPDATE FREE TIER
UPDATE pricing_plans
SET
    uploaded_contacts_per_month = 100,
    video_credits = 100,
    email_warmup_credits = 1,
    seat_credits = 1,
    ai_research_credits = 2500,
    lead_search_credits = 100,
    linkedin_credits = 1,
    email_credits = 400,
    reachpilot_emails_per_month = 400,
    lead_enrichment_credits = 100,
    reachpilot_leads_per_month = 100,
    linkedin_lead_credits = 200,
    linkedin_messages_per_day = 30,
    monthly_price = 0,
    ab_tests = 2147483647 -- unlimited
WHERE
    id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- UPDATE STARTER TIER
UPDATE pricing_plans
SET
    uploaded_contacts_per_month = 1500,
    video_credits = 1500,
    email_warmup_credits = 2,
    seat_credits = 2,
    ai_research_credits = 8500,
    lead_search_credits = 1000,
    linkedin_credits = 1,
    email_credits = 4000,
    reachpilot_emails_per_month = 4000,
    lead_enrichment_credits = 1000,
    reachpilot_leads_per_month = 1000,
    linkedin_lead_credits = 400,
    linkedin_messages_per_day = 50,
    monthly_price = 49,
    annual_price = 470,
    ab_tests = 2147483647 -- unlimited
WHERE
    id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- UPDATE PRO TIER
UPDATE pricing_plans
SET
    uploaded_contacts_per_month = 3000,
    video_credits = 2000,
    email_warmup_credits = 4,
    seat_credits = 10,
    ai_research_credits = 20000,
    lead_search_credits = 2500,
    linkedin_credits = 5,
    email_credits = 8000,
    reachpilot_emails_per_month = 8000,
    lead_enrichment_credits = 2000,
    reachpilot_leads_per_month = 2000,
    linkedin_lead_credits = 1200,
    linkedin_messages_per_day = 150,
    monthly_price = 99,
    annual_price = 950,
    ab_tests = 2147483647, -- unlimited
    campaign_credits = 2147483647 -- unlimited
WHERE
    id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

-- UPDATE ENTERPRISE TIER
UPDATE pricing_plans
SET
    uploaded_contacts_per_month = 10000,
    video_credits = 4000,
    email_warmup_credits = 20,
    seat_credits =  2147483647, -- unlimited
    ai_research_credits = 40000,
    lead_search_credits = 10000,
    linkedin_credits = 20,
    email_credits = 16000,
    reachpilot_emails_per_month = 16000,
    lead_enrichment_credits = 4000,
    reachpilot_leads_per_month = 4000,
    linkedin_lead_credits = 1500,
    linkedin_messages_per_day = 150,
    ab_tests = 2147483647, -- unlimited
    campaign_credits = 2147483647 -- unlimited
WHERE
    id = '3dd149ee-6cf2-4379-ba5b-49abc0d3700d';
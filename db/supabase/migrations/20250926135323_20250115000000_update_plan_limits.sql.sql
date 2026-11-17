-- Update plan limits for 2025
-- This migration updates the Starter and Pro tier plan limits based on new requirements

-- Update Starter Tier
UPDATE "public"."pricing_plans" 
SET 
    uploaded_contacts_per_month = 550,
    lead_enrichment_credits = 500,
    lead_search_credits = 500,
    ai_research_credits = 4250,
    video_credits = 750,
    updated_at = NOW()
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- Update Pro Tier  
UPDATE "public"."pricing_plans" 
SET 
    uploaded_contacts_per_month = 1650,
    lead_enrichment_credits = 1500,
    lead_search_credits = 1500,
    ai_research_credits = 12750,
    video_credits = 2250,
    updated_at = NOW()
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760';

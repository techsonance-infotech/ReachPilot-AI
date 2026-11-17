-- Migration: Update pricing plans for launch offer
-- Created: 2025-07-05 18:00:00
-- Focus: Add new columns and update Free Tier to Free Forever plan

-- Add new columns to pricing_plans table
ALTER TABLE "public"."pricing_plans" 
ADD COLUMN "description" text,
ADD COLUMN "what_others_typically_charge" text,
ADD COLUMN "sdr_cost" text,
ADD COLUMN "linkedin_lead_credits" integer DEFAULT 0;

-- Update Free Tier to Free Forever with new data
UPDATE "public"."pricing_plans"
SET 
    plan_name = 'Free Forever',
    description = 'Get meetings for free, month after month',
    what_others_typically_charge = '$500/m-$3000/m, or $6000/year - $36,000/year',
    email_credits = 100,
    linkedin_lead_credits = 220,
    uploaded_contacts_per_month = 100
WHERE id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- Update other plans with placeholder descriptions
UPDATE "public"."pricing_plans"
SET 
    description = 'Advanced features for growing teams'
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

UPDATE "public"."pricing_plans"
SET 
    description = 'Full-featured plan for scaling businesses'
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760'; 
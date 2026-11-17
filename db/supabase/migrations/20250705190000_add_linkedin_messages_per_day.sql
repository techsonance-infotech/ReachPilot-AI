-- Migration: Add linkedin_messages_per_day column to pricing_plans
-- Created: 2025-07-05 19:00:00
-- Focus: Track daily LinkedIn message limits per plan

-- Add new column to pricing_plans table
ALTER TABLE "public"."pricing_plans" 
ADD COLUMN "linkedin_messages_per_day" integer DEFAULT 0;

-- Update Free Forever plan to have 30 LinkedIn messages per day
UPDATE "public"."pricing_plans"
SET linkedin_messages_per_day = 30
WHERE plan_name = 'Free Forever';

-- Update other plans with reasonable daily LinkedIn message limits
UPDATE "public"."pricing_plans"
SET linkedin_messages_per_day = 100
WHERE plan_name = 'Starter Tier';

UPDATE "public"."pricing_plans"
SET linkedin_messages_per_day = 200
WHERE plan_name = 'Pro Tier'; 
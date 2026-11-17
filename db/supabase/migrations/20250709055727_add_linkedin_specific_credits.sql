-- Add LinkedIn-specific credit fields to pricing_plans table
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_campaigns" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_seats" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_connects_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_interacts_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_follows_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."pricing_plans" ADD COLUMN "linkedin_leadsearch_per_day" integer NOT NULL DEFAULT 0;

-- Add LinkedIn-specific credit fields to subscription_credits table
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_campaigns" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_seats" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_connects_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_messages_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_interacts_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_follows_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_leadsearch_per_day" integer NOT NULL DEFAULT 0;
ALTER TABLE "public"."subscription_credits" ADD COLUMN "linkedin_lead_credits" integer NOT NULL DEFAULT 0;

-- Update Free Tier with LinkedIn-specific credits
UPDATE "public"."pricing_plans"
SET 
    linkedin_campaigns = 1,
    linkedin_seats = 1,
    linkedin_connects_per_day = 10,
    linkedin_messages_per_day = 30,
    linkedin_interacts_per_day = 10,
    linkedin_follows_per_day = 10,
    linkedin_leadsearch_per_day = 10,
    linkedin_lead_credits = 200
WHERE id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8';

-- Update Starter Tier with LinkedIn-specific credits
UPDATE "public"."pricing_plans"
SET 
    linkedin_campaigns = 3,
    linkedin_seats = 3,
    linkedin_connects_per_day = 20,
    linkedin_messages_per_day = 50,
    linkedin_interacts_per_day = 20,
    linkedin_follows_per_day = 20,
    linkedin_leadsearch_per_day = 20,
    linkedin_lead_credits = 400
WHERE id = '91b0dafd-9946-44c7-a04c-7cf917662f90';

-- Update Pro Tier with LinkedIn-specific credits
UPDATE "public"."pricing_plans"
SET 
    linkedin_campaigns = 10,
    linkedin_seats = 10,
    linkedin_connects_per_day = 50,
    linkedin_messages_per_day = 150,
    linkedin_interacts_per_day = 50,
    linkedin_follows_per_day = 50,
    linkedin_leadsearch_per_day = 50,
    linkedin_lead_credits = 1200
WHERE id = 'e1aeb64a-96b8-4a53-b3de-b411bb753760'; 
-- 1. Add a new column account_search_credits to pricing_plans
ALTER TABLE "public"."pricing_plans" 
ADD COLUMN "account_search_credits" integer;

-- 2. Copy customer_fit_credits values to account_search_credits
UPDATE "public"."pricing_plans"
SET "account_search_credits" = "customer_fit_credits";

-- 3. Update Free Tier account_search_credits to 250
UPDATE "public"."pricing_plans"
SET "account_search_credits" = 250
WHERE "plan_name" = 'Free Tier';

-- 4. Update Pro Tier campaign_credits from 200000000 to 100
UPDATE "public"."pricing_plans"
SET "campaign_credits" = 100
WHERE "plan_name" = 'Pro Tier';

-- 5. Rename column account_fit_analysis to account_search_credits in subscription_credits
ALTER TABLE "public"."subscription_credits" 
RENAME COLUMN "account_fit_analysis" TO "account_search_credits";

-- 6. Reset bundle_credits and one_time_setup_credits to 0 in subscription_credits
UPDATE "public"."subscription_credits"
SET "bundle_credits" = 0,
    "one_time_setup_credits" = 0;

-- 7. Update enum type for credit_type to replace account_fit_analysis with account_search_credits
-- First, create a new type with the updated value
CREATE TYPE "public"."credit_type_new" AS ENUM (
    'bundle_credits', 
    'account_search_credits', 
    'video_credits', 
    'email_warmup_credits', 
    'lead_enrichment_credits', 
    'customer_fit_credits', 
    'lead_search_credits', 
    'one_time_setup_credits',
    'account_fit_analysis'  -- Include the old value
);

-- Then update all tables using the old type
ALTER TABLE "public"."credit_usage_transactions" 
ALTER COLUMN "credit_type" TYPE "public"."credit_type_new" 
USING "credit_type"::text::"public"."credit_type_new";

-- Now update account_fit_analysis values to account_search_credits
UPDATE "public"."credit_usage_transactions"
SET "credit_type" = 'account_search_credits'
WHERE "credit_type" = 'account_fit_analysis';

-- Drop the old type
DROP TYPE "public"."credit_type";

-- Create the final version of the enum without account_fit_analysis
CREATE TYPE "public"."credit_type" AS ENUM (
    'bundle_credits', 
    'account_search_credits', 
    'video_credits', 
    'email_warmup_credits', 
    'lead_enrichment_credits', 
    'customer_fit_credits', 
    'lead_search_credits', 
    'one_time_setup_credits'
);

-- Update the column to use the final enum type
ALTER TABLE "public"."credit_usage_transactions" 
ALTER COLUMN "credit_type" TYPE "public"."credit_type" 
USING "credit_type"::text::"public"."credit_type";

-- Drop the intermediate enum
DROP TYPE "public"."credit_type_new";

-- 8. Update subscription_credit_usages table to rename column
ALTER TABLE "public"."subscription_credit_usages" 
RENAME COLUMN "account_fit_analysis" TO "account_search_credits"; 
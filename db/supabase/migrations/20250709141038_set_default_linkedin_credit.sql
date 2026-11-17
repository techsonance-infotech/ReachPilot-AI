-- Migration to update subscription_credits based on current plan from subscriptions table
-- This handles cases where users have multiple subscription_credits entries
-- Only updates active subscriptions with non-expired credit entries

-- First, let's create a function to safely update subscription credits
CREATE OR REPLACE FUNCTION update_subscription_credits_by_plan()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    -- Log the start of the migration
    RAISE NOTICE 'Starting subscription credits update based on current plans...';

    -- Update subscription_credits for Free Tier (plan_id: eae3cb1f-6dac-48e3-acb8-71e66113b0b8)
    UPDATE "public"."subscription_credits" 
    SET 
        -- LinkedIn-specific credits for Free Tier
        linkedin_campaigns = 1,
        linkedin_seats = 1,
        linkedin_connects_per_day = 10,
        linkedin_messages_per_day = 30,
        linkedin_interacts_per_day = 10,
        linkedin_follows_per_day = 10,
        linkedin_leadsearch_per_day = 10,
        linkedin_lead_credits = 200
        WHERE subscription_id IN (
        SELECT s.id 
        FROM "public"."subscriptions" s 
        WHERE s.plan_id = 'eae3cb1f-6dac-48e3-acb8-71e66113b0b8'
        AND s.status = 'active'
    )
    AND (expires_at IS NULL OR expires_at > NOW())
    AND source = 'Plan';

    -- Update subscription_credits for Starter Tier (plan_id: 91b0dafd-9946-44c7-a04c-7cf917662f90)
    UPDATE "public"."subscription_credits" 
    SET 
        -- LinkedIn-specific credits for Starter Tier
        linkedin_campaigns = 3,
        linkedin_seats = 3,
        linkedin_connects_per_day = 20,
        linkedin_messages_per_day = 50,
        linkedin_interacts_per_day = 20,
        linkedin_follows_per_day = 20,
        linkedin_leadsearch_per_day = 20,
        linkedin_lead_credits = 400
            WHERE subscription_id IN (
        SELECT s.id 
        FROM "public"."subscriptions" s 
        WHERE s.plan_id = '91b0dafd-9946-44c7-a04c-7cf917662f90'
        AND s.status = 'active'
    )
    AND (expires_at IS NULL OR expires_at > NOW())
    AND source = 'Plan';

    -- Update subscription_credits for Pro Tier (plan_id: e1aeb64a-96b8-4a53-b3de-b411bb753760)
    UPDATE "public"."subscription_credits" 
    SET 
        -- LinkedIn-specific credits for Pro Tier
        linkedin_campaigns = 10,
        linkedin_seats = 10,
        linkedin_connects_per_day = 50,
        linkedin_messages_per_day = 150,
        linkedin_interacts_per_day = 50,
        linkedin_follows_per_day = 50,
        linkedin_leadsearch_per_day = 50,
        linkedin_lead_credits = 1200
        
    WHERE subscription_id IN (
        SELECT s.id 
        FROM "public"."subscriptions" s 
        WHERE s.plan_id IN('e1aeb64a-96b8-4a53-b3de-b411bb753760', '3dd149ee-6cf2-4379-ba5b-49abc0d3700d')
        AND s.status = 'active'
    )
    AND (expires_at IS NULL OR expires_at > NOW())
    AND source = 'Plan';

    -- Log the completion of the migration
    RAISE NOTICE 'Subscription credits update completed successfully.';
END;
$$;

-- Execute the function to perform the updates
SELECT update_subscription_credits_by_plan();

-- Drop the function as it's no longer needed
DROP FUNCTION update_subscription_credits_by_plan();



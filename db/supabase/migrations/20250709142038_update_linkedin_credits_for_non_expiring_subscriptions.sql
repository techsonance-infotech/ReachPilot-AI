-- Migration to zero out LinkedIn credits for subscription_credits where expires_at IS NULL
-- This fixes credits that are incorrectly active due to missing expiration dates

-- Create function to zero LinkedIn credits for records with NULL expires_at
CREATE OR REPLACE FUNCTION zero_linkedin_credits_for_null_expires()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE NOTICE 'Starting to zero LinkedIn credits for subscription_credits with NULL expires_at...';

    -- Set all LinkedIn credits to 0 for records where expires_at IS NULL
    UPDATE "public"."subscription_credits" 
    SET 
        linkedin_campaigns = 0,
        linkedin_seats = 0,
        linkedin_connects_per_day = 0,
        linkedin_messages_per_day = 0,
        linkedin_interacts_per_day = 0,
        linkedin_follows_per_day = 0,
        linkedin_leadsearch_per_day = 0,
        linkedin_lead_credits = 0,
        updated_at = NOW()
    WHERE expires_at IS NULL;

    RAISE NOTICE 'Zeroed LinkedIn credits for all subscription_credits with NULL expires_at';
END;
$$;

-- Execute the function
SELECT zero_linkedin_credits_for_null_expires();

-- Drop the function after use
DROP FUNCTION zero_linkedin_credits_for_null_expires();

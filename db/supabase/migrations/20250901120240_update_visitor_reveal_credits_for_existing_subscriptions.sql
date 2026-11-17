-- Migration to initialize visitor_reveal_credits for existing subscriptions
-- Combines: (1) set plan-based values for non-expired plan credits
--            (2) zero out visitor_reveal_credits for non-expiring rows (expires_at IS NULL)

CREATE OR REPLACE FUNCTION update_visitor_reveal_credits_for_existing_subscriptions()
RETURNS void
LANGUAGE plpgsql
AS $$
BEGIN
    RAISE NOTICE 'Initializing visitor_reveal_credits for existing subscriptions...';

    -- 1) Set visitor_reveal_credits for active subscriptions where the credit row
    --    is plan-based and not expired (expires_at in the future)
    UPDATE "public"."subscription_credits" AS sc
    SET
        visitor_reveal_credits = COALESCE(p.visitor_reveal_credits, 0),
        updated_at = NOW()
    FROM "public"."subscriptions" AS s
    JOIN "public"."pricing_plans" AS p ON p.id = s.plan_id
    WHERE sc.subscription_id = s.id
      AND s.status = 'active'
      AND sc.source = 'Plan'
      AND sc.expires_at IS NOT NULL
      AND sc.expires_at > NOW();

    -- -- 2) Safety: zero out visitor_reveal_credits for any non-expiring rows
    -- --    (these are typically add-on/non-plan credit rows with expires_at IS NULL)
    -- UPDATE "public"."subscription_credits" AS sc
    -- SET
    --     visitor_reveal_credits = 0,
    --     updated_at = NOW()
    -- WHERE sc.expires_at IS NULL;

    RAISE NOTICE 'visitor_reveal_credits initialization completed successfully.';
END;
$$;

-- Execute and drop the function
SELECT update_visitor_reveal_credits_for_existing_subscriptions();
DROP FUNCTION update_visitor_reveal_credits_for_existing_subscriptions();



DO $$
DECLARE
    workspace RECORD;
    subscription RECORD;
    pricing_plan RECORD;
    result RECORD;
    workspaces_used INTEGER;
BEGIN
    -- Loop through all workspaces
    FOR workspace IN
        SELECT * FROM workspaces
    LOOP
        -- Check if the owner has an active default subscription
        BEGIN
            SELECT *
            INTO subscription
            FROM subscriptions
            WHERE user_id = workspace.owner_id
              AND is_default = true
              AND status = 'active'
            LIMIT 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                -- No active subscription, continue to next step
                subscription := NULL;
        END;

        -- If the subscription exists, update it to 'paused' and is_default to false
        IF subscription IS NOT NULL THEN
            UPDATE subscriptions
            SET status = 'paused',
                is_default = false
            WHERE id = subscription.id;
        END IF;

        -- Fetch the "Custom Plan" plan
        BEGIN
            SELECT *
            INTO pricing_plan
            FROM pricing_plans
            WHERE plan_name = 'Custom Plan'
            LIMIT 1;
        EXCEPTION
            WHEN NO_DATA_FOUND THEN
                -- If Custom Plan is not found, log the error and skip to the next workspace
                RAISE NOTICE 'No Custom Plan found for owner_id: %', workspace.owner_id;
                CONTINUE;
        END;

        -- Insert a new subscription for the owner
        INSERT INTO subscriptions (
            plan_id, end_date, renewal_date, renewal_period, start_date, status, threshold, topup_amount, user_id, is_default
        )
        VALUES (
            pricing_plan.id,
            NOW(),
            NOW(),
            'monthly',
            NOW(),
            'active',
            90,
            0,
            workspace.owner_id,
            true
        )
        RETURNING * INTO result;

        -- Count the number of workspaces used by the owner
        SELECT COUNT(*)
        INTO workspaces_used
        FROM workspaces
        WHERE owner_id = workspace.owner_id;

        -- Insert into subscription_usage
        INSERT INTO subscription_usage (subscription_id, workspaces_used)
        VALUES (result.id, workspaces_used);

        -- Insert into subscription_credits
        INSERT INTO subscription_credits (subscription_id, total_campaign_credits, total_email_credits, total_sequence_credits, total_workspaces_credits)
        VALUES (
            result.id,
            pricing_plan.campaign_limit,
            pricing_plan.email_limit,
            pricing_plan.sequence_limit,
            pricing_plan.workspaces_limit
        );

        -- Update the workspace's subscription_id with the newly created subscription
        UPDATE workspaces
        SET subscription_id = result.id
        WHERE owner_id = workspace.owner_id;
        
    END LOOP;
END $$;

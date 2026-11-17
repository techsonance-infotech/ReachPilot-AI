DO $$
DECLARE
    workspace RECORD;
    subscription RECORD;
    pricing_plan RECORD;
    result RECORD;
    workspaces_used INTEGER;
BEGIN
    -- Select all workspaces
    FOR workspace IN
        SELECT * FROM workspaces
    LOOP
        -- Check if the owner has an active default subscription
        SELECT *
        INTO subscription
        FROM subscriptions
        WHERE user_id = workspace.owner_id
        AND is_default = true
        AND status = 'active'
        LIMIT 1;

        -- If the subscription exists, update the workspace's subscription_id
        IF FOUND THEN
            UPDATE workspaces
            SET subscription_id = subscription.id
            WHERE owner_id = workspace.owner_id;
        ELSE
            -- If no subscription is found, fetch the "Free Trial" plan
            SELECT *
            INTO pricing_plan
            FROM pricing_plans
            WHERE plan_name = 'Free Trial'
            LIMIT 1;

            -- If Free Trial plan not found, log the error and skip to the next iteration
            IF NOT FOUND THEN
                RAISE NOTICE 'No Free Trial plan found for owner_id: %', workspace.owner_id;
                CONTINUE;
            END IF;

            -- Insert a new subscription for the owner
            INSERT INTO subscriptions (plan_id, end_date, renewal_date, renewal_period, start_date, status, threshold, topup_amount, user_id, is_default)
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
        END IF;
    END LOOP;
END $$;

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.check_user_can_access_app()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE 
    workspace_id UUID;
    free_trial_pricing_plan_id UUID;
    new_subscription_id UUID;  -- Variable to store the new subscription id
BEGIN
    BEGIN
        IF EXISTS (
            SELECT
                1
            FROM
                public.user_app_access_permissions
            WHERE
                email = NEW.email
                AND allow_app_access = TRUE
        )
        OR (
            NEW.raw_app_meta_data->>'provider' = 'google'
            AND NOT (NEW.email ILIKE '%@gmail.com')
        ) THEN
            -- Log access check result
            RAISE NOTICE 'User % has access to the app', NEW.email;

            -- Check if the user already has a workspace
            SELECT id INTO workspace_id FROM public.workspaces WHERE owner_id = NEW.id;

            -- If no workspace exists, create one
            IF workspace_id IS NULL THEN
                -- Log before changing session_replication_role
                RAISE NOTICE 'Creating new workspace for user %', NEW.id;
                
                set session_replication_role to replica;
                INSERT INTO public.workspaces (owner_id, name)
                VALUES (NEW.id, 'My Workspace')
                RETURNING id INTO workspace_id;
               
                INSERT INTO public.workspace_users (workspace_id, user_id, role)
                VALUES (workspace_id, NEW.id, 'Owner');
               
                -- Set the created workspace as current
                NEW.raw_app_meta_data := jsonb_set(
                    NEW.raw_app_meta_data, 
                    '{current_workspace_id}', 
                    to_jsonb(workspace_id::TEXT)
                );
                
                -- Select the Custom Plan pricing plan ID
                SELECT id
                INTO free_trial_pricing_plan_id
                FROM public.pricing_plans
                WHERE plan_name = 'Custom Plan';

                -- Throw an error if no plan_id is found
                IF free_trial_pricing_plan_id IS NULL THEN
                    RAISE NOTICE 'No Custom Plan pricing plan found, creating a new one.';
                    INSERT INTO public.pricing_plans (
                        id, plan_name, email_limit, campaign_limit, sequence_limit,
                        linkedin_campaign, gif_email, video_email, feedback_loop,
                        workspaces_limit, newsletter
                    ) VALUES (
                        'eae3cb1f-6dac-48e3-acb8-71e66113b0b8', 'Custom Plan', 100000, 1000, 1000,
                        true, true, true, true,
                        1000, true
                    ) RETURNING id INTO free_trial_pricing_plan_id;
                END IF;
                
                -- Create an entry in the subscription table using the Custom Plan pricing plan ID
                INSERT INTO public.subscriptions (
                    plan_id, end_date,
                    renewal_date, renewal_period, start_date, status,
                    threshold, topup_amount, user_id, workspace_id
                ) VALUES (
                    free_trial_pricing_plan_id, -- using the selected Custom Plan pricing plan ID
                    NOW() + INTERVAL '1 month', -- or your desired value for end_date
                    NOW() + INTERVAL '1 month', -- or your desired value for renewal_date
                    'monthly', -- assuming monthly renewal
                    NOW(), -- start_date
                    'active', -- default status
                    90,
                    0,
                    NEW.id, -- user_id from NEW
                    workspace_id -- the created workspace_id
                ) RETURNING id INTO new_subscription_id;  -- Capture the subscription_id

                -- Add an entry into subscription_usage
                INSERT INTO public.subscription_usage (subscription_id)
                VALUES (new_subscription_id); -- Example usage, adjust as needed
               
            END IF;
    -- Ensure session_replication_role is reset at the end of the function
    set session_replication_role to default;
            RETURN NEW;
        END IF;

        -- can't access app
        RAISE EXCEPTION
	USING HINT = 'Email hasn''t got permission to access the app';

    EXCEPTION
        WHEN OTHERS THEN
            -- Ensure session_replication_role is always set back to default
            set session_replication_role to default;
            RAISE; -- Re-raise the exception
    END;

END;$function$
;

-- Find all workspaces without subscriptions and create one for them
DO $$
DECLARE
    userid UUID;
    free_trial_pricing_plan_id UUID;
    new_subscription_id UUID;
    campaign_credits INTEGER;
    email_credits INTEGER;
    sequence_credits INTEGER;
    workspaces_credits INTEGER;
BEGIN
    -- Loop through all users without subscriptions
    FOR userid IN SELECT id FROM auth.users
    LOOP
        IF NOT EXISTS (SELECT 1 FROM public.subscriptions WHERE user_id = userid) THEN

            -- Select the Custom Plan pricing plan ID
            SELECT id INTO free_trial_pricing_plan_id 
            FROM public.pricing_plans 
            WHERE plan_name = 'Custom Plan';

            -- Throw an error if no plan_id is found
            IF free_trial_pricing_plan_id IS NULL THEN
                RAISE NOTICE 'No Custom Plan pricing plan found, creating a new one.';
                INSERT INTO public.pricing_plans (
                    id, plan_name, email_limit, campaign_limit, sequence_limit,
                    linkedin_campaign, gif_email, video_email, feedback_loop,
                    workspaces_limit, newsletter
                ) VALUES (
                    'eae3cb1f-6dac-48e3-acb8-71e66113b0b8', 'Custom Plan', 100, 1, 1,
                    false, false, false, false,
                    1, false
                ) RETURNING id INTO free_trial_pricing_plan_id;
            END IF;

            -- Create a new subscription for the user using the Custom Plan pricing plan
            INSERT INTO public.subscriptions (
                plan_id, end_date,
                renewal_date, renewal_period, start_date, status,
                threshold, topup_amount, user_id, is_default
            ) VALUES (
                free_trial_pricing_plan_id, -- using the selected Custom Plan pricing plan ID
                NOW() + INTERVAL '1 month', -- or your desired value for end_date
                NOW() + INTERVAL '1 month', -- or your desired value for renewal_date
                'monthly', -- assuming monthly renewal
                NOW(), -- start_date
                'active', -- default status
                90,
                0,
                userid, -- using the user_id from users
                true
            ) RETURNING id INTO new_subscription_id;

            -- Add an entry into subscription_usage
            INSERT INTO public.subscription_usage (subscription_id)
            VALUES (new_subscription_id);

            -- Get the credits for the Custom Plan pricing plan
            SELECT campaign_limit, email_limit, sequence_limit, workspaces_limit
            INTO campaign_credits, email_credits, sequence_credits, workspaces_credits
            FROM public.pricing_plans
            WHERE id = free_trial_pricing_plan_id;

            -- Add an entry into subscription_credits
            INSERT INTO public.subscription_credits (subscription_id, total_campaign_credits, total_email_credits, total_sequence_credits, total_workspaces_credits)
            VALUES (new_subscription_id, campaign_credits, email_credits, sequence_credits, workspaces_credits);

        END IF;
    END LOOP;
END $$;

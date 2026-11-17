alter table "public"."subscriptions" drop constraint "subscriptions_user_id_fkey";

alter table "public"."workspaces" drop constraint "workspaces_subscription_id_fkey";

alter table "public"."subscription_credits" drop column "total_workspaces_credits";

alter table "public"."subscriptions" drop column "user_id";

alter table "public"."workspaces" add constraint "workspaces_subscription_id_fkey" FOREIGN KEY (subscription_id) REFERENCES subscriptions(id) ON DELETE SET NULL not valid;

alter table "public"."workspaces" validate constraint "workspaces_subscription_id_fkey";

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.check_user_can_access_app()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE 
    workspace_id UUID;
    free_plan_pricing_plan_id UUID;
    new_subscription_id UUID;  -- Variable to store the new subscription id
    campaign_credits integer;
    email_credits integer;
    sequence_credits integer;
    workspaces_credits integer;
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
                
                -- Select the Free Plan pricing plan ID
                SELECT id
                INTO free_plan_pricing_plan_id
                FROM public.pricing_plans
                WHERE plan_name = 'Free Plan';

                -- Throw an error if no plan_id is found
                IF free_plan_pricing_plan_id IS NULL THEN
                    RAISE EXCEPTION 'No Free Plan pricing plan found';
                END IF;
                
                -- Create an entry in the subscription table using the Free Plan pricing plan ID
                INSERT INTO public.subscriptions (
                    plan_id, end_date,
                    renewal_date, renewal_period, start_date, status,
                    threshold, topup_amount, is_default
                ) VALUES (
                    free_plan_pricing_plan_id, -- using the selected Free Plan pricing plan ID
                    NOW() + INTERVAL '1 month', -- or your desired value for end_date
                    NOW() + INTERVAL '1 month', -- or your desired value for renewal_date
                    'monthly', -- assuming monthly renewal
                    NOW(), -- start_date
                    'active', -- default status
                    90,
                    0,
                    true
                ) RETURNING id INTO new_subscription_id;  -- Capture the subscription_id

                SELECT campaign_limit, email_limit, sequence_limit, workspaces_limit
                INTO campaign_credits, email_credits, sequence_credits, workspaces_credits
                FROM public.pricing_plans
                WHERE id = free_plan_pricing_plan_id;

                INSERT INTO public.subscription_credits (subscription_id, total_campaign_credits, total_email_credits, total_sequence_credits) VALUES(new_subscription_id, campaign_credits, email_credits, sequence_credits);

                 -- Update the workspace and add new_subscription_id to subscription_id column
                UPDATE public.workspaces
                SET subscription_id = new_subscription_id
                WHERE id = workspace_id;
               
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



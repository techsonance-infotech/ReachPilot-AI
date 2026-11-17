set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.check_user_can_access_app()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$DECLARE 
    workspace_id UUID;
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
                
                -- Create an entry in the subscription table
                INSERT INTO public.subscriptions (
                    plan_id, end_date,
                    renewal_date, renewal_period, start_date, status,
                    threshold, topup_amount, user_id, workspace_id
                ) VALUES (
                    '3445467f-6a57-4d67-a4db-5d5f17db3546', -- assuming id is a UUID
                    NOW() + INTERVAL '1 month', -- or your desired value for end_date
                    NOW() + INTERVAL '1 month', -- or your desired value for renewal_date
                    'monthly', -- assuming monthly renewal
                    NOW(), -- start_date
                    'active', -- default status
                    90,
                    0,
                    NEW.id, -- user_id from NEW
                    workspace_id -- the created workspace_id
                );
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



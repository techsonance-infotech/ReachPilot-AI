-- Add visitor_reveal_credits to the signup trigger function
-- This fixes the issue where new signups don't get visitor credits

-- Drop the existing trigger first (since it depends on the function)
DROP TRIGGER IF EXISTS "check_user_can_access_app" ON "auth"."users";

-- Now drop the existing trigger function
DROP FUNCTION IF EXISTS public.check_user_can_access_app();

-- Recreate the trigger function with visitor_reveal_credits
CREATE OR REPLACE FUNCTION public.check_user_can_access_app()
RETURNS TRIGGER AS $$
DECLARE 
    workspace_id UUID;
    free_plan_pricing_plan_id UUID;
    new_subscription_id UUID;
    _campaign_credits integer;
    _email_credits integer;
    _customer_fit_credits integer;
    _lead_enrichment_credits integer;
    _lead_search_credits integer;
    _video_credits integer;
    _email_warmup_credits integer;
    _workspace_credits integer;
    _seat_credits integer;
    _ab_tests integer;
    _advanced_analytics boolean;
    _chat_support boolean;
    _export_capabilities boolean;
    _hubspot_integration boolean;
    _reachpilot_emails_per_month integer;
    _reachpilot_leads_per_month integer;
    _linkedin_credits integer;
    _salesforce_integration boolean;
    _uploaded_contacts_per_month integer;
    _ai_research_credits real;
    _visitor_reveal_credits integer;
    -- LinkedIn-specific credits
    _linkedin_campaigns integer;
    _linkedin_seats integer;
    _linkedin_connects_per_day integer;
    _linkedin_messages_per_day integer;
    _linkedin_interacts_per_day integer;
    _linkedin_follows_per_day integer;
    _linkedin_leadsearch_per_day integer;
    _linkedin_lead_credits integer;
BEGIN
    BEGIN
        -- UPDATED: Open app access with business email validation
        -- Allow access for:
        -- 1. Google OAuth with non-Gmail business emails
        -- 2. Microsoft OAuth with non-free Microsoft domains (outlook.com, hotmail.com, live.com, msn.com)
        -- 3. Email/password users (validated by verify-email endpoint)
        IF (
            -- Google OAuth: Allow non-Gmail business emails
            NEW.raw_app_meta_data->>'provider' = 'google'
            AND NOT (NEW.email ILIKE '%@gmail.com')
        ) OR (
            -- Microsoft OAuth: Block free Microsoft domains
            NEW.raw_app_meta_data->>'provider' = 'azure'
            AND NOT (
                NEW.email ILIKE '%@outlook.com' OR 
                NEW.email ILIKE '%@hotmail.com' OR 
                NEW.email ILIKE '%@live.com' OR 
                NEW.email ILIKE '%@msn.com'
            )
        ) OR (
            -- Email/password users: All allowed (validated by verify-email endpoint)
            NEW.raw_app_meta_data->>'provider' = 'email'
        ) THEN
            RAISE NOTICE 'User % has access to the app (provider: %)', NEW.email, NEW.raw_app_meta_data->>'provider';

            SELECT id INTO workspace_id FROM public.workspaces WHERE owner_id = NEW.id;

            IF workspace_id IS NULL THEN
                RAISE NOTICE 'Creating new workspace for user % (email: %)', NEW.id, NEW.email;
                
                set session_replication_role to replica;
                INSERT INTO public.workspaces (owner_id, name)
                VALUES (NEW.id, 'My Workspace')
                RETURNING id INTO workspace_id;
               
                INSERT INTO public.workspace_users (workspace_id, user_id, role)
                VALUES (workspace_id, NEW.id, 'Owner');
               
                NEW.raw_app_meta_data := jsonb_set(
                    NEW.raw_app_meta_data, 
                    '{current_workspace_id}', 
                    to_jsonb(workspace_id::TEXT)
                );
                
                SELECT id
                INTO free_plan_pricing_plan_id
                FROM public.pricing_plans
                WHERE plan_name = 'Free Forever';

                IF free_plan_pricing_plan_id IS NULL THEN
                    RAISE NOTICE 'ERROR: No Free Forever pricing plan found for user %', NEW.email;
                    RAISE EXCEPTION 'No Free Forever pricing plan found';
                END IF;
                
                INSERT INTO public.subscriptions (
                    plan_id, end_date,
                    renewal_date, renewal_period, start_date, status,
                    threshold, topup_amount, is_default
                ) VALUES (
                    free_plan_pricing_plan_id,
                    NOW() + INTERVAL '1 month',
                    NOW() + INTERVAL '1 month',
                    'monthly',
                    NOW(),
                    'active',
                    90,
                    0,
                    true
                ) RETURNING id INTO new_subscription_id;

                SELECT 
                    campaign_credits,
                    email_credits,
                    customer_fit_credits,
                    lead_enrichment_credits,
                    lead_search_credits,
                    video_credits,
                    email_warmup_credits,
                    workspace_credits,
                    seat_credits,
                    ab_tests,
                    advanced_analytics,
                    chat_support,
                    export_capabilities,
                    hubspot_integration,
                    reachpilot_emails_per_month,
                    reachpilot_leads_per_month,
                    linkedin_credits,
                    salesforce_integration,
                    uploaded_contacts_per_month,
                    ai_research_credits,
                    visitor_reveal_credits,
                    -- LinkedIn-specific credits
                    COALESCE(linkedin_campaigns, 0),
                    COALESCE(linkedin_seats, 0),
                    COALESCE(linkedin_connects_per_day, 0),
                    COALESCE(linkedin_messages_per_day, 0),
                    COALESCE(linkedin_interacts_per_day, 0),
                    COALESCE(linkedin_follows_per_day, 0),
                    COALESCE(linkedin_leadsearch_per_day, 0),
                    COALESCE(linkedin_lead_credits, 0)
                INTO 
                    _campaign_credits,
                    _email_credits,
                    _customer_fit_credits,
                    _lead_enrichment_credits,
                    _lead_search_credits,
                    _video_credits,
                    _email_warmup_credits,
                    _workspace_credits,
                    _seat_credits,
                    _ab_tests,
                    _advanced_analytics,
                    _chat_support,
                    _export_capabilities,
                    _hubspot_integration,
                    _reachpilot_emails_per_month,
                    _reachpilot_leads_per_month,
                    _linkedin_credits,
                    _salesforce_integration,
                    _uploaded_contacts_per_month,
                    _ai_research_credits,
                    _visitor_reveal_credits,
                    -- LinkedIn-specific credits
                    _linkedin_campaigns,
                    _linkedin_seats,
                    _linkedin_connects_per_day,
                    _linkedin_messages_per_day,
                    _linkedin_interacts_per_day,
                    _linkedin_follows_per_day,
                    _linkedin_leadsearch_per_day,
                    _linkedin_lead_credits
                FROM public.pricing_plans
                WHERE id = free_plan_pricing_plan_id;

                INSERT INTO public.subscription_credits (
                    subscription_id,
                    campaign_credits,
                    email_credits,
                    customer_fit_credits,
                    lead_enrichment_credits,
                    lead_search_credits,
                    video_credits,
                    email_warmup_credits,
                    workspace_credits,
                    seat_credits,
                    ab_tests,
                    advanced_analytics,
                    chat_support,
                    export_capabilities,
                    hubspot_integration,
                    reachpilot_emails_per_month,
                    reachpilot_leads_per_month,
                    linkedin_credits,
                    salesforce_integration,
                    uploaded_contacts_per_month,
                    ai_research_credits,
                    visitor_reveal_credits,
                    source,
                    -- LinkedIn-specific credits
                    linkedin_campaigns,
                    linkedin_seats,
                    linkedin_connects_per_day,
                    linkedin_messages_per_day,
                    linkedin_interacts_per_day,
                    linkedin_follows_per_day,
                    linkedin_leadsearch_per_day,
                    linkedin_lead_credits
                ) VALUES (
                    new_subscription_id,
                    _campaign_credits,
                    _email_credits,
                    _customer_fit_credits,
                    _lead_enrichment_credits,
                    _lead_search_credits,
                    _video_credits,
                    _email_warmup_credits,
                    _workspace_credits,
                    _seat_credits,
                    _ab_tests,
                    _advanced_analytics,
                    _chat_support,
                    _export_capabilities,
                    _hubspot_integration,
                    _reachpilot_emails_per_month,
                    _reachpilot_leads_per_month,
                    _linkedin_credits,
                    _salesforce_integration,
                    _uploaded_contacts_per_month,
                    _ai_research_credits,
                    _visitor_reveal_credits,
                    'Plan',
                    -- LinkedIn-specific credits
                    _linkedin_campaigns,
                    _linkedin_seats,
                    _linkedin_connects_per_day,
                    _linkedin_messages_per_day,
                    _linkedin_interacts_per_day,
                    _linkedin_follows_per_day,
                    _linkedin_leadsearch_per_day,
                    _linkedin_lead_credits
                );

                UPDATE public.workspaces
                SET subscription_id = new_subscription_id
                WHERE id = workspace_id;

                INSERT INTO public.subscription_credit_usages (subscription_id) VALUES(new_subscription_id);

                RAISE NOTICE 'SUCCESS: Workspace setup completed for user % (workspace: %, subscription: %)', NEW.email, workspace_id, new_subscription_id;
               
            ELSE
                RAISE NOTICE 'User % already has workspace %', NEW.email, workspace_id;
            END IF;

            set session_replication_role to default;
            RETURN NEW;
        ELSE
            -- User doesn't have app access - blocked due to free email domain
            RAISE NOTICE 'User % blocked - using free email domain (provider: %)', NEW.email, NEW.raw_app_meta_data->>'provider';
            RAISE EXCEPTION 'Only business emails are allowed to prevent spam. Contact help@reachpilot.ai if you need to sign in.';
        END IF;

    EXCEPTION
        WHEN OTHERS THEN
            set session_replication_role to default;
            RAISE NOTICE 'ERROR in check_user_can_access_app for user %: %', NEW.email, SQLERRM;
            RAISE;
    END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate the trigger
CREATE TRIGGER "check_user_can_access_app" 
    BEFORE INSERT ON "auth"."users" 
    FOR EACH ROW 
    EXECUTE FUNCTION "public"."check_user_can_access_app"();

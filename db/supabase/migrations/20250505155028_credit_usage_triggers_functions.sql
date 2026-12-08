alter type "public"."credit_type" rename to "credit_type__old_version_to_be_dropped";

create type "public"."credit_type" as enum ('bundle_credits','account_fit_analysis', 'account_search_credits', 'video_credits', 'email_warmup_credits', 'lead_enrichment_credits', 'customer_fit_credits', 'lead_search_credits', 'one_time_setup_credits', 'campaign_credits', 'email_credits', 'workspace_credits', 'seat_credits', 'linkedin_credits', 'uploaded_contacts_per_month', 'reachpilot_leads_per_month', 'reachpilot_emails_per_month', 'ab_tests');

alter table "public"."credit_usage_transactions" alter column credit_type type "public"."credit_type" using credit_type::text::"public"."credit_type";

drop type "public"."credit_type__old_version_to_be_dropped";


alter table "public"."subscription_credit_usages" add column "ab_tests" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "campaign_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "email_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "reachpilot_emails_per_month" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "reachpilot_leads_per_month" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "linkedin_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "seat_credits" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "uploaded_contacts_per_month" integer not null default 0;

alter table "public"."subscription_credit_usages" add column "workspace_credits" integer not null default 0;


set check_function_bodies = off;


CREATE OR REPLACE FUNCTION public.handle_email_sent_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$DECLARE
    sub_id TEXT;
BEGIN
    -- Only proceed if the new status is 'sent'
    IF NEW.status = 'Sent' THEN
        -- Get subscription_id from workspace
        SELECT subscription_id INTO sub_id
        FROM workspaces
        WHERE id = NEW.workspace_id;

        -- If subscription_id is found, insert into credit_usage_transactions
        IF sub_id IS NOT NULL THEN
            INSERT INTO credit_usage_transactions (
                subscription_id,
                amount,
                credit_type,
                description,
                created_at
            )
            VALUES (
                sub_id::uuid,
                1,
                'email_credits',
                -- 'email_warmup_credits',
                NEW.mailbox_id,
                NOW()
            );
        END IF;
    END IF;

    RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.handle_email_test_prompt_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$DECLARE
  v_subscription_id UUID;
BEGIN
  -- Fetch the subscription_id using the workspace_id
  SELECT subscription_id
  INTO v_subscription_id
  FROM workspaces
  WHERE id = NEW.workspace_id::UUID;

  -- Insert a credit usage transaction if the subscription_id is found
  IF v_subscription_id IS NOT NULL THEN
    INSERT INTO credit_usage_transactions (
      subscription_id,
      amount,
      credit_type,
      description,
      created_at
    ) VALUES (
      v_subscription_id,
      1,
      'ab_tests',
      COALESCE(NEW.email_prompt_type::text, ''),
      NOW()
    );
  END IF;

  RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.handle_imported_contact_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_subscription_id UUID;
BEGIN
  -- Fetch the subscription_id using workspace_id
  SELECT subscription_id
  INTO v_subscription_id
  FROM workspaces
  WHERE id = NEW.workspace_id::UUID;

  -- Insert a credit transaction if subscription_id is found
  IF v_subscription_id IS NOT NULL THEN
    INSERT INTO credit_usage_transactions (
      subscription_id,
      amount,
      credit_type,
      description,
      created_at
    ) VALUES (
      v_subscription_id,
      1,
      'uploaded_contacts_per_month',
      'imported_contacts',
      NOW()
    );
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_linkedin_account_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  v_subscription_id UUID;
BEGIN
  -- Fetch subscription_id from workspaces using workspace_id
  SELECT subscription_id
  INTO v_subscription_id
  FROM workspaces
  WHERE id = NEW.workspace_id::UUID;

  -- Insert into credit_usage_transactions if subscription_id exists
  IF v_subscription_id IS NOT NULL THEN
    INSERT INTO credit_usage_transactions (
      subscription_id,
      amount,
      credit_type,
      description,
      created_at
    ) VALUES (
      v_subscription_id,
      1,
      'linkedin_credits',
      NEW.linkedin_url,
      NOW()
    );
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_video_success_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$DECLARE
    sub_id TEXT;
BEGIN
    -- Only proceed if video_status is 'SUCCESS'
    -- IF NEW.video_status = 'SUCCESS' THEN
    IF (TG_OP = 'INSERT' OR (OLD.video_status IS DISTINCT FROM NEW.video_status))
   AND NEW.video_status = 'SUCCESS' THEN
        -- Get the subscription_id from workspace table
        SELECT subscription_id INTO sub_id
        FROM workspaces
        WHERE id = NEW.workspace_id;

        -- Only insert if subscription_id is found
        IF sub_id IS NOT NULL THEN
            INSERT INTO credit_usage_transactions (
                subscription_id,
                amount,
                credit_type,
                description,
                created_at
            )
            VALUES (
                sub_id::uuid,
                1,
                'video_credits',
                NEW.video_url,
                NOW()
            );
        END IF;
    END IF;

    RETURN NEW;
END;$function$
;



CREATE OR REPLACE FUNCTION public.track_credit_usage_count()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
BEGIN
    -- Build and execute the dynamic UPDATE
    EXECUTE format(
        'UPDATE subscription_credit_usages SET %I = %I + $1 WHERE subscription_id = $2',
        new.credit_type,
        new.credit_type
    )
    USING new.amount, new.subscription_id;

    RETURN new;
END;
$function$;



CREATE TRIGGER trigger_video_success_credit AFTER INSERT OR UPDATE ON public.campaign_videos FOR EACH ROW EXECUTE FUNCTION handle_video_success_credit_usage();


CREATE TRIGGER trigger_on_email_test_prompt_insert AFTER INSERT ON public.email_test_prompts FOR EACH ROW EXECUTE FUNCTION handle_email_test_prompt_insert();

CREATE TRIGGER trigger_credit_usage_on_email_sent AFTER INSERT OR UPDATE ON public.emails FOR EACH ROW EXECUTE FUNCTION handle_email_sent_credit_usage();

CREATE TRIGGER trg_after_imported_contact_insert AFTER INSERT ON public.imported_contacts FOR EACH ROW EXECUTE FUNCTION handle_imported_contact_insert();

CREATE TRIGGER trigger_on_linkedin_account_insert AFTER INSERT ON public.linkedin_accounts FOR EACH ROW EXECUTE FUNCTION handle_linkedin_account_insert();





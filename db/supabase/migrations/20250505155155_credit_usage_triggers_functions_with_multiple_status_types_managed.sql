drop trigger if exists "trigger_video_success_credit" on "public"."campaign_videos";

drop trigger if exists "trigger_on_email_test_prompt_insert" on "public"."email_test_prompts";

drop function if exists "public"."handle_email_test_prompt_insert"();

drop function if exists "public"."handle_video_success_credit_usage"();


set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.handle_campaign_video_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
    sub_id UUID;
BEGIN
    -- Check for new video or status change
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.video_status IS DISTINCT FROM NEW.video_status) THEN

        -- Specifically handle PROCESSING status to ensure credit entry
        IF NEW.video_status = 'PROCESSING' THEN
            SELECT subscription_id INTO sub_id
            FROM workspaces
            WHERE id = NEW.workspace_id;

            IF sub_id IS NOT NULL THEN
                INSERT INTO credit_usage_transactions (
                    subscription_id,
                    amount,
                    credit_type,
                    description,
                    created_at
                )
                VALUES (
                    sub_id,
                    1,
                    'video_credits',
                    NEW.id::text,
                    NOW()
                );
            END IF;
        END IF;

        -- DELETE if new status is ERROR or CANCELED
        IF NEW.video_status IN ('ERROR', 'CANCELED') THEN
            SELECT subscription_id INTO sub_id
            FROM workspaces
            WHERE id = NEW.workspace_id;

            IF sub_id IS NOT NULL THEN
                DELETE FROM credit_usage_transactions
                WHERE subscription_id = sub_id
                  AND credit_type = 'video_credits'
                  AND description = NEW.id::text;
            END IF;
        END IF;

    END IF;

    RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_custom_email_test_prompt_insert()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$DECLARE
  v_subscription_id UUID;
BEGIN
  -- Only proceed if the inserted row has prompt_type = 'custom'
  IF NEW.prompt_type = 'custom' THEN
    -- Fetch subscription_id from the workspace table using workspace_id
    SELECT subscription_id
    INTO v_subscription_id
    FROM workspaces
    WHERE id = NEW.workspace_id::UUID;

    -- Insert a record in credit_usage_transactions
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
      NEW.id::TEXT,
      NOW()
    );
  END IF;

  RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.handle_video_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
    sub_id UUID;
BEGIN
    -- Insert case: if status is SUCCESS or PROCESSING
    IF TG_OP = 'INSERT' OR (TG_OP = 'UPDATE' AND OLD.video_status IS DISTINCT FROM NEW.video_status) THEN

        -- INSERT if new status is SUCCESS or PROCESSING
        IF NEW.video_status IN ('SUCCESS', 'PROCESSING') THEN
            SELECT subscription_id INTO sub_id
            FROM workspaces
            WHERE id = NEW.workspace_id;

            IF sub_id IS NOT NULL THEN
                INSERT INTO credit_usage_transactions (
                    subscription_id,
                    amount,
                    credit_type,
                    description,
                    created_at
                )
                VALUES (
                    sub_id,
                    1,
                    'video_credits',
                    NEW.id::text,
                    NOW()
                );
            END IF;
        END IF;

        -- DELETE if new status is ERROR or CANCELED
        IF NEW.video_status IN ('ERROR', 'CANCELED') THEN
            SELECT subscription_id INTO sub_id
            FROM workspaces
            WHERE id = NEW.workspace_id;

            IF sub_id IS NOT NULL THEN
                DELETE FROM credit_usage_transactions
                WHERE subscription_id = sub_id
                  AND credit_type = 'video_credits'
                  AND description = NEW.id::text;
            END IF;
        END IF;

    END IF;

    RETURN NEW;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.handle_email_sent_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  sub_id UUID;
BEGIN
  -- Handle INSERT: if status is 'Sent' or 'Preview'
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('Sent', 'Preview') THEN
      SELECT subscription_id INTO sub_id
      FROM workspaces
      WHERE id = NEW.workspace_id;

      IF sub_id IS NOT NULL THEN
        INSERT INTO credit_usage_transactions (
          subscription_id,
          amount,
          credit_type,
          description,
          created_at
        )
        VALUES (
          sub_id,
          1,
          'email_credits',
          NEW.id::text, -- email ID as description
          NOW()
        );
      END IF;
    END IF;
  END IF;

  -- Handle UPDATE: if status changed to 'Cancelled' or 'Failed'
  IF TG_OP = 'UPDATE' THEN
    IF NEW.status IN ('Cancelled', 'Failed')
      AND OLD.status NOT IN ('Cancelled', 'Failed') THEN

      SELECT subscription_id INTO sub_id
      FROM workspaces
      WHERE id = NEW.workspace_id;

      IF sub_id IS NOT NULL THEN
        DELETE FROM credit_usage_transactions
        WHERE subscription_id = sub_id
          AND credit_type = 'email_credits'
          AND description = NEW.id::text;
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$function$
;

CREATE OR REPLACE TRIGGER trigger_video_success_credit AFTER INSERT OR UPDATE ON public.campaign_videos FOR EACH ROW EXECUTE FUNCTION handle_campaign_video_credit_usage();

CREATE OR REPLACE TRIGGER trigger_on_email_test_prompt_insert AFTER INSERT ON public.email_test_prompts FOR EACH ROW EXECUTE FUNCTION handle_custom_email_test_prompt_insert();



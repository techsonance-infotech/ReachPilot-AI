set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.handle_email_sent_credit_usage()
 RETURNS trigger
 LANGUAGE plpgsql
AS $function$
DECLARE
  sub_id UUID;
BEGIN
  -- Handle INSERT: if status is 'Sent' or 'Preview' or 'Scheduled'
  IF TG_OP = 'INSERT' THEN
    IF NEW.status IN ('Sent', 'Preview','Scheduled') THEN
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



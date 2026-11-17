set check_function_bodies = off;

-- CREATE OR REPLACE FUNCTION public.insert_credit_transaction_for_workspace()
--  RETURNS trigger
--  LANGUAGE plpgsql
-- AS $function$
-- BEGIN
--   -- INSERT case: If subscription_id is present at creation
--   PERFORM set_config('role', 'authenticated', true);
--   IF TG_OP = 'INSERT' THEN
--     IF NEW.subscription_id IS NOT NULL THEN
--       INSERT INTO credit_usage_transactions (
--         subscription_id,
--         amount,
--         credit_type,
--         description
--       )
--       VALUES (
--         NEW.subscription_id::uuid,
--         1,
--         'workspace_credits',
--         NEW.id::text
--       );
--     END IF;

--   -- UPDATE case: If subscription_id was NULL and now has a value
--   ELSIF TG_OP = 'UPDATE' THEN
--     IF OLD.subscription_id IS NULL AND NEW.subscription_id IS NOT NULL THEN
--       INSERT INTO credit_usage_transactions (
--         subscription_id,
--         amount,
--         credit_type,
--         description
--       )
--       VALUES (
--         NEW.subscription_id::uuid,
--         1,
--         'workspace_credits',
--         NEW.id::text
--       );
--     END IF;
--   END IF;

--   RETURN NEW;
-- END;
-- $function$
-- ;

CREATE OR REPLACE FUNCTION insert_credit_transaction_for_workspace()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- insert only if subscription_id is newly added
  IF (TG_OP = 'INSERT' AND NEW.subscription_id IS NOT NULL)
     OR (TG_OP = 'UPDATE' AND OLD.subscription_id IS NULL AND NEW.subscription_id IS NOT NULL) THEN

    INSERT INTO credit_usage_transactions (
      subscription_id,
      amount,
      credit_type,
      description
    )
    VALUES (
      NEW.subscription_id::uuid,
      1,
      'workspace_credits',
      NEW.id::text
    );
  END IF;

  RETURN NEW;
END;
$$;


CREATE TRIGGER trigger_workspace_insert AFTER INSERT ON public.workspaces FOR EACH ROW EXECUTE FUNCTION insert_credit_transaction_for_workspace();



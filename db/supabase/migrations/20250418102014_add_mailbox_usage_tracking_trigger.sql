set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.increment_mailbox_usage()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
    UPDATE subscription_credit_usages 
    SET mailboxes_used = mailboxes_used + 1 
    WHERE subscription_id = (
        SELECT subscription_id 
        FROM public.workspaces 
        WHERE id = new.workspace_id
    );

    return new;
END;$function$
;

CREATE TRIGGER increment_mailbox_usage AFTER INSERT ON public.mailboxes FOR EACH ROW EXECUTE FUNCTION increment_mailbox_usage();



set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_campaign_account_quanity(included_domain_list_id uuid, excluded_domain_list_id uuid DEFAULT NULL)
 RETURNS integer
 LANGUAGE plpgsql
AS $function$BEGIN

RETURN (
    SELECT COUNT(DISTINCT include_domains.name)::integer
    FROM imported_domains include_domains
    WHERE include_domains.list_id = included_domain_list_id  -- Include list ID parameter
      AND (
        excluded_domain_list_id IS NULL -- If no exclude list, include all domains
        OR include_domains.name NOT IN ( -- If exclude list is provided, exclude domains from the include list
        SELECT exclude_domains.name 
        FROM imported_domains exclude_domains 
        WHERE exclude_domains.list_id = excluded_domain_list_id
      ))
);

END;$function$
;



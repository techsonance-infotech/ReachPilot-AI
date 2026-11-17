set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_top_csv_job_titles(p_workspace_id uuid, p_list_id uuid, p_limit integer DEFAULT 10)
 RETURNS TABLE(job_title character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT ic.job_title varchar
    FROM imported_contacts ic
    WHERE ic.job_title IS NOT NULL
      AND ic.job_title <> ''
      AND ic.workspace_id = p_workspace_id
      AND ic.list_id = p_list_id
    GROUP BY ic.job_title
    ORDER BY COUNT(*) DESC
    LIMIT p_limit;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_top_hubspot_job_titles(p_workspace_id uuid, p_list_id integer, p_limit integer DEFAULT 10)
 RETURNS TABLE(job_title character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT hc.jobtitle as job_title
    FROM hubspot_contacts hc
    WHERE hc.jobtitle IS NOT NULL
      AND hc.jobtitle <> ''
      AND hc.workspace_id = p_workspace_id
      AND hc.list_id = p_list_id
    GROUP BY hc.jobtitle
    ORDER BY COUNT(*) DESC
    LIMIT p_limit;
END;
$function$
;

CREATE OR REPLACE FUNCTION public.get_top_salesforce_job_titles(p_workspace_id uuid, p_campaign_id character varying, p_limit integer DEFAULT 10)
 RETURNS TABLE(job_title character varying)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    SELECT scm.title as job_title
    FROM salesforce_campaign_members scm
    WHERE scm.title IS NOT NULL
      AND scm.title <> ''
      AND scm.workspace_id = p_workspace_id
      AND scm.campaign_id = p_campaign_id
    GROUP BY scm.title
    ORDER BY COUNT(*) DESC
    LIMIT p_limit;
END;
$function$
;



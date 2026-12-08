drop function if exists "public"."get_campaign_list_with_stats"(workspaceid uuid);

set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_campaign_list_with_stats(workspaceid uuid)
 RETURNS TABLE(campaign_id uuid, type campaign_type, name character varying, status campaign_status, emails_sent bigint, scheduled bigint, "cancelled" bigint, opens bigint, link_clicks bigint, unsubscribes bigint, replies bigint, bounces bigint, open_rate numeric, reply_rate numeric, click_rate numeric, unsubscribe_rate numeric, bounce_rate numeric, metadata json, url_submitted character varying, "total_emails" bigint)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
        WITH unique_events AS (
            SELECT DISTINCT ON (e.id, eae.type)
                e.id AS email_id,
                eae.type
            FROM
                emails e
            LEFT JOIN
                email_activity_events eae ON e.id = eae.email_id
            WHERE
                e.workspace_id = workspaceid
            AND
                eae.type IS NOT NULL
        )
        SELECT
            c.id AS campaign_id, c.type,
            c.name,
            c.status,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) AS emails_sent,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END), 0) AS scheduled,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Cancelled' THEN e.id END), 0) AS cancelled,
            COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END), 0) AS opens,
            COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END), 0) AS link_clicks,
            COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END), 0) AS unsubscribes,
            COALESCE(SUM(CASE WHEN ue.type = 'Reply' THEN 1 ELSE 0 END), 0) AS replies,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END), 0) AS bounces,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS open_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Reply' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS reply_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS click_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS unsubscribe_rate,
            ROUND(
                COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 0),
                2
            ) AS bounce_rate,
            c.metadata,
            c.url_submitted,
            COALESCE(COUNT(DISTINCT e.id), 0) AS total_emails
        FROM
            campaigns c
        LEFT JOIN
            emails e ON e.campaign_id = c.id AND from_email != 'hello@reachpilot.ai'
        LEFT JOIN
            unique_events ue ON ue.email_id = e.id
        WHERE
            c.workspace_id = workspaceid
        GROUP BY
            c.id, c.name, c.status, c.type;
END;
$function$
;
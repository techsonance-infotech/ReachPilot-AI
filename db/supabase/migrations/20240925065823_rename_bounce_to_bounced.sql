ALTER TYPE "public"."email_activity_event" RENAME VALUE 'Bounce' TO 'Bounced';

ALTER TYPE "public"."email_sentiment" RENAME VALUE 'Bounce' TO 'Bounced';

UPDATE "public"."emails"
SET "sentiments" = array_replace("sentiments", 'Bounce', 'Bounced')
WHERE 'Bounce' = ANY("sentiments");

CREATE OR REPLACE FUNCTION "public"."get_campaign_list_with_stats"(workspaceid uuid)
 RETURNS TABLE(campaign_id uuid, name character varying, status campaign_status, emails_sent bigint, scheduled bigint, cancelled bigint, opens bigint, link_clicks bigint, unsubscribes bigint, replies bigint, bounces bigint, open_rate numeric, reply_rate numeric, click_rate numeric, unsubscribe_rate numeric, bounce_rate numeric, cancel_rate numeric, stop_rate numeric, metadata json, url_submitted character varying, total_emails bigint, lead_count bigint, stopped bigint)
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
        ),
        cancelled_contacts AS (
            SELECT
                c.id AS campaign_id,
                COUNT(DISTINCT e.contact_id) AS cancelled_count
            FROM
                campaigns c
            LEFT JOIN
                emails e ON e.campaign_id = c.id AND e.status = 'Cancelled'
            WHERE
                c.workspace_id = workspaceid
            GROUP BY
                c.id
        ),
        stopped_contacts AS (
            SELECT
                c.id AS campaign_id,
                COUNT(DISTINCT e.contact_id) AS stopped_count
            FROM
                campaigns c
            LEFT JOIN
                emails e ON e.campaign_id = c.id
            WHERE
                c.workspace_id = workspaceid
                AND 'Positive' = ANY(e.sentiments)
            GROUP BY
                c.id
        )
        SELECT
            c.id AS campaign_id,
            c.name,
            c.status,
            COALESCE(COUNT(DISTINCT CASE WHEN 'Sent' = e.status OR 'Bounced' = ANY(e.sentiments) THEN e.id END), 0) AS emails_sent,
            COALESCE(COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END), 0) AS scheduled,
            COALESCE(cc.cancelled_count, 0) AS cancelled,
            COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END), 0) AS opens,
            COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END), 0) AS link_clicks,
            COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END), 0) AS unsubscribes,
            COALESCE(COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END), 0) AS replies,
            COALESCE(COUNT(DISTINCT CASE WHEN 'Bounced' = ANY(e.sentiments) THEN e.id END), 0) AS bounces,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Open' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN 'Sent' = ANY(e.sentiments) THEN e.id END), 0) * 100, 0),
                2
            ) AS open_rate,
            ROUND(
                COALESCE(COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN 'Sent' = ANY(e.sentiments) THEN e.id END), 0) * 100, 0),
                2
            ) AS reply_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'LinkClick' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN 'Sent' = ANY(e.sentiments) THEN e.id END), 0) * 100, 0),
                2
            ) AS click_rate,
            ROUND(
                COALESCE(SUM(CASE WHEN ue.type = 'Unsubscribe' THEN 1 ELSE 0 END)::numeric / NULLIF(COUNT(DISTINCT e.contact_id), 0) * 100, 0),
                2
            ) AS unsubscribe_rate,
            ROUND(
                COALESCE(COUNT(DISTINCT CASE WHEN 'Bounced' = ANY(e.sentiments) THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN 'Sent' = ANY(e.sentiments) THEN e.id END), 0) * 100, 0),
                2
            ) AS bounce_rate,
            ROUND(
                COALESCE(cc.cancelled_count::numeric / NULLIF(COUNT(DISTINCT e.contact_id), 0) * 100, 0),
                2
            ) AS cancel_rate,
            ROUND(
                COALESCE(sc.stopped_count::numeric / NULLIF(COUNT(DISTINCT e.contact_id), 0) * 100, 0),
                2
            ) AS stop_rate,
            c.metadata,
            c.url_submitted,
            COALESCE(COUNT(DISTINCT e.id), 0) AS total_emails,
            COUNT(DISTINCT e.contact_id) AS lead_count,
            COALESCE(sc.stopped_count, 0) AS stopped
        FROM
            campaigns c
        LEFT JOIN
            emails e ON e.campaign_id = c.id AND from_email != 'hello@reachpilot.ai'
        LEFT JOIN
            unique_events ue ON ue.email_id = e.id
        LEFT JOIN
            cancelled_contacts cc ON cc.campaign_id = c.id
        LEFT JOIN
            stopped_contacts sc ON sc.campaign_id = c.id
        WHERE
            c.workspace_id = workspaceid
        GROUP BY
            c.id, c.name, c.status, cc.cancelled_count, sc.stopped_count;
END;
$function$
;

CREATE INDEX IF NOT EXISTS campaigns_workspace_id_idx ON public.campaigns USING btree (workspace_id);

CREATE INDEX IF NOT EXISTS campaign_contacts_campaign_id_idx ON public.campaign_contacts USING btree (campaign_id);

CREATE INDEX IF NOT EXISTS email_activity_events_email_id_idx ON public.email_activity_events USING btree (email_id);

CREATE INDEX IF NOT EXISTS emails_campaign_id_idx ON public.emails USING btree (campaign_id);

CREATE INDEX IF NOT EXISTS emails_workspace_id_idx ON public.emails USING btree (workspace_id);

set check_function_bodies = off;

DROP FUNCTION IF EXISTS "public"."get_campaign_list_with_stats"(workspaceid uuid);

CREATE OR REPLACE FUNCTION "public"."get_campaign_list_with_stats"(workspaceid uuid)
RETURNS TABLE(
    campaign_id uuid, 
    type campaign_type, 
    name character varying, 
    status campaign_status, 
    emails_sent bigint, 
    scheduled bigint, 
    cancelled bigint, 
    opens bigint, 
    link_clicks bigint, 
    unsubscribes bigint, 
    replies bigint, 
    bounces bigint, 
    open_rate numeric, 
    reply_rate numeric, 
    click_rate numeric, 
    unsubscribe_rate numeric, 
    bounce_rate numeric, 
    cancel_rate numeric, 
    warm_reply_rate numeric, 
    metadata json, 
    url_submitted character varying, 
    total_emails bigint, 
    lead_count bigint, 
    warm_replies bigint, 
    total_emails_est bigint
)
LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
        WITH unique_events AS (
            SELECT 
                e.id AS email_id,
                eae.type,
                ROW_NUMBER() OVER (PARTITION BY e.id, eae.type ORDER BY eae.created_at DESC) as row_num
            FROM
                emails e
            LEFT JOIN
                email_activity_events eae ON e.id = eae.email_id
            WHERE
                e.workspace_id = workspaceid
                AND eae.type IS NOT NULL
        )
        SELECT
            c.id AS campaign_id,
            c.type,
            c.name,
            c.status,
            COUNT(DISTINCT CASE WHEN e.status in ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(DISTINCT CASE WHEN e.status = 'Cancelled' THEN e.contact_id END) AS cancelled,
            COUNT(DISTINCT CASE WHEN ue.type = 'Open' THEN e.id END) AS opens,
            COUNT(DISTINCT CASE WHEN ue.type = 'LinkClick' THEN e.id END) AS link_clicks,
            COUNT(DISTINCT CASE WHEN ue.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END) AS replies,
            COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'Open' AND ue.row_num = 1 THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 
                2
            ) AS open_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 
                2
            ) AS reply_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'LinkClick' AND ue.row_num = 1 THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 
                2
            ) AS click_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'Unsubscribe' AND ue.row_num = 1 THEN e.contact_id END)::numeric / NULLIF(COUNT(DISTINCT e.contact_id), 0) * 100, 
                2
            ) AS unsubscribe_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END), 0) * 100, 
                2
            ) AS bounce_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN e.status = 'Cancelled' THEN e.contact_id END)::numeric / NULLIF(COUNT(DISTINCT e.contact_id), 0) * 100, 
                2
            ) AS cancel_rate,
            ROUND(
                COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) THEN e.id END)::numeric / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END), 0) * 100, 
                2
            ) AS warm_reply_rate,
            c.metadata,
            c.url_submitted,
            COUNT(DISTINCT CASE WHEN e.status != 'Cancelled' THEN e.id END) AS total_emails,
            COUNT(DISTINCT e.contact_id) AS lead_count,
            COUNT(DISTINCT CASE WHEN 'Postive' = ANY(e.sentiments) THEN e.id END) AS warm_replies,
            CASE 
                WHEN c.type = 'Existing leads' THEN COUNT(DISTINCT cc.contact_id) * 4
                WHEN c.type = 'One click' THEN c.lead_count * 4
                WHEN c.type = 'Demo' THEN c.lead_count * 4
                ELSE 0
            END AS total_emails_est 
        FROM
            campaigns c
        LEFT JOIN
            emails e ON e.campaign_id = c.id AND from_email != 'hello@reachpilot.ai'
        LEFT JOIN
            campaign_contacts cc ON cc.campaign_id = c.id
        LEFT JOIN
            unique_events ue ON ue.email_id = e.id AND ue.row_num = 1
        WHERE
            c.workspace_id = workspaceid
        GROUP BY
            c.id, c.name, c.status;

END;
$function$
;




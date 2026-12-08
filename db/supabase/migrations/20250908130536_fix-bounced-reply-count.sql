-- Fix bounce emails being incorrectly counted as replies in campaign list stats
-- This ensures A/B testing and prompt optimization work with accurate data

SET check_function_bodies = off;

DROP FUNCTION IF EXISTS public.get_campaign_list_with_stats(workspaceid uuid);

CREATE OR REPLACE FUNCTION public.get_campaign_list_with_stats(workspaceid uuid)
 RETURNS TABLE(
    campaign_id uuid,
    emails_sent bigint,
    video_emails_sent bigint,
    planned_emails bigint,
    opens bigint,
    open_rate numeric,
    replies bigint,
    reply_rate numeric,
    warm_replies bigint,
    warm_reply_rate numeric,
    link_clicks bigint,
    click_rate numeric,
    unsubscribes bigint,
    unsubscribe_rate numeric,
    bounces bigint,
    bounce_rate numeric,
    videos_clicked bigint,
    video_click_rate numeric,
    videos_watched bigint,
    video_watch_rate numeric,
    video_clicked_to_watched_rate numeric
)
 LANGUAGE plpgsql
AS $function$BEGIN
    RETURN QUERY
    WITH email_metrics AS (
        SELECT 
            e.campaign_id,
            COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(DISTINCT CASE WHEN 'Bounced' = ANY(e.sentiments) THEN e.id END) AS bounces,
            COUNT(DISTINCT CASE WHEN e.status = 'Sent' AND 'Bounced' != ANY(e.sentiments) THEN e.id END) AS sent_count,
            -- Only count as replies if they have 'Replied' sentiment AND are not bounced
            COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) AND 'Bounced' != ANY(e.sentiments) THEN e.id END) AS replies,
            COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) AND 'Bounced' != ANY(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(DISTINCT e.contact_id) AS total_contacts
        FROM emails e
        WHERE e.workspace_id = workspaceid
        AND e.from_email != 'hello@reachpilot.ai'
        GROUP BY e.campaign_id
    ),
    activity_metrics AS (
        SELECT 
            e.campaign_id,
            COUNT(DISTINCT CASE WHEN eae.type = 'Open' THEN e.id END) AS opens,
            COUNT(DISTINCT CASE WHEN eae.type = 'LinkClick' THEN e.id END) AS link_clicks,
            COUNT(DISTINCT CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(DISTINCT CASE WHEN eae.type = 'VideoClick' THEN e.id END) AS videos_clicked,
            COUNT(DISTINCT CASE WHEN eae.type = 'VideoWatch' THEN e.id END) AS videos_watched,
            COUNT(DISTINCT CASE 
                WHEN e.status = 'Sent' 
                AND cv.video_status = 'SUCCESS' 
                THEN e.id 
            END) AS video_emails_sent
        FROM emails e
        LEFT JOIN email_activity_events eae ON e.id = eae.email_id 
            AND eae.type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch')
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id 
            AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid
        AND e.from_email != 'hello@reachpilot.ai'
        GROUP BY e.campaign_id
    ),
    planned_emails AS (
        SELECT
            c.id AS campaign_id,
            c.lead_count * 4 - SUM(
                CASE 
                    WHEN cc.next_action_status = 'send_email_2' THEN 1
                    WHEN cc.next_action_status = 'send_email_3' THEN 2
                    WHEN cc.next_action_status = 'send_email_4' THEN 3
                    WHEN cc.next_action_status = 'completed' THEN 4
                    ELSE 0
                END
            ) AS planned_emails
        FROM campaigns c
        LEFT JOIN campaign_contacts cc ON cc.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.lead_count
    )
    SELECT
        c.id AS campaign_id,
        COALESCE(em.emails_sent, 0) AS emails_sent,
        COALESCE(am.video_emails_sent, 0) AS video_emails_sent,
        COALESCE(pe.planned_emails, 0) + COALESCE(em.scheduled, 0) AS planned_emails,
        COALESCE(am.opens, 0) AS opens,
        COALESCE(am.opens::numeric / NULLIF(em.sent_count, 0) * 100, 0) AS open_rate,
        COALESCE(em.replies, 0) AS replies,
        COALESCE(em.replies::numeric / NULLIF(em.sent_count, 0) * 100, 0) AS reply_rate,
        COALESCE(em.warm_replies, 0) AS warm_replies,
        COALESCE(em.warm_replies::numeric / NULLIF(em.sent_count, 0) * 100, 0) AS warm_reply_rate,
        COALESCE(am.link_clicks, 0) AS link_clicks,
        COALESCE(am.link_clicks::numeric / NULLIF(em.sent_count, 0) * 100, 0) AS click_rate,
        COALESCE(am.unsubscribes, 0) AS unsubscribes,
        COALESCE(am.unsubscribes::numeric / NULLIF(em.total_contacts, 0) * 100, 0) AS unsubscribe_rate,
        COALESCE(em.bounces, 0) AS bounces,
        COALESCE(em.bounces::numeric / NULLIF(em.emails_sent, 0) * 100, 0) AS bounce_rate,
        COALESCE(am.videos_clicked, 0) AS videos_clicked,
        COALESCE(am.videos_clicked::numeric / NULLIF(am.video_emails_sent, 0) * 100, 0) AS video_click_rate,
        COALESCE(am.videos_watched, 0) AS videos_watched,
        COALESCE(am.videos_watched::numeric / NULLIF(am.video_emails_sent, 0) * 100, 0) AS video_watch_rate,
        COALESCE(am.videos_watched::numeric / NULLIF(am.videos_clicked, 0) * 100, 0) AS video_clicked_to_watched_rate
    FROM campaigns c
    LEFT JOIN email_metrics em ON em.campaign_id = c.id
    LEFT JOIN activity_metrics am ON am.campaign_id = c.id
    LEFT JOIN planned_emails pe ON pe.campaign_id = c.id
    WHERE c.workspace_id = workspaceid;
END;$function$
;

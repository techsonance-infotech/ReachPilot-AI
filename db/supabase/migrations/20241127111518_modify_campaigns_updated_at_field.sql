set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.modify_updated_at_campaigns_field()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;$function$
;

CREATE OR REPLACE FUNCTION public.get_campaign_list_with_stats(workspaceid uuid)
 RETURNS TABLE(campaign_id uuid, type campaign_type, name character varying, status campaign_status, emails_sent bigint, scheduled bigint, opens bigint, link_clicks bigint, unsubscribes bigint, replies bigint, bounces bigint, open_rate numeric, reply_rate numeric, click_rate numeric, unsubscribe_rate numeric, bounce_rate numeric, warm_reply_rate numeric, metadata json, url_submitted character varying, total_emails bigint, lead_count integer, warm_replies bigint, total_emails_est integer, planned_emails bigint, created_at timestamp without time zone, updated_at timestamp without time zone, started_at timestamp with time zone, ended_at timestamp with time zone, videos_created bigint, videos_clicked bigint, videos_watched bigint, video_click_rate numeric, video_watch_rate numeric, video_clicked_to_watched_rate numeric, pitch_video_url character varying, intro_video_url character varying)
 LANGUAGE plpgsql
AS $function$BEGIN
    RETURN QUERY
WITH unique_events AS (
SELECT
	e.id AS email_id,
	eae.type,
	ROW_NUMBER() OVER (PARTITION BY e.id,
	eae.type
ORDER BY
	eae.created_at DESC) AS row_num
FROM
	emails e
LEFT JOIN
                email_activity_events eae ON
	e.id = eae.email_id
WHERE
	e.workspace_id = workspaceid
	AND eae.type IS NOT NULL),
email_count AS (SELECT
	c.id AS campaign_id,
	COUNT(DISTINCT cc.contact_id) FILTER (WHERE cc.next_action_status IN ('send_email_1', 'enrich_contact')) * 4 +
	COUNT(DISTINCT cc.contact_id) FILTER (WHERE cc.next_action_status = 'send_email_2') * 3 +
	COUNT(DISTINCT cc.contact_id) FILTER (WHERE cc.next_action_status = 'send_email_3') * 2 +
	COUNT(DISTINCT cc.contact_id) FILTER (WHERE cc.next_action_status = 'send_email_4')
	AS planned_emails
FROM
	campaigns c
LEFT JOIN campaign_contacts cc 
ON
	cc.campaign_id = c.id
	AND cc.unsubscribed_at IS NULL
WHERE 
	c.workspace_id = workspaceid
GROUP BY
	c.id)
        SELECT
	c.id AS campaign_id,
	c.type,
	c.name,
	c.status,
	COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
	COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
	COUNT(DISTINCT CASE WHEN ue.type = 'Open' THEN e.id END) AS opens,
	COUNT(DISTINCT CASE WHEN ue.type = 'LinkClick' THEN e.id END) AS link_clicks,
	COUNT(DISTINCT CASE WHEN ue.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
	COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END) AS replies,
	COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
	ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'Open' AND ue.row_num = 1 THEN e.id END)::NUMERIC / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END),
	0) * 100,
	2
            ) AS open_rate,
	ROUND(
                COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) THEN e.id END)::NUMERIC / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END),
	0) * 100,
	2
            ) AS reply_rate,
	ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'LinkClick' AND ue.row_num = 1 THEN e.id END)::NUMERIC / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END),
	0) * 100,
	2
            ) AS click_rate,
	ROUND(
                COUNT(DISTINCT CASE WHEN ue.type = 'Unsubscribe' AND ue.row_num = 1 THEN e.contact_id END)::NUMERIC / NULLIF(COUNT(DISTINCT e.contact_id),
	0) * 100,
	2
            ) AS unsubscribe_rate,
	ROUND(
                COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END)::NUMERIC / NULLIF(COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END),
	0) * 100,
	2
            ) AS bounce_rate,
	ROUND(
                COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) THEN e.id END)::NUMERIC / NULLIF(COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END),
	0) * 100,
	2
            ) AS warm_reply_rate,
	c.metadata,
	c.url_submitted,
	COUNT(DISTINCT CASE WHEN e.status != 'Cancelled' THEN e.id END) AS total_emails,
	c.lead_count AS lead_count,
	COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) THEN e.id END) AS warm_replies,
	c.lead_count * 4 AS total_emails_est,
    MAX(ec.planned_emails) AS planned_emails,
	c.created_at,
	c.updated_at,
	MAX(c.started_at),
	MAX(c.ended_at),
  COUNT(DISTINCT CASE WHEN cv.contact_id IS NOT NULL AND cv.video_status = 'SUCCESS' THEN cv.contact_id END) AS videos_created,
  COUNT(DISTINCT CASE WHEN ue.type = 'VideoClick' THEN e.id END) AS videos_clicked,
  COUNT(DISTINCT CASE WHEN ue.type = 'VideoWatch' THEN e.id END) AS videos_watched,
  ROUND(
      CASE 
          WHEN COUNT(DISTINCT CASE WHEN ue.type = 'VideoClick' THEN e.id END) = 0 
              AND COUNT(DISTINCT CASE WHEN cv.contact_id IS NOT NULL AND cv.video_status = 'SUCCESS' THEN cv.contact_id END) = 0 
          THEN 0
          ELSE COUNT(DISTINCT CASE WHEN ue.type = 'VideoClick' THEN e.id END) * 100.0 / 
              NULLIF(COUNT(DISTINCT CASE WHEN cv.contact_id IS NOT NULL AND cv.video_status = 'SUCCESS' THEN cv.contact_id END), 0)
      END, 2
  ) AS video_click_rate,
  ROUND(
      CASE 
          WHEN COUNT(DISTINCT CASE WHEN ue.type = 'VideoWatch' THEN e.id END) = 0 
              AND COUNT(DISTINCT CASE WHEN cv.contact_id IS NOT NULL AND cv.video_status = 'SUCCESS' THEN cv.contact_id END) = 0 
          THEN 0
          ELSE COUNT(DISTINCT CASE WHEN ue.type = 'VideoWatch' THEN e.id END) * 100.0 / 
              NULLIF(COUNT(DISTINCT CASE WHEN cv.contact_id IS NOT NULL AND cv.video_status = 'SUCCESS' THEN cv.contact_id END), 0)
      END, 2
  ) AS video_watch_rate,
  ROUND(
      COALESCE(NULLIF(COUNT(DISTINCT CASE WHEN ue.type = 'VideoWatch' THEN e.id END), 0) * 100.0 / 
      NULLIF(COUNT(DISTINCT CASE WHEN ue.type = 'VideoClick' THEN e.id END), 0), 0), 2
  ) AS video_clicked_to_watched_rate,
  c.pitch_video_url,
  c.intro_video_url
FROM
	campaigns c
LEFT JOIN
            emails e ON
	e.campaign_id = c.id
	AND e.from_email != 'hello@reachpilot.ai'
LEFT JOIN
            unique_events ue ON
	ue.email_id = e.id
	AND ue.row_num = 1
LEFT JOIN
  campaign_videos cv ON cv.campaign_id = c.id
LEFT JOIN 
	email_count ec ON 
	ec.campaign_id = c.id
WHERE
	c.workspace_id = workspaceid
GROUP BY
	c.id,
	c.name,
	c.status
ORDER BY
  CASE
    WHEN c.status = 'Running' THEN 0
    WHEN c.status = 'Draft' THEN 1
    ELSE 2
  END,
  c.updated_at DESC;
END;$function$
;

CREATE TRIGGER modify_updated_at_campaigns_field_trigger BEFORE UPDATE ON public.campaigns FOR EACH ROW EXECUTE FUNCTION modify_updated_at_campaigns_field();



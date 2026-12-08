
-- Optimize get_enhanced_campaign_stats function for better performance
-- This migration consolidates multiple table scans and optimizes the query structure
-- while maintaining the exact same counting logic and business rules

CREATE OR REPLACE FUNCTION public.get_enhanced_campaign_stats(workspaceid uuid)
 RETURNS TABLE(campaign_id uuid, emails_sent bigint, video_emails_sent bigint, planned_emails bigint, opens bigint, open_rate numeric, replies bigint, reply_rate numeric, warm_replies bigint, warm_reply_rate numeric, link_clicks bigint, click_rate numeric, unsubscribes bigint, unsubscribe_rate numeric, bounces bigint, bounce_rate numeric, videos_clicked bigint, video_click_rate numeric, videos_watched bigint, video_watch_rate numeric, video_clicked_to_watched_rate numeric, total_leads bigint, leads_yet_to_enrich bigint, leads_already_enriched bigint, risky_email_enrichments bigint, normal_email_enrichments bigint, leads_got_first_email bigint, leads_got_second_email bigint, leads_got_third_email bigint, leads_got_fourth_email bigint, leads_stopped_campaigns bigint, leads_skipped bigint, account_quantity integer, total_accounts_reached bigint, accounts_with_1_email bigint, accounts_with_2_emails bigint, accounts_with_3_emails bigint, accounts_with_4_emails bigint)
 LANGUAGE plpgsql
 STABLE
AS $function$
BEGIN
    RETURN QUERY
    WITH campaign_email_stats AS (
        -- Consolidates email_metrics and activity_metrics into a single scan
        SELECT
            e.campaign_id,
            COUNT(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            COUNT(CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_count,
            COUNT(CASE WHEN 'Replied' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS replies,
            COUNT(CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(DISTINCT e.contact_id) AS total_contacts,
            COUNT(CASE WHEN eae.type = 'Open' THEN e.id END) AS opens,
            COUNT(CASE WHEN eae.type = 'LinkClick' THEN e.id END) AS link_clicks,
            COUNT(CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(CASE WHEN eae.type = 'VideoClick' THEN e.id END) AS videos_clicked,
            COUNT(CASE WHEN eae.type = 'VideoWatch' THEN e.id END) AS videos_watched
        FROM emails e
        LEFT JOIN email_activity_events eae ON e.id = eae.email_id AND eae.type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch')
        WHERE e.workspace_id = workspaceid
          AND e.from_email != 'hello@reachpilot.ai'
          AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    video_emails AS (
        -- Isolated video_emails_sent calculation
        SELECT
            e.campaign_id,
            COUNT(CASE WHEN e.status = 'Sent' AND cv.video_status = 'SUCCESS' THEN e.id END) AS video_emails_sent
        FROM emails e
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid
          AND e.from_email != 'hello@reachpilot.ai'
          AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    campaign_contact_stats AS (
        -- Consolidates planned_emails and contact_stats
        SELECT
            c.id AS campaign_id,
            c.lead_count * c.email_count_per_lead - SUM(
                CASE
                    WHEN cc.next_action_status = 'send_email_2' THEN 1
                    WHEN cc.next_action_status = 'send_email_3' THEN 2
                    WHEN cc.next_action_status = 'send_email_4' THEN 3
                    WHEN cc.next_action_status = 'completed' THEN 4
                    ELSE 0
                END
            ) AS planned_emails,
            c.lead_count::bigint AS total_leads,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4', 'completed', 'error') THEN cc.contact_id END) AS leads_already_enriched,
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'error' AND cc.error = 'Invalid email' THEN cc.contact_id END) AS risky_email_enrichments,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4') THEN cc.contact_id END) AS normal_email_enrichments,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_2', 'send_email_3', 'send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_first_email,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_3', 'send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_second_email,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_third_email,
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'completed' THEN cc.contact_id END) AS leads_got_fourth_email,
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'completed' THEN cc.contact_id END) AS leads_stopped_campaigns,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('error', 'not_fit', 'unable_to_enrich') THEN cc.contact_id END) AS leads_skipped
        FROM campaigns c
        LEFT JOIN campaign_contacts cc ON cc.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.lead_count, c.email_count_per_lead
    ),
    campaign_account_stats AS (
        -- Optimized account_stats with two-step aggregation
        WITH domain_counts AS (
          SELECT
              e.campaign_id,
              SPLIT_PART(contacts.email, '@', 2) AS domain,
              COUNT(*) as email_count
          FROM emails e
          LEFT JOIN contacts ON contacts.id = e.contact_id
          WHERE e.workspace_id = workspaceid
            AND e.status = 'Sent'
            AND contacts.email IS NOT NULL
            AND e.status NOT IN ('Cancelled', 'Preview')
          GROUP BY e.campaign_id, SPLIT_PART(contacts.email, '@', 2)
        )
        SELECT
            domain_counts.campaign_id,
            COUNT(domain_counts.domain) AS total_accounts_reached,
            COUNT(domain_counts.domain) FILTER (WHERE domain_counts.email_count = 1) AS accounts_with_1_email,
            COUNT(domain_counts.domain) FILTER (WHERE domain_counts.email_count = 2) AS accounts_with_2_emails,
            COUNT(domain_counts.domain) FILTER (WHERE domain_counts.email_count = 3) AS accounts_with_3_emails,
            COUNT(domain_counts.domain) FILTER (WHERE domain_counts.email_count >= 4) AS accounts_with_4_emails
        FROM domain_counts
        GROUP BY domain_counts.campaign_id
    )
    SELECT
        c.id AS campaign_id,
        COALESCE(ces.emails_sent, 0) AS emails_sent,
        COALESCE(ve.video_emails_sent, 0) AS video_emails_sent,
        COALESCE(ccs.planned_emails, 0) + COALESCE(ces.scheduled, 0) AS planned_emails,
        COALESCE(ces.opens, 0) AS opens,
        COALESCE(ces.opens::numeric / NULLIF(ces.sent_count, 0) * 100, 0) AS open_rate,
        COALESCE(ces.replies, 0) AS replies,
        COALESCE(ces.replies::numeric / NULLIF(ces.sent_count, 0) * 100, 0) AS reply_rate,
        COALESCE(ces.warm_replies, 0) AS warm_replies,
        COALESCE(ces.warm_replies::numeric / NULLIF(ces.sent_count, 0) * 100, 0) AS warm_reply_rate,
        COALESCE(ces.link_clicks, 0) AS link_clicks,
        COALESCE(ces.link_clicks::numeric / NULLIF(ces.sent_count, 0) * 100, 0) AS click_rate,
        COALESCE(ces.unsubscribes, 0) AS unsubscribes,
        COALESCE(ces.unsubscribes::numeric / NULLIF(ces.total_contacts, 0) * 100, 0) AS unsubscribe_rate,
        COALESCE(ces.bounces, 0) AS bounces,
        COALESCE(ces.bounces::numeric / NULLIF(ces.emails_sent, 0) * 100, 0) AS bounce_rate,
        COALESCE(ces.videos_clicked, 0) AS videos_clicked,
        COALESCE(ces.videos_clicked::numeric / NULLIF(ve.video_emails_sent, 0) * 100, 0) AS video_click_rate,
        COALESCE(ces.videos_watched, 0) AS videos_watched,
        COALESCE(ces.videos_watched::numeric / NULLIF(ve.video_emails_sent, 0) * 100, 0) AS video_watch_rate,
        COALESCE(ces.videos_watched::numeric / NULLIF(ces.videos_clicked, 0) * 100, 0) AS video_clicked_to_watched_rate,
        COALESCE(ccs.total_leads, 0) AS total_leads,
        COALESCE(ccs.total_leads - ccs.leads_already_enriched, 0) AS leads_yet_to_enrich,
        COALESCE(ccs.leads_already_enriched, 0) AS leads_already_enriched,
        COALESCE(ccs.risky_email_enrichments, 0) AS risky_email_enrichments,
        COALESCE(ccs.normal_email_enrichments, 0) AS normal_email_enrichments,
        COALESCE(ccs.leads_got_first_email, 0) AS leads_got_first_email,
        COALESCE(ccs.leads_got_second_email, 0) AS leads_got_second_email,
        COALESCE(ccs.leads_got_third_email, 0) AS leads_got_third_email,
        COALESCE(ccs.leads_got_fourth_email, 0) AS leads_got_fourth_email,
        COALESCE(ccs.leads_stopped_campaigns, 0) AS leads_stopped_campaigns,
        COALESCE(ccs.leads_skipped, 0) AS leads_skipped,
        COALESCE(c.account_quantity, 0) AS account_quantity,
        COALESCE(cas.total_accounts_reached, 0) AS total_accounts_reached,
        COALESCE(cas.accounts_with_1_email, 0) AS accounts_with_1_email,
        COALESCE(cas.accounts_with_2_emails, 0) AS accounts_with_2_emails,
        COALESCE(cas.accounts_with_3_emails, 0) AS accounts_with_3_emails,
        COALESCE(cas.accounts_with_4_emails, 0) AS accounts_with_4_emails
    FROM campaigns c
    LEFT JOIN campaign_email_stats ces ON ces.campaign_id = c.id
    LEFT JOIN video_emails ve ON ve.campaign_id = c.id
    LEFT JOIN campaign_contact_stats ccs ON ccs.campaign_id = c.id
    LEFT JOIN campaign_account_stats cas ON cas.campaign_id = c.id
    WHERE c.workspace_id = workspaceid;
END;
$function$;
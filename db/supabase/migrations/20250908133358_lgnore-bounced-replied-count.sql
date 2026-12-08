-- Fix bounce emails being incorrectly counted as replies in enhanced campaign stats
-- This ensures A/B testing and prompt optimization work with accurate data

SET check_function_bodies = off;

DROP FUNCTION IF EXISTS public.get_enhanced_campaign_stats(uuid);

CREATE OR REPLACE FUNCTION public.get_enhanced_campaign_stats(workspaceid uuid)
RETURNS TABLE(campaign_id uuid, emails_sent bigint, video_emails_sent bigint, planned_emails bigint, opens bigint, open_rate numeric, replies bigint, reply_rate numeric, warm_replies bigint, warm_reply_rate numeric, link_clicks bigint, click_rate numeric, unsubscribes bigint, unsubscribe_rate numeric, bounces bigint, bounce_rate numeric, videos_clicked bigint, video_click_rate numeric, videos_watched bigint, video_watch_rate numeric, video_clicked_to_watched_rate numeric, total_leads bigint, leads_yet_to_enrich bigint, leads_already_enriched bigint, risky_email_enrichments bigint, normal_email_enrichments bigint, leads_got_first_email bigint, leads_got_second_email bigint, leads_got_third_email bigint, leads_got_fourth_email bigint, leads_stopped_campaigns bigint, leads_skipped bigint, account_quantity integer, total_accounts_reached bigint, accounts_with_1_email bigint, accounts_with_2_emails bigint, accounts_with_3_emails bigint, accounts_with_4_emails bigint)
LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    WITH email_metrics AS (
        SELECT
            e.campaign_id,
            COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(DISTINCT CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(DISTINCT CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            COUNT(DISTINCT CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_count,
            -- Only count as replies if they have 'Replied' sentiment AND are not bounced
            COUNT(DISTINCT CASE WHEN 'Replied' = ANY(e.sentiments) AND 'Bounced' != ANY(e.sentiments) THEN e.id END) AS replies,
            COUNT(DISTINCT CASE WHEN 'Positive' = ANY(e.sentiments) AND 'Bounced' != ANY(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(DISTINCT e.contact_id) AS total_contacts
        FROM emails e
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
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
            COUNT(DISTINCT CASE WHEN e.status = 'Sent' AND cv.video_status = 'SUCCESS' THEN e.id END) AS video_emails_sent
        FROM emails e
        LEFT JOIN email_activity_events eae ON e.id = eae.email_id AND eae.type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch')
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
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
    ),
    contact_stats AS (
        SELECT
            c.id AS campaign_id,
            -- Total leads we are reaching out to as part of this campaign (from campaigns.lead_count)
            c.lead_count::bigint AS total_leads,
            -- Number of leads we have already enriched (those who have moved past enrich_contact)
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4', 'completed', 'error') THEN cc.contact_id END) AS leads_already_enriched,
            -- Total risky email enrichments so far (no send) - those with error='Invalid email'
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'error' AND cc.error = 'Invalid email' THEN cc.contact_id END) AS risky_email_enrichments,
            -- Total normal email enrichments so far (will be sent) - those ready to send emails
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4') THEN cc.contact_id END) AS normal_email_enrichments,
            -- Number of leads who got first email (moved past send_email_1)
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_2', 'send_email_3', 'send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_first_email,
            -- Number of leads who got second email (moved past send_email_2)
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_3', 'send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_second_email,
            -- Number of leads who got third email (moved past send_email_3)
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_4', 'completed') THEN cc.contact_id END) AS leads_got_third_email,
            -- Number of leads who got fourth email (completed)
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'completed' THEN cc.contact_id END) AS leads_got_fourth_email,
            -- Number of leads who completed the full campaign sequence (completed status)
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'completed' THEN cc.contact_id END) AS leads_stopped_campaigns,
            -- Number of leads that are skipped (error, not_fit, unable_to_enrich)
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('error', 'not_fit', 'unable_to_enrich') THEN cc.contact_id END) AS leads_skipped
        FROM campaigns c
        LEFT JOIN campaign_contacts cc ON cc.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.lead_count
    ),
    account_stats AS (
        SELECT
            c.id AS campaign_id,
            -- Account quantity from campaigns table
            c.account_quantity,
            -- Total accounts reached (distinct domains that have received at least one email)
            COUNT(DISTINCT CASE WHEN e.status = 'Sent' AND contacts.email IS NOT NULL THEN SPLIT_PART(contacts.email, '@', 2) END) AS total_accounts_reached,
            -- Accounts with exactly 1 email
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 1 THEN domain_email_count.domain END) AS accounts_with_1_email,
            -- Accounts with exactly 2 emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 2 THEN domain_email_count.domain END) AS accounts_with_2_emails,
            -- Accounts with exactly 3 emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 3 THEN domain_email_count.domain END) AS accounts_with_3_emails,
            -- Accounts with 4 or more emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count >= 4 THEN domain_email_count.domain END) AS accounts_with_4_emails
        FROM campaigns c
        LEFT JOIN emails e ON e.campaign_id = c.id AND e.status = 'Sent'
        LEFT JOIN contacts ON contacts.id = e.contact_id
        LEFT JOIN (
            SELECT
                e_inner.campaign_id,
                SPLIT_PART(contacts_inner.email, '@', 2) AS domain,
                COUNT(*) AS email_count
            FROM emails e_inner
            LEFT JOIN contacts contacts_inner ON contacts_inner.id = e_inner.contact_id
            WHERE e_inner.status = 'Sent' AND contacts_inner.email IS NOT NULL
            GROUP BY e_inner.campaign_id, SPLIT_PART(contacts_inner.email, '@', 2)
        ) domain_email_count ON domain_email_count.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.account_quantity
    )
    SELECT
        c.id AS campaign_id,
        -- Basic stats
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
        COALESCE(am.videos_watched::numeric / NULLIF(am.videos_clicked, 0) * 100, 0) AS video_clicked_to_watched_rate,
        -- Enhanced stats
        COALESCE(cs.total_leads, 0) AS total_leads,
        COALESCE(cs.total_leads - cs.leads_already_enriched, 0) AS leads_yet_to_enrich,
        COALESCE(cs.leads_already_enriched, 0) AS leads_already_enriched,
        COALESCE(cs.risky_email_enrichments, 0) AS risky_email_enrichments,
        COALESCE(cs.normal_email_enrichments, 0) AS normal_email_enrichments,
        COALESCE(cs.leads_got_first_email, 0) AS leads_got_first_email,
        COALESCE(cs.leads_got_second_email, 0) AS leads_got_second_email,
        COALESCE(cs.leads_got_third_email, 0) AS leads_got_third_email,
        COALESCE(cs.leads_got_fourth_email, 0) AS leads_got_fourth_email,
        COALESCE(cs.leads_stopped_campaigns, 0) AS leads_stopped_campaigns,
        COALESCE(cs.leads_skipped, 0) AS leads_skipped,
        -- Account-based metrics
        COALESCE(acc.account_quantity, 0) AS account_quantity,
        COALESCE(acc.total_accounts_reached, 0) AS total_accounts_reached,
        COALESCE(acc.accounts_with_1_email, 0) AS accounts_with_1_email,
        COALESCE(acc.accounts_with_2_emails, 0) AS accounts_with_2_emails,
        COALESCE(acc.accounts_with_3_emails, 0) AS accounts_with_3_emails,
        COALESCE(acc.accounts_with_4_emails, 0) AS accounts_with_4_emails
    FROM campaigns c
    LEFT JOIN email_metrics em ON em.campaign_id = c.id
    LEFT JOIN activity_metrics am ON am.campaign_id = c.id
    LEFT JOIN planned_emails pe ON pe.campaign_id = c.id
    LEFT JOIN contact_stats cs ON cs.campaign_id = c.id
    LEFT JOIN account_stats acc ON acc.campaign_id = c.id
    WHERE c.workspace_id = workspaceid;
END;$function$
; 
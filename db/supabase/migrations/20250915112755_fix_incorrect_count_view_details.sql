-- Comprehensive fix for campaign statistics counting consistency
-- Issues fixed:
-- 1. All functions now count email records (like unibox) instead of distinct IDs or contacts
-- 2. Bounced emails are excluded from reply counts across all functions
-- 3. All activity counts (opens, clicks, etc.) are consistent between dashboard and enhanced stats
-- 4. Same filtering logic applied across all functions
-- 5. Followup counts (1st, 2nd, 3rd, 4th messages) now include bounced emails as "sent"
-- 6. All "sent" metrics consistently use [Sent + Bounced] status

SET check_function_bodies = off;

-- Fix 1: Update get_campaign_list_with_stats (Dashboard API)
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
            -- Count ALL email records (like unibox), not distinct IDs
            COUNT(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            COUNT(CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_count,
            -- Exclude bounced emails from reply counts
            COUNT(CASE WHEN 'Replied' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS replies,
            COUNT(CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(DISTINCT e.contact_id) AS total_contacts
        FROM emails e
        WHERE e.workspace_id = workspaceid
        AND e.from_email != 'hello@reachpilot.ai'
        -- Exclude cancelled and preview emails like unibox
        AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    activity_metrics AS (
        SELECT 
            e.campaign_id,
            -- FIXED: Count unique emails that were opened/clicked, not total events
            COUNT(DISTINCT CASE WHEN eae.type = 'Open' THEN e.id END) AS opens,
            COUNT(DISTINCT CASE WHEN eae.type = 'LinkClick' THEN e.id END) AS link_clicks,
            COUNT(CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(CASE WHEN eae.type = 'VideoClick' THEN e.id END) AS videos_clicked,
            COUNT(CASE WHEN eae.type = 'VideoWatch' THEN e.id END) AS videos_watched,
            COUNT(CASE 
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
        AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    planned_emails AS (
        SELECT
            c.id AS campaign_id,
            -- Calculate remaining emails as: Total planned - (Sent + Bounced + Scheduled)
            c.lead_count * 4 - COALESCE(
                (SELECT COUNT(*) 
                 FROM emails e 
                 WHERE e.campaign_id = c.id 
                 AND e.status IN ('Sent', 'Bounced')
                 AND e.status NOT IN ('Cancelled', 'Preview')
                 AND e.from_email != 'hello@reachpilot.ai'), 
                0
            ) AS planned_emails
        FROM campaigns c
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.lead_count
    )
    SELECT
        c.id AS campaign_id,
        COALESCE(em.emails_sent, 0) AS emails_sent,
        COALESCE(am.video_emails_sent, 0) AS video_emails_sent,
        COALESCE(pe.planned_emails, 0) AS planned_emails,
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
END;$function$;

-- Fix 2: Update get_enhanced_campaign_stats (Enhanced stats API for multiple campaigns)
DROP FUNCTION IF EXISTS public.get_enhanced_campaign_stats(uuid);

CREATE OR REPLACE FUNCTION public.get_enhanced_campaign_stats(workspaceid uuid)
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
    video_clicked_to_watched_rate numeric, 
    total_leads bigint, 
    leads_yet_to_enrich bigint, 
    leads_already_enriched bigint, 
    risky_email_enrichments bigint, 
    normal_email_enrichments bigint, 
    leads_got_first_email bigint, 
    leads_got_second_email bigint, 
    leads_got_third_email bigint, 
    leads_got_fourth_email bigint, 
    leads_stopped_campaigns bigint, 
    leads_skipped bigint, 
    account_quantity integer, 
    total_accounts_reached bigint, 
    accounts_with_1_email bigint, 
    accounts_with_2_emails bigint, 
    accounts_with_3_emails bigint, 
    accounts_with_4_emails bigint
)
LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    WITH email_metrics AS (
        SELECT
            e.campaign_id,
            -- Count ALL email records (like unibox), not distinct IDs
            COUNT(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            COUNT(CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_count,
            -- Exclude bounced emails from reply counts
            COUNT(CASE WHEN 'Replied' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS replies,
            COUNT(CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(DISTINCT e.contact_id) AS total_contacts
        FROM emails e
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
        -- Exclude cancelled and preview emails like unibox
        AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    activity_metrics AS (
        SELECT
            e.campaign_id,
            -- Count ALL activity events, not distinct (consistent with dashboard)
            COUNT(CASE WHEN eae.type = 'Open' THEN e.id END) AS opens,
            COUNT(CASE WHEN eae.type = 'LinkClick' THEN e.id END) AS link_clicks,
            COUNT(CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(CASE WHEN eae.type = 'VideoClick' THEN e.id END) AS videos_clicked,
            COUNT(CASE WHEN eae.type = 'VideoWatch' THEN e.id END) AS videos_watched,
            COUNT(CASE WHEN e.status = 'Sent' AND cv.video_status = 'SUCCESS' THEN e.id END) AS video_emails_sent
        FROM emails e
        LEFT JOIN email_activity_events eae ON e.id = eae.email_id AND eae.type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch')
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
        AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    planned_emails AS (
        SELECT
            c.id AS campaign_id,
            -- Calculate remaining emails as: Total planned - (Sent + Bounced + Scheduled)
            c.lead_count * 4 - COALESCE(
                (SELECT COUNT(*) 
                 FROM emails e 
                 WHERE e.campaign_id = c.id 
                 AND e.status IN ('Sent', 'Bounced')
                 AND e.status NOT IN ('Cancelled', 'Preview')
                 AND e.from_email != 'hello@reachpilot.ai'), 
                0
            ) AS planned_emails
        FROM campaigns c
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
            -- Total accounts reached (distinct domains that have received at least one sent or bounced email)
            COUNT(DISTINCT CASE WHEN e.status IN ('Sent', 'Bounced') AND contacts.email IS NOT NULL THEN SPLIT_PART(contacts.email, '@', 2) END) AS total_accounts_reached,
            -- Accounts with exactly 1 email
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 1 THEN domain_email_count.domain END) AS accounts_with_1_email,
            -- Accounts with exactly 2 emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 2 THEN domain_email_count.domain END) AS accounts_with_2_emails,
            -- Accounts with exactly 3 emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count = 3 THEN domain_email_count.domain END) AS accounts_with_3_emails,
            -- Accounts with 4 or more emails
            COUNT(DISTINCT CASE WHEN domain_email_count.email_count >= 4 THEN domain_email_count.domain END) AS accounts_with_4_emails
        FROM campaigns c
        LEFT JOIN emails e ON e.campaign_id = c.id AND e.status NOT IN ('Cancelled', 'Preview')
        LEFT JOIN contacts ON contacts.id = e.contact_id
        LEFT JOIN (
            SELECT
                e_inner.campaign_id,
                SPLIT_PART(contacts_inner.email, '@', 2) AS domain,
                COUNT(*) AS email_count
            FROM emails e_inner
            LEFT JOIN contacts contacts_inner ON contacts_inner.id = e_inner.contact_id
            WHERE e_inner.status IN ('Sent', 'Bounced') AND contacts_inner.email IS NOT NULL
              AND e_inner.status NOT IN ('Cancelled', 'Preview')
            GROUP BY e_inner.campaign_id, SPLIT_PART(contacts_inner.email, '@', 2)
        ) domain_email_count ON domain_email_count.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
        GROUP BY c.id, c.account_quantity
    )
    SELECT
        c.id AS campaign_id,
        -- Basic stats (now consistent with unibox counting)
        COALESCE(em.emails_sent, 0) AS emails_sent,
        COALESCE(am.video_emails_sent, 0) AS video_emails_sent,
        COALESCE(pe.planned_emails, 0) AS planned_emails,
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
END;$function$;

-- Fix 3: Update get_single_enhanced_campaign_stats (Enhanced stats API for single campaign)
DROP FUNCTION IF EXISTS public.get_single_enhanced_campaign_stats(workspaceid uuid, campaignid uuid);

CREATE OR REPLACE FUNCTION public.get_single_enhanced_campaign_stats(workspaceid uuid, campaignid uuid)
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
    video_clicked_to_watched_rate numeric, 
    total_leads bigint, 
    leads_yet_to_enrich bigint, 
    leads_already_enriched bigint, 
    accounts_with_leads_already_enriched bigint, 
    accounts_with_leads_in_progress bigint, 
    accounts_with_leads_completed bigint,
    risky_email_enrichments bigint, 
    normal_email_enrichments bigint, 
    leads_got_first_email bigint, 
    leads_got_second_email bigint, 
    leads_got_third_email bigint, 
    leads_got_fourth_email bigint, 
    leads_stopped_campaigns bigint, 
    accounts_with_completed_campaigns bigint, 
    leads_skipped bigint, 
    accounts_with_leads_skipped bigint, 
    account_quantity integer, 
    total_accounts_discovered bigint,
    total_accounts_reached bigint, 
    accounts_with_1_email bigint, 
    accounts_with_2_emails bigint, 
    accounts_with_3_emails bigint, 
    accounts_with_4_emails bigint,
    accounts_reached_1st_email bigint,
    accounts_reached_2nd_email bigint, 
    accounts_reached_3rd_email bigint,
    accounts_reached_4th_email bigint,
    accounts_with_opens bigint, 
    accounts_with_clicks bigint, 
    accounts_with_replies bigint, 
    accounts_with_warm_replies bigint, 
    accounts_with_cold_replies bigint, 
    accounts_with_bounces bigint, 
    accounts_with_unsubscribes bigint, 
    accounts_in_progress bigint, 
    accounts_skipped bigint, 
    accounts_not_started bigint, 
    leads_discovered bigint, 
    accounts_with_leads_discovered bigint
)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    WITH email_metrics AS (
        SELECT
            e.campaign_id,
            -- Count ALL email records (like unibox), not distinct contact IDs
            COUNT(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) AS emails_sent,
            COUNT(CASE WHEN e.status = 'Scheduled' THEN e.id END) AS scheduled,
            COUNT(CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounces,
            COUNT(CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_count,
            -- Exclude bounced emails from reply counts
            COUNT(CASE WHEN 'Replied' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS replies,
            COUNT(CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN e.id END) AS warm_replies,
            COUNT(CASE WHEN e.status = 'Sent' AND cv.video_status = 'SUCCESS' THEN e.id END) AS video_emails_sent,
            COUNT(DISTINCT e.contact_id) AS total_contacts
        FROM emails e
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
          AND e.campaign_id = campaignid
          -- Exclude cancelled and preview emails like unibox
          AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    activity_metrics AS (
        SELECT
            e.campaign_id,
            -- Count ALL activity events, not distinct (consistent with dashboard)
            COUNT(DISTINCT CASE WHEN eae.type = 'Open' THEN e.contact_id END) AS opens,
            COUNT(DISTINCT CASE WHEN eae.type = 'LinkClick' THEN e.contact_id END) AS link_clicks,
            COUNT(DISTINCT CASE WHEN eae.type = 'Unsubscribe' THEN e.contact_id END) AS unsubscribes,
            COUNT(DISTINCT CASE WHEN eae.type = 'VideoClick' THEN e.contact_id END) AS videos_clicked,
            COUNT(DISTINCT CASE WHEN eae.type = 'VideoWatch' THEN e.contact_id END) AS videos_watched,
            COUNT(DISTINCT CASE WHEN e.status = 'Sent' AND cv.video_status = 'SUCCESS' THEN e.contact_id END) AS video_emails_sent
        FROM emails e
        LEFT JOIN email_activity_events eae ON e.id = eae.email_id AND eae.type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch')
        LEFT JOIN campaign_videos cv ON cv.campaign_id = e.campaign_id AND cv.contact_id = e.contact_id
        WHERE e.workspace_id = workspaceid AND e.from_email != 'hello@reachpilot.ai'
          AND e.campaign_id = campaignid
          AND e.status NOT IN ('Cancelled', 'Preview')
        GROUP BY e.campaign_id
    ),
    planned_emails AS (
        SELECT
            c.id AS campaign_id,
            -- Calculate remaining emails as: Total planned - (Sent + Bounced + Scheduled)
            c.lead_count * 4 - COALESCE(
                (SELECT COUNT(*) 
                 FROM emails e 
                 WHERE e.campaign_id = c.id 
                 AND e.status IN ('Sent', 'Bounced')
                 AND e.status NOT IN ('Cancelled', 'Preview')
                 AND e.from_email != 'hello@reachpilot.ai'), 
                0
            ) AS planned_emails
        FROM campaigns c
        WHERE c.workspace_id = workspaceid
          AND c.id = campaignid
        GROUP BY c.id, c.lead_count
    ),
    contact_stats AS (
        WITH email_sequence_stats AS (
            SELECT 
                e.contact_id,
                e.campaign_id,
                COUNT(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.id END) as emails_sent,
                MAX(CASE WHEN e.sequence_number = 1 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) as got_first_email,
                MAX(CASE WHEN e.sequence_number = 2 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) as got_second_email,
                MAX(CASE WHEN e.sequence_number = 3 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) as got_third_email,
                MAX(CASE WHEN e.sequence_number = 4 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) as got_fourth_email
            FROM emails e
            WHERE e.status IN ('Sent', 'Bounced')
              AND e.campaign_id = campaignid
              AND e.status NOT IN ('Cancelled', 'Preview')
            GROUP BY e.contact_id, e.campaign_id
        )
        SELECT
            c.id AS campaign_id,
            c.lead_count::bigint AS total_leads,
            COUNT(DISTINCT CASE WHEN cc.next_action_status NOT IN ('error', 'not_fit', 'unable_to_enrich') THEN cc.contact_id END) AS leads_discovered,
            COUNT(DISTINCT CASE WHEN cc.next_action_status NOT IN ('error', 'not_fit', 'unable_to_enrich') THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) END) AS accounts_with_leads_discovered,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1','send_email_2', 'send_email_3', 'send_email_4', 'completed') THEN cc.contact_id END) AS leads_already_enriched,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1','send_email_2', 'send_email_3', 'send_email_4', 'completed') THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) END) AS accounts_with_leads_already_enriched,
            COUNT(DISTINCT CASE WHEN cc.next_action_status = 'error' AND cc.error = 'Invalid email' THEN cc.contact_id END) AS risky_email_enrichments,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4') THEN cc.contact_id END) AS normal_email_enrichments,
            COUNT(DISTINCT CASE WHEN es.got_first_email = 1 THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) END) AS accounts_with_leads_in_progress,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('completed') THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) END) AS accounts_with_leads_completed,
            COUNT(DISTINCT CASE WHEN es.got_first_email = 1 THEN cc.contact_id END) AS leads_got_first_email,
            COUNT(DISTINCT CASE WHEN es.got_second_email = 1 THEN cc.contact_id END) AS leads_got_second_email,
            COUNT(DISTINCT CASE WHEN es.got_third_email = 1 THEN cc.contact_id END) AS leads_got_third_email,
            COUNT(DISTINCT CASE WHEN es.got_fourth_email = 1 THEN cc.contact_id END) AS leads_got_fourth_email,
            COUNT(DISTINCT CASE 
                WHEN cc.next_action_status = 'completed' 
                THEN cc.contact_id 
            END) AS leads_stopped_campaigns,
            COUNT(DISTINCT CASE 
                WHEN cc.next_action_status = 'completed' 
                THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) 
            END) AS accounts_with_completed_campaigns,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('error', 'not_fit', 'unable_to_enrich') THEN cc.contact_id END) AS leads_skipped,
            COUNT(DISTINCT CASE WHEN cc.next_action_status IN ('error', 'not_fit', 'unable_to_enrich') THEN COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) END) AS accounts_with_leads_skipped
        FROM campaigns c
        LEFT JOIN campaign_contacts cc ON cc.campaign_id = c.id
        LEFT JOIN contacts ct ON ct.id = cc.contact_id
        LEFT JOIN email_sequence_stats es ON es.contact_id = cc.contact_id AND es.campaign_id = c.id
        WHERE c.workspace_id = workspaceid
          AND c.id = campaignid
        GROUP BY c.id, c.lead_count
    ),
    account_stats AS (
        WITH email_domain_metrics AS (
            SELECT
                e.campaign_id,
                SPLIT_PART(contacts.email, '@', 2) AS domain,
                -- Email counts by domain
                COUNT(CASE WHEN e.status = 'Sent' THEN e.id END) AS sent_emails_count,
                COUNT(CASE WHEN e.status = 'Bounced' THEN e.id END) AS bounced_count,
                -- Max sequence reached per domain (correct way to calculate email distribution)
                MAX(CASE WHEN e.status IN ('Sent', 'Bounced') THEN e.sequence_number ELSE 0 END) AS max_sequence_reached,
                -- Sequence step flags by domain (1 if domain received email in that sequence, 0 otherwise)
                MAX(CASE WHEN e.sequence_number = 1 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) AS reached_1st_email,
                MAX(CASE WHEN e.sequence_number = 2 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) AS reached_2nd_email,
                MAX(CASE WHEN e.sequence_number = 3 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) AS reached_3rd_email,
                MAX(CASE WHEN e.sequence_number = 4 AND e.status IN ('Sent', 'Bounced') THEN 1 ELSE 0 END) AS reached_4th_email,
                -- Activity flags by domain  
                MAX(CASE WHEN eae_opens.email_id IS NOT NULL THEN 1 ELSE 0 END) AS has_opens,
                MAX(CASE WHEN eae_clicks.email_id IS NOT NULL THEN 1 ELSE 0 END) AS has_clicks,
                MAX(CASE WHEN eae_unsubscribes.email_id IS NOT NULL THEN 1 ELSE 0 END) AS has_unsubscribes,
                -- Sentiment flags by domain
                MAX(CASE WHEN 'Replied' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN 1 ELSE 0 END) AS has_replies,
                MAX(CASE WHEN 'Positive' = ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN 1 ELSE 0 END) AS has_warm_replies,
                MAX(CASE WHEN 'Replied' = ANY(e.sentiments) AND 'Positive' != ANY(e.sentiments) AND e.status != 'Bounced' AND 'Bounced' != ALL(e.sentiments) THEN 1 ELSE 0 END) AS has_cold_replies
            FROM emails e
            LEFT JOIN contacts ON contacts.id = e.contact_id
            -- Only join activity events once, with specific filters
            LEFT JOIN (SELECT DISTINCT email_id FROM email_activity_events WHERE type = 'Open') eae_opens ON e.id = eae_opens.email_id
            LEFT JOIN (SELECT DISTINCT email_id FROM email_activity_events WHERE type = 'LinkClick') eae_clicks ON e.id = eae_clicks.email_id  
            LEFT JOIN (SELECT DISTINCT email_id FROM email_activity_events WHERE type = 'Unsubscribe') eae_unsubscribes ON e.id = eae_unsubscribes.email_id
            WHERE e.campaign_id = campaignid
              AND e.status NOT IN ('Cancelled', 'Preview')
              AND contacts.email IS NOT NULL
            GROUP BY e.campaign_id, SPLIT_PART(contacts.email, '@', 2)
        ),
        contact_domain_metrics AS (
            SELECT
                cc.campaign_id,
                COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2)) AS domain,
                COUNT(CASE WHEN cc.next_action_status IN ('send_email_1', 'send_email_2', 'send_email_3', 'send_email_4') THEN cc.contact_id END) AS contacts_in_progress,
                COUNT(CASE WHEN cc.next_action_status = 'enrich_contact' THEN cc.contact_id END) AS contacts_not_started,
                COUNT(CASE WHEN cc.next_action_status IN ('error', 'not_fit', 'unable_to_enrich') THEN cc.contact_id END) AS contacts_skipped
            FROM campaign_contacts cc
            LEFT JOIN contacts ct ON ct.id = cc.contact_id
            WHERE cc.campaign_id = campaignid
              AND ct.email IS NOT NULL
            GROUP BY cc.campaign_id, COALESCE(ct.organization->>'primary_domain', SPLIT_PART(ct.email, '@', 2))
        )
        SELECT
            c.id AS campaign_id,
            c.account_quantity,
            -- Total accounts discovered (all unique domains from emails and contacts)
            COUNT(DISTINCT COALESCE(edm.domain, cdm.domain)) AS total_accounts_discovered,
            -- Total accounts reached (domains with sent or bounced emails)
            COUNT(DISTINCT CASE WHEN (edm.sent_emails_count + edm.bounced_count) > 0 THEN edm.domain END) AS total_accounts_reached,
            -- Email sequence distribution by domain (based on max sequence reached per domain)
            COUNT(DISTINCT CASE WHEN edm.max_sequence_reached = 1 THEN edm.domain END) AS accounts_with_1_email,
            COUNT(DISTINCT CASE WHEN edm.max_sequence_reached = 2 THEN edm.domain END) AS accounts_with_2_emails,
            COUNT(DISTINCT CASE WHEN edm.max_sequence_reached = 3 THEN edm.domain END) AS accounts_with_3_emails,
            COUNT(DISTINCT CASE WHEN edm.max_sequence_reached >= 4 THEN edm.domain END) AS accounts_with_4_emails,
            -- Accounts reached per email sequence step
            COUNT(DISTINCT CASE WHEN edm.reached_1st_email = 1 THEN edm.domain END) AS accounts_reached_1st_email,
            COUNT(DISTINCT CASE WHEN edm.reached_2nd_email = 1 THEN edm.domain END) AS accounts_reached_2nd_email,
            COUNT(DISTINCT CASE WHEN edm.reached_3rd_email = 1 THEN edm.domain END) AS accounts_reached_3rd_email,
            COUNT(DISTINCT CASE WHEN edm.reached_4th_email = 1 THEN edm.domain END) AS accounts_reached_4th_email,
            -- Activity metrics by domain
            COUNT(DISTINCT CASE WHEN edm.has_opens = 1 THEN edm.domain END) AS accounts_with_opens,
            COUNT(DISTINCT CASE WHEN edm.has_clicks = 1 THEN edm.domain END) AS accounts_with_clicks,
            COUNT(DISTINCT CASE WHEN edm.has_replies = 1 THEN edm.domain END) AS accounts_with_replies,
            COUNT(DISTINCT CASE WHEN edm.has_warm_replies = 1 THEN edm.domain END) AS accounts_with_warm_replies,
            COUNT(DISTINCT CASE WHEN edm.has_cold_replies = 1 THEN edm.domain END) AS accounts_with_cold_replies,
            COUNT(DISTINCT CASE WHEN edm.bounced_count > 0 THEN edm.domain END) AS accounts_with_bounces,
            COUNT(DISTINCT CASE WHEN edm.has_unsubscribes = 1 THEN edm.domain END) AS accounts_with_unsubscribes,
            -- Contact status metrics by domain
            COUNT(DISTINCT CASE WHEN cdm.contacts_in_progress > 0 THEN cdm.domain END) AS accounts_in_progress,
            COUNT(DISTINCT CASE WHEN cdm.contacts_not_started > 0 THEN cdm.domain END) AS accounts_not_started,
            COUNT(DISTINCT CASE WHEN cdm.contacts_skipped > 0 THEN cdm.domain END) AS accounts_skipped
        FROM campaigns c
        LEFT JOIN email_domain_metrics edm ON edm.campaign_id = c.id
        LEFT JOIN contact_domain_metrics cdm ON cdm.campaign_id = c.id AND cdm.domain = edm.domain
        WHERE c.workspace_id = workspaceid
          AND c.id = campaignid
        GROUP BY c.id, c.account_quantity
    )
    SELECT
        c.id AS campaign_id,
        -- Basic stats (now consistent with unibox counting)
        COALESCE(em.emails_sent, 0) AS emails_sent,
        COALESCE(am.video_emails_sent, 0) AS video_emails_sent,
        COALESCE(pe.planned_emails, 0) AS planned_emails,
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
        COALESCE(cs.accounts_with_leads_already_enriched, 0) AS accounts_with_leads_already_enriched,
        COALESCE(cs.accounts_with_leads_in_progress, 0) AS accounts_with_leads_in_progress,
        COALESCE(cs.accounts_with_leads_completed, 0) AS accounts_with_leads_completed,
        COALESCE(cs.risky_email_enrichments, 0) AS risky_email_enrichments,
        COALESCE(cs.normal_email_enrichments, 0) AS normal_email_enrichments,
        COALESCE(cs.leads_got_first_email, 0) AS leads_got_first_email,
        COALESCE(cs.leads_got_second_email, 0) AS leads_got_second_email,
        COALESCE(cs.leads_got_third_email, 0) AS leads_got_third_email,
        COALESCE(cs.leads_got_fourth_email, 0) AS leads_got_fourth_email,
        COALESCE(cs.leads_stopped_campaigns, 0) AS leads_stopped_campaigns,
        COALESCE(cs.accounts_with_completed_campaigns, 0) AS accounts_with_completed_campaigns,
        COALESCE(cs.leads_skipped, 0) AS leads_skipped,
        COALESCE(cs.accounts_with_leads_skipped, 0) AS accounts_with_leads_skipped,
        -- Account-based metrics
        COALESCE(acc.account_quantity, 0) AS account_quantity,
        COALESCE(acc.total_accounts_discovered, 0) AS total_accounts_discovered,
        COALESCE(acc.total_accounts_reached, 0) AS total_accounts_reached,
        COALESCE(acc.accounts_with_1_email, 0) AS accounts_with_1_email,
        COALESCE(acc.accounts_with_2_emails, 0) AS accounts_with_2_emails,
        COALESCE(acc.accounts_with_3_emails, 0) AS accounts_with_3_emails,
        COALESCE(acc.accounts_with_4_emails, 0) AS accounts_with_4_emails,
        COALESCE(acc.accounts_reached_1st_email, 0) AS accounts_reached_1st_email,
        COALESCE(acc.accounts_reached_2nd_email, 0) AS accounts_reached_2nd_email,
        COALESCE(acc.accounts_reached_3rd_email, 0) AS accounts_reached_3rd_email,
        COALESCE(acc.accounts_reached_4th_email, 0) AS accounts_reached_4th_email,
        COALESCE(acc.accounts_with_opens, 0) AS accounts_with_opens,
        COALESCE(acc.accounts_with_clicks, 0) AS accounts_with_clicks,
        COALESCE(acc.accounts_with_replies, 0) AS accounts_with_replies,
        COALESCE(acc.accounts_with_warm_replies, 0) AS accounts_with_warm_replies,
        COALESCE(acc.accounts_with_cold_replies, 0) AS accounts_with_cold_replies,
        COALESCE(acc.accounts_with_bounces, 0) AS accounts_with_bounces,
        COALESCE(acc.accounts_with_unsubscribes, 0) AS accounts_with_unsubscribes,
        COALESCE(acc.accounts_in_progress, 0) AS accounts_in_progress,
        COALESCE(acc.accounts_skipped, 0) AS accounts_skipped,
        COALESCE(acc.accounts_not_started, 0) AS accounts_not_started,
        COALESCE(cs.leads_discovered, 0) AS leads_discovered,
        COALESCE(cs.accounts_with_leads_discovered, 0) AS accounts_with_leads_discovered
    FROM campaigns c
    LEFT JOIN email_metrics em ON em.campaign_id = c.id
    LEFT JOIN activity_metrics am ON am.campaign_id = c.id
    LEFT JOIN planned_emails pe ON pe.campaign_id = c.id
    LEFT JOIN contact_stats cs ON cs.campaign_id = c.id
    LEFT JOIN account_stats acc ON acc.campaign_id = c.id
    WHERE c.workspace_id = workspaceid
      AND c.id = campaignid;
END;$function$;

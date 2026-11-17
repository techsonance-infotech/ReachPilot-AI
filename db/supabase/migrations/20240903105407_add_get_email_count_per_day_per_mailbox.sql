set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.get_email_counts_per_day_per_mailbox(p_start_date date)
 RETURNS TABLE(_mailbox_id uuid, _email_date date, _sent_email_count bigint, _scheduled_email_count bigint, _total_email_count bigint)
 LANGUAGE plpgsql
AS $function$
BEGIN
    RETURN QUERY
    WITH daily_email_counts AS (
        SELECT
            mailbox_id,
            email_date,
            COALESCE(SUM(CASE WHEN status = 'Sent' THEN 1 ELSE 0 END), 0) AS sent_email_count,
            COALESCE(SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END), 0) AS scheduled_email_count,
            COALESCE(SUM(CASE WHEN status = 'Sent' THEN 1 ELSE 0 END), 0) +
            COALESCE(SUM(CASE WHEN status = 'Scheduled' THEN 1 ELSE 0 END), 0) AS total_email_count
        FROM (
            -- Subquery for sent emails
            SELECT
                mailbox_id,
                DATE(sent_at) AS email_date,
                'Sent' AS status
            FROM emails
            WHERE
                sent_at >= p_start_date::timestamp

            UNION ALL

            -- Subquery for scheduled emails
            SELECT
                mailbox_id,
                DATE(send_at) AS email_date,
                'Scheduled' AS status
            FROM emails
            WHERE
                send_at >= p_start_date::timestamp
        ) AS combined_data
        GROUP BY mailbox_id, email_date
    )
    SELECT
        mailbox_id,
        email_date,
        sent_email_count,
        scheduled_email_count,
        total_email_count
    FROM daily_email_counts
    ORDER BY mailbox_id, email_date;
END;
$function$
;

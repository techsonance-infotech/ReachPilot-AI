import { ApiError } from "@/common/models/api/ApiError";
import { EventAggregationsInDay } from "@/common/models/api/emailMetrics/emailMetrics";
import pg from "@/server/services/db";
import log from "@/server/utils/log";

export type GetEmailMetricsBetweenDatesOptions = {
    workspaceId: string;
    timeframe: {
        startDate: string;
        endDate: string;
    };
};

export async function getEmailMetricsBetweenDates({
    workspaceId,
    timeframe: { startDate, endDate },
}: GetEmailMetricsBetweenDatesOptions): Promise<EventAggregationsInDay[]> {
    try {
        const result = await pg.raw<{
            rows: Array<{
                day: string;
                send_count: string;
                open_count: string;
                link_click_count: string;
                reply_count: string;
                bounced_count: string;
            }>;
        }>(
            `
            WITH date_series AS (
                SELECT date_trunc('day', d)::date AS day_date
                FROM generate_series(
                    ?::date,
                    ?::date,
                    '1 day'::interval
                ) d
            ),
            sent_emails AS (
                SELECT 
                    e.id,
                    e.sent_at,
                    e.sentiments
                FROM emails e
                INNER JOIN campaigns c ON c.id = e.campaign_id
                WHERE e.workspace_id = ?
                  AND e.from_email != 'hello@instasdr.ai'
                  AND e.status IN ('Sent', 'Bounced')
                  AND e.sent_at >= ?
                  AND e.sent_at <= ?
                  AND c.status IN ('Running', 'Paused', 'Completed', 'Waiting for mailboxes')
            ),
            daily_sends AS (
                SELECT 
                    (se.sent_at AT TIME ZONE 'America/Los_Angeles')::date AS day_date,
                    COUNT(*) AS send_count,
                    COUNT(*) FILTER (WHERE 'Bounced' = ANY(se.sentiments)) AS bounced_count
                FROM sent_emails se
                GROUP BY 1
            ),
            daily_replies AS (
                SELECT 
                    (e.received_at AT TIME ZONE 'America/Los_Angeles')::date AS day_date,
                    COUNT(*) AS reply_count
                FROM emails e
                WHERE e.workspace_id = ?
                  AND e.status = 'Received'
                  AND 'Replied' = ANY(e.sentiments)
                  AND NOT ('Bounced' = ANY(e.sentiments))
                  AND e.received_at >= ?
                  AND e.received_at <= ?
                GROUP BY 1
            ),
            unique_opens AS (
                SELECT DISTINCT ON (eae.email_id)
                    eae.email_id,
                    (eae.timestamp AT TIME ZONE 'America/Los_Angeles')::date AS day_date
                FROM email_activity_events eae
                INNER JOIN sent_emails se ON se.id = eae.email_id
                WHERE eae.type = 'Open'
                  AND eae.timestamp >= ?
                  AND eae.timestamp <= ?
                ORDER BY eae.email_id, eae.timestamp
            ),
            unique_clicks AS (
                SELECT DISTINCT ON (eae.email_id)
                    eae.email_id,
                    (eae.timestamp AT TIME ZONE 'America/Los_Angeles')::date AS day_date
                FROM email_activity_events eae
                INNER JOIN sent_emails se ON se.id = eae.email_id
                WHERE eae.type = 'LinkClick'
                  AND eae.timestamp >= ?
                  AND eae.timestamp <= ?
                ORDER BY eae.email_id, eae.timestamp
            ),
            daily_opens AS (
                SELECT day_date, COUNT(*) AS open_count
                FROM unique_opens
                GROUP BY 1
            ),
            daily_clicks AS (
                SELECT day_date, COUNT(*) AS link_click_count
                FROM unique_clicks
                GROUP BY 1
            )
            SELECT 
                to_char(ds.day_date, 'YYYY-MM-DD') AS day,
                COALESCE(dse.send_count, 0) AS send_count,
                COALESCE(dop.open_count, 0) AS open_count,
                COALESCE(dcl.link_click_count, 0) AS link_click_count,
                COALESCE(dre.reply_count, 0) AS reply_count,
                COALESCE(dse.bounced_count, 0) AS bounced_count
            FROM date_series ds
            LEFT JOIN daily_sends dse ON dse.day_date = ds.day_date
            LEFT JOIN daily_opens dop ON dop.day_date = ds.day_date
            LEFT JOIN daily_clicks dcl ON dcl.day_date = ds.day_date
            LEFT JOIN daily_replies dre ON dre.day_date = ds.day_date
            ORDER BY ds.day_date
            `,
            [
                startDate,
                endDate,
                workspaceId,
                startDate,
                endDate,
                workspaceId,
                startDate,
                endDate,
                startDate,
                endDate,
                startDate,
                endDate,
            ],
        );

        return result.rows.map((row) => ({
            day: row.day,
            send_count: Number(row.send_count),
            open_count: Number(row.open_count),
            link_click_count: Number(row.link_click_count),
            reply_count: Number(row.reply_count),
            schedule_count: 0,
            bounced_count: Number(row.bounced_count),
        }));
    } catch (error) {
        log.error("Error fetching email metrics", { error });
        throw new ApiError({
            status: 500,
            message: "Error fetching campaigns activity count",
        });
    }
}

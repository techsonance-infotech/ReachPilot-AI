SELECT
  MAX(c.id :: TEXT) AS "campaign_id",
  MAX(c.name) AS "campaign_name",
  (e.send_at AT TIME ZONE 'America/Los_Angeles') :: date AS "date",
  count(1) AS total_emails,
  COUNT(1) FILTER (
    WHERE
      e.status = 'Sent'
  ) AS sent_emails,
  COUNT(1) FILTER (
    WHERE
      e.status = 'Scheduled'
  ) AS scheduled_emails,
  COUNT(1) FILTER (
    WHERE
      e.status = 'Bounced'
  ) AS bounced_emails
FROM
  emails e
  INNER JOIN campaigns c ON c.id = e.campaign_id
WHERE
  e.workspace_id = ''
  AND e.status != 'Received'
GROUP BY
  c.id,
  (e.send_at AT TIME ZONE 'America/Los_Angeles') :: date
ORDER BY
  c.id,
  "date";
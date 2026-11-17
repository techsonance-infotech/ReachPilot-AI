SELECT
	m.id AS "mailbox_id",
	m.email AS "mailbox_email",
	(e.send_at AT TIME ZONE 'America/Los_Angeles') :: date AS "date",
	COUNT(1) AS total_emails,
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
INNER JOIN mailboxes m ON
	m.id = e.mailbox_id
WHERE
	e.status != 'Received'
GROUP BY
	m.id,
	m.email,
	(e.send_at AT TIME ZONE 'America/Los_Angeles') :: date
ORDER BY
	m.id,
	"date";
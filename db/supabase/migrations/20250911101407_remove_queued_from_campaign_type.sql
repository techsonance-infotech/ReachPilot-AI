ALTER TYPE campaign_status RENAME TO campaign_status_old;

CREATE TYPE public."campaign_status" AS ENUM (
	'Draft',
	'Planning',
	'Running',
	'Paused',
	'Completed',
	'Waiting for mailboxes');

ALTER TABLE campaigns ALTER COLUMN status DROP DEFAULT;

ALTER TABLE campaigns
ALTER COLUMN status
TYPE campaign_status
USING status::text::campaign_status;

ALTER TABLE campaigns ALTER COLUMN status SET DEFAULT 'Draft';

DROP TYPE campaign_status_old;

ALTER TABLE custom_domains
ADD COLUMN renewal_date timestamptz;

-- Initialize renewal_date for already active domains to now() + interval '60 days'
UPDATE custom_domains
SET renewal_date = NOW() + INTERVAL '60 days'
WHERE status = 'active';

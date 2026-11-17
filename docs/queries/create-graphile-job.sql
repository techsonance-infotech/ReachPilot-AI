  SELECT
    *
  FROM
    graphile_worker.add_job(
      'generateCampaignLeads' :: text,
      -- identifier (text)
      '{}' :: json,
      -- payload (json)
      'default' :: text,
      -- queue_name (text)
      NOW() :: timestamp,
      -- run_at (timestamp)
      1 :: integer,
      -- max_attempts (integer)
      NULL :: text,
      -- job_key (optional, NULL cast to text)
      0 :: integer,
      -- priority (integer)
      NULL :: text [],
      -- flags (optional, NULL cast to text array)
      NULL :: text -- job_key_mode (optional, NULL cast to text)
    );

-- Possible tasks are:

---- Queue service
-- generateCampaignLeads
-- enrichLeads
-- generateCampaignEmails
-- endCampaign
-- submitVideoBatchJob
-- pollVideoBatchJob
-- processCampaignSequence

---- Email service
-- scheduleSendEmails
-- sendEmails
-- scheduleSyncEmails
-- syncEmails
-- sendSystemEmails
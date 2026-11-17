-- Update campaigns that already have responseHandling metadata
-- If responseHandling key is available, set enableResponseHandling to true
UPDATE campaigns 
SET metadata = jsonb_set(
  metadata, 
  '{wizard,steps,responseHandling,enableResponseHandling}', 
  'true'::jsonb
)
WHERE metadata->'wizard'->'steps'->'responseHandling' IS NOT NULL 
  AND metadata->'wizard'->'steps'->'responseHandling'->'enableResponseHandling' IS NULL;

-- Add the lead_info column
ALTER TABLE campaigns ADD COLUMN lead_info JSONB;

-- Copy data from metadata.leadInfo to lead_info
UPDATE campaigns 
SET lead_info = metadata->'leadInfo'
WHERE metadata->>'leadInfo' IS NOT NULL;

-- Remove leadInfo from metadata
UPDATE campaigns 
SET metadata = (metadata::jsonb #- '{leadInfo}')::json
WHERE metadata->>'leadInfo' IS NOT NULL;

-- Set lead_info to not null
ALTER TABLE campaigns ALTER COLUMN lead_info SET NOT NULL;
-- Add entry_campaign_id to campaign_workflows table
-- This will store the campaign that triggers the workflow

ALTER TABLE campaign_workflows 
ADD COLUMN entry_campaign_id UUID REFERENCES campaigns(id) ON DELETE CASCADE;

-- Add comment
COMMENT ON COLUMN campaign_workflows.entry_campaign_id IS 'The campaign that triggers this workflow when completed';

-- Add index for better performance when querying workflows by entry campaign
CREATE INDEX idx_campaign_workflows_entry_campaign_id ON campaign_workflows(entry_campaign_id);

-- Add constraint to ensure entry_campaign_id is not null for active workflows
ALTER TABLE campaign_workflows 
ADD CONSTRAINT check_entry_campaign_id_not_null 
CHECK (entry_campaign_id IS NOT NULL OR is_active = false);

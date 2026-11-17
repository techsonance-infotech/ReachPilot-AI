-- Add visitor list trigger support to workflows

-- Update the workflow_trigger_event enum to include visitor list events
ALTER TYPE workflow_trigger_event ADD VALUE IF NOT EXISTS 'visitor_list_added';

-- Add visitor_list_id column to campaign_workflows table
ALTER TABLE campaign_workflows 
ADD COLUMN visitor_list_id UUID REFERENCES lists(id) ON DELETE CASCADE;

-- Add comment
COMMENT ON COLUMN campaign_workflows.visitor_list_id IS 'The visitor list that triggers this workflow when contacts are added';

-- Add index for better performance when querying workflows by visitor list
CREATE INDEX idx_campaign_workflows_visitor_list_id ON campaign_workflows(visitor_list_id);

-- Update the constraint to allow either entry_campaign_id OR visitor_list_id
ALTER TABLE campaign_workflows 
DROP CONSTRAINT IF EXISTS check_entry_campaign_id_not_null;

ALTER TABLE campaign_workflows 
ADD CONSTRAINT check_workflow_trigger 
CHECK (
  (entry_campaign_id IS NOT NULL AND visitor_list_id IS NULL) OR 
  (entry_campaign_id IS NULL AND visitor_list_id IS NOT NULL) OR 
  is_active = false
);

-- Add executionFlow column to campaign_workflows table
-- This column will store the comprehensive workflow execution data for backend processing

ALTER TABLE campaign_workflows 
ADD COLUMN execution_flow JSONB;

-- Add a comment to document the purpose of this column
COMMENT ON COLUMN campaign_workflows.execution_flow IS 'Comprehensive workflow execution data including nodes, transitions, conditions, and metadata for backend processing';

-- Migration: Add trigger_campaign_ids column and update trigger function for chained campaigns
-- This adds a new column to store trigger campaign IDs and updates the trigger function to use it

-- Add the trigger_campaign_ids column
ALTER TABLE campaign_workflows 
ADD COLUMN trigger_campaign_ids UUID[] DEFAULT '{}';

-- Add a comment to explain the column
COMMENT ON COLUMN campaign_workflows.trigger_campaign_ids IS 'Array of campaign IDs that act as triggers for this workflow. When any of these campaigns complete, the workflow will be triggered.';

-- Create an index for better performance when querying by trigger campaign IDs
CREATE INDEX idx_campaign_workflows_trigger_campaign_ids 
ON campaign_workflows USING GIN (trigger_campaign_ids);

-- Update the trigger function to use the new trigger_campaign_ids column
CREATE OR REPLACE FUNCTION trigger_workflow_for_completed_contact()
RETURNS TRIGGER 
SECURITY DEFINER
AS $$
DECLARE
    workflow_count integer;
    campaign_workspace_id uuid;
BEGIN
    -- Only process if the contact was marked as completed
    IF NEW.next_action_status = 'completed' AND (OLD.next_action_status IS NULL OR OLD.next_action_status != 'completed') THEN
        
        -- Get the workspace_id for the campaign
        SELECT workspace_id INTO campaign_workspace_id
        FROM campaigns 
        WHERE id = NEW.campaign_id;
        
        -- Check if there are any active workflows that use this campaign as a trigger
        -- This includes workflows where this campaign is the entry point OR where this campaign is in trigger_campaign_ids
        SELECT COUNT(*) INTO workflow_count
        FROM campaign_workflows
        WHERE (
            -- Check if this campaign is the entry point
            entry_campaign_id = NEW.campaign_id 
            OR 
            -- Check if this campaign is in the trigger_campaign_ids array
            NEW.campaign_id = ANY(trigger_campaign_ids)
        )
        AND is_active = true
        AND workspace_id = campaign_workspace_id;
        
        -- Only trigger if there are workflows that use this campaign as a trigger
        IF workflow_count > 0 THEN
            -- Insert a job into the graphile_worker jobs table
            PERFORM graphile_worker.add_job(
                'processWorkflow',
                json_build_object(
                    'contactId', NEW.contact_id,
                    'campaignId', NEW.campaign_id,
                    'workspaceId', campaign_workspace_id,
                    'completionTime', NOW()
                )
            );
            
            -- Log the workflow trigger
            RAISE NOTICE 'Triggered workflow processing for contact % in campaign % (workspace: %)', 
                NEW.contact_id, NEW.campaign_id, campaign_workspace_id;
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

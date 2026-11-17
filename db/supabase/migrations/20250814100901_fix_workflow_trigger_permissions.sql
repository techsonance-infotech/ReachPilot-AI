-- Migration: Fix permissions for workflow trigger function
-- Use SECURITY DEFINER to run with elevated privileges

-- Update the trigger function to use SECURITY DEFINER
-- This makes the function run with the privileges of the function owner (postgres/supabase_admin)
CREATE OR REPLACE FUNCTION trigger_workflow_for_completed_contact()
RETURNS TRIGGER 
SECURITY DEFINER  -- This is the key addition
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
        
        -- Check if there are any active workflows with this campaign as entry point
        SELECT COUNT(*) INTO workflow_count
        FROM campaign_workflows
        WHERE entry_campaign_id = NEW.campaign_id 
          AND is_active = true
          AND workspace_id = campaign_workspace_id;
        
        -- Only trigger if there are workflows that use this campaign as entry point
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

-- Remove complex workflow trigger functions and implement logic in queue system
-- This migration removes the complex trigger-based workflow logic and moves it to the queue system

-- Drop the existing trigger first
DROP TRIGGER IF EXISTS trigger_check_campaign_completion_workflows ON campaign_contacts;

-- Drop the complex trigger function
DROP FUNCTION IF EXISTS check_campaign_completion_workflows();

-- Drop the workflow enrollment function
DROP FUNCTION IF EXISTS enroll_contact_in_workflow(UUID, UUID, UUID, UUID, TEXT);

-- Create a simple trigger that just queues a job for workflow processing
CREATE OR REPLACE FUNCTION queue_workflow_processing()
RETURNS TRIGGER AS $$
BEGIN
    -- Only process when campaign contact status changes to 'completed'
    IF NEW.next_action_status = 'completed' AND 
       (OLD.next_action_status IS NULL OR OLD.next_action_status != 'completed') THEN
        
        -- Queue job for workflow processing
        PERFORM graphile_worker.add_job(
            'processWorkflowTriggers',
            jsonb_build_object(
                'contactId', NEW.contact_id,
                'campaignId', NEW.campaign_id,
                'workspaceId', NEW.workspace_id,
                'completionTime', NOW()
            ),
            'default',
            NOW(),
            3, -- max_attempts
            NULL, -- job_key
            0, -- priority
            NULL, -- flags
            NULL  -- job_key_mode
        );
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the new trigger
CREATE TRIGGER trigger_queue_workflow_processing
    AFTER UPDATE ON campaign_contacts
    FOR EACH ROW
    EXECUTE FUNCTION queue_workflow_processing();

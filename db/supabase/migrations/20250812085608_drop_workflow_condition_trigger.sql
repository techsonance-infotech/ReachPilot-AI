-- Drop all triggers that use graphile_worker.add_job function
-- This function is not available in the current environment and causes errors

-- Drop triggers on emails table
DROP TRIGGER IF EXISTS trigger_process_workflow_conditions_on_email_update ON emails;

-- Drop triggers on campaign_contacts table
DROP TRIGGER IF EXISTS trigger_queue_workflow_processing ON campaign_contacts;
DROP TRIGGER IF EXISTS trigger_check_campaign_completion_workflows ON campaign_contacts;

-- Drop the trigger functions
DROP FUNCTION IF EXISTS process_workflow_conditions_on_email_update();
DROP FUNCTION IF EXISTS queue_workflow_processing();
DROP FUNCTION IF EXISTS check_campaign_completion_workflows();
DROP FUNCTION IF EXISTS enroll_contact_in_workflow(UUID, UUID, UUID, UUID, TEXT);


-- Create trigger function for visitor list workflow processing
CREATE OR REPLACE FUNCTION trigger_workflow_for_visitor_list_contact()
RETURNS TRIGGER 
SECURITY DEFINER
AS $$
DECLARE
    workflow_count integer;
    workspace_id uuid;
BEGIN
    -- Get the workspace_id for the visitor list
    SELECT l.workspace_id INTO workspace_id
    FROM lists l
    WHERE l.id = NEW.visitor_list_id;
    
    -- Check if there are any active workflows that use this visitor list as a trigger
    SELECT COUNT(*) INTO workflow_count
    FROM campaign_workflows
    WHERE visitor_list_id = NEW.visitor_list_id 
      AND is_active = true
      AND workspace_id = workspace_id;
    
    -- Only trigger if there are workflows that use this visitor list as entry point
    IF workflow_count > 0 THEN
        -- Insert a job into the graphile_worker jobs table
        PERFORM graphile_worker.add_job(
            'processVisitorListWorkflow',
            json_build_object(
                'contactId', NEW.id,
                'visitorListId', NEW.visitor_list_id,
                'workspaceId', workspace_id,
                'addedTime', NOW()
            )
        );
        
        -- Log the workflow trigger
        RAISE NOTICE 'Triggered visitor list workflow processing for contact % in visitor list % (workspace: %)', 
            NEW.id, NEW.visitor_list_id, workspace_id;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger on visitor_contacts table
CREATE TRIGGER trigger_check_visitor_list_workflows
    AFTER INSERT ON visitor_contacts
    FOR EACH ROW
    EXECUTE FUNCTION trigger_workflow_for_visitor_list_contact();

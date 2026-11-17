-- Update workflow completion trigger to add contacts to trigger campaigns
-- This migration updates the existing check_campaign_completion_workflows function
-- to also queue jobs for adding contacts to trigger campaigns

-- Drop the existing trigger first
DROP TRIGGER IF EXISTS trigger_check_campaign_completion_workflows ON campaign_contacts;

-- Update the function to also handle trigger campaign enrollment
CREATE OR REPLACE FUNCTION check_campaign_completion_workflows()
RETURNS TRIGGER AS $$
DECLARE
    v_contact RECORD;
    v_workflow_trigger RECORD;
    v_workflow_stage RECORD;
    v_target_campaign_id UUID;
    v_workspace_id UUID;
BEGIN
    -- Only process when campaign contact status changes to 'completed'
    IF NEW.next_action_status = 'completed' AND 
       (OLD.next_action_status IS NULL OR OLD.next_action_status != 'completed') THEN
        
        -- Get contact details
        SELECT c.*, NEW.workspace_id
        INTO v_contact
        FROM contacts c
        WHERE c.id = NEW.contact_id;

        v_workspace_id := NEW.workspace_id;

        -- Check for workflow triggers that respond to campaign completion
        FOR v_workflow_trigger IN
            SELECT wt.*, cw.name as workflow_name
            FROM workflow_triggers wt
            JOIN campaign_workflows cw ON wt.workflow_id = cw.id
            WHERE wt.workspace_id = v_contact.workspace_id
            AND wt.trigger_event = 'campaign_completed'
            AND wt.is_active = true
            AND cw.is_active = true
        LOOP
            -- Check if trigger conditions are met
            IF check_trigger_conditions(
                v_contact.workspace_id,
                v_contact.id,
                v_workflow_trigger.conditions,
                jsonb_build_object(
                    'campaign_id', NEW.campaign_id,
                    'campaign_status', NEW.next_action_status,
                    'unsubscribed_at', NEW.unsubscribed_at
                )
            ) THEN
                -- Enroll contact in workflow
                INSERT INTO workflow_enrollments (
                    workflow_id, contact_id, current_stage_id,
                    enrollment_source, context
                ) VALUES (
                    v_workflow_trigger.workflow_id, 
                    v_contact.id, 
                    v_workflow_trigger.target_stage_id,
                    'campaign_completion', 
                    jsonb_build_object(
                        'trigger_id', v_workflow_trigger.id,
                        'completed_campaign_id', NEW.campaign_id,
                        'completion_time', NOW()
                    )
                )
                ON CONFLICT (workflow_id, contact_id) 
                DO UPDATE SET
                    current_stage_id = v_workflow_trigger.target_stage_id,
                    current_stage_entered_at = NOW(),
                    status = 'active',
                    updated_at = NOW();

                -- Check if the target stage is a campaign stage and queue the job
                SELECT ws.* INTO v_workflow_stage
                FROM workflow_stages ws
                WHERE ws.id = v_workflow_trigger.target_stage_id;

                IF v_workflow_stage.stage_type = 'campaign' AND v_workflow_stage.configuration IS NOT NULL THEN
                    v_target_campaign_id := (v_workflow_stage.configuration->>'campaign_id')::UUID;
                    
                    IF v_target_campaign_id IS NOT NULL THEN
                        -- Queue job to add contact to trigger campaign
                        PERFORM graphile_worker.add_job(
                            'addContactToTriggerCampaign',
                            jsonb_build_object(
                                'campaignId', v_target_campaign_id,
                                'contactId', v_contact.id,
                                'workspaceId', v_workspace_id
                            ),
                            'default',
                            NOW(),
                            5, -- max_attempts
                            NULL, -- job_key
                            0, -- priority
                            NULL, -- flags
                            NULL  -- job_key_mode
                        );
                    END IF;
                END IF;
            END IF;
        END LOOP;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Recreate the trigger
CREATE TRIGGER trigger_check_campaign_completion_workflows
    AFTER UPDATE ON campaign_contacts
    FOR EACH ROW
    EXECUTE FUNCTION check_campaign_completion_workflows();

-- Also update the workflow enrollment function to handle immediate campaign enrollment
CREATE OR REPLACE FUNCTION enroll_contact_in_workflow(
    p_workspace_id UUID,
    p_contact_id UUID,
    p_workflow_id UUID,
    p_stage_id UUID DEFAULT NULL,
    p_source TEXT DEFAULT 'manual'
) RETURNS UUID AS $$
DECLARE
    v_enrollment_id UUID;
    v_first_stage_id UUID;
    v_workflow_stage RECORD;
    v_target_campaign_id UUID;
BEGIN
    -- If no stage specified, get first stage of workflow
    IF p_stage_id IS NULL THEN
        SELECT id INTO v_first_stage_id
        FROM workflow_stages
        WHERE workflow_id = p_workflow_id
        ORDER BY position
        LIMIT 1;
        
        p_stage_id := v_first_stage_id;
    END IF;

    -- Enroll contact
    INSERT INTO workflow_enrollments (
        workflow_id, contact_id, current_stage_id,
        enrollment_source, context
    ) VALUES (
        p_workflow_id, p_contact_id, p_stage_id,
        p_source, jsonb_build_object(
            'enrolled_at', NOW(),
            'workspace_id', p_workspace_id
        )
    )
    ON CONFLICT (workflow_id, contact_id) 
    DO UPDATE SET
        current_stage_id = p_stage_id,
        current_stage_entered_at = NOW(),
        status = 'active',
        updated_at = NOW()
    RETURNING id INTO v_enrollment_id;

    -- Check if the stage is a campaign stage and queue the job immediately
    SELECT ws.* INTO v_workflow_stage
    FROM workflow_stages ws
    WHERE ws.id = p_stage_id;

    IF v_workflow_stage.stage_type = 'campaign' AND v_workflow_stage.configuration IS NOT NULL THEN
        v_target_campaign_id := (v_workflow_stage.configuration->>'campaign_id')::UUID;
        
        IF v_target_campaign_id IS NOT NULL THEN
            -- Queue job to add contact to trigger campaign
            PERFORM graphile_worker.add_job(
                'addContactToTriggerCampaign',
                jsonb_build_object(
                    'campaignId', v_target_campaign_id,
                    'contactId', p_contact_id,
                    'workspaceId', p_workspace_id
                ),
                'default',
                NOW(),
                5, -- max_attempts
                NULL, -- job_key
                0, -- priority
                NULL, -- flags
                NULL  -- job_key_mode
            );
        END IF;
    END IF;

    RETURN v_enrollment_id;
END;
$$ LANGUAGE plpgsql;

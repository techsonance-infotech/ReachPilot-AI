-- Integration with existing email tracking system
-- This migration creates triggers to automatically process email events into workflow activities

-- Function to convert email activity events to lead activities
CREATE OR REPLACE FUNCTION process_email_activity_for_workflows()
RETURNS TRIGGER AS $$
DECLARE
    v_contact_id UUID;
    v_campaign_id UUID;
    v_workspace_id UUID;
    v_activity_type lead_activity_type;
    v_activity_data JSONB;
BEGIN
    -- Get email details
    SELECT e.contact_id, e.campaign_id, e.workspace_id
    INTO v_contact_id, v_campaign_id, v_workspace_id
    FROM emails e
    WHERE e.id = NEW.email_id;

    -- Skip if no contact or workspace found
    IF v_contact_id IS NULL OR v_workspace_id IS NULL THEN
        RETURN NEW;
    END IF;

    -- Map email activity types to lead activity types
    CASE NEW.type
        WHEN 'Open' THEN
            v_activity_type := 'email_opened';
        WHEN 'LinkClick' THEN
            v_activity_type := 'email_clicked';
        WHEN 'Reply' THEN
            v_activity_type := 'email_replied';
        WHEN 'Bounced' THEN
            v_activity_type := 'email_bounced';
        WHEN 'VideoClick' THEN
            v_activity_type := 'video_clicked';
        WHEN 'VideoWatch' THEN
            v_activity_type := 'video_watched';
        ELSE
            -- Skip other event types for now
            RETURN NEW;
    END CASE;

    -- Prepare activity data
    v_activity_data := jsonb_build_object(
        'email_activity_event_id', NEW.id,
        'event_type', NEW.type,
        'timestamp', COALESCE(NEW.timestamp, NEW.created_at),
        'payload', NEW.payload
    );

    -- Process the activity (this will handle scoring and workflow triggers)
    PERFORM process_lead_activity(
        v_workspace_id,
        v_contact_id,
        v_activity_type,
        v_activity_data,
        NEW.email_id,
        v_campaign_id
    );

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger on email_activity_events
CREATE TRIGGER trigger_process_email_activity_for_workflows
    AFTER INSERT ON email_activity_events
    FOR EACH ROW
    EXECUTE FUNCTION process_email_activity_for_workflows();

-- Function to handle campaign completion and trigger workflow transitions
CREATE OR REPLACE FUNCTION check_campaign_completion_workflows()
RETURNS TRIGGER AS $$
DECLARE
    v_contact RECORD;
    v_workflow_trigger RECORD;
BEGIN
    -- Only process when campaign contact status changes to 'completed'
    IF NEW.next_action_status = 'completed' AND 
       (OLD.next_action_status IS NULL OR OLD.next_action_status != 'completed') THEN
        
        -- Get contact details
        SELECT c.*, NEW.workspace_id
        INTO v_contact
        FROM contacts c
        WHERE c.id = NEW.contact_id;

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
            END IF;
        END LOOP;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for campaign completion
CREATE TRIGGER trigger_check_campaign_completion_workflows
    AFTER UPDATE ON campaign_contacts
    FOR EACH ROW
    EXECUTE FUNCTION check_campaign_completion_workflows();

-- Function to check trigger conditions with context
CREATE OR REPLACE FUNCTION check_trigger_conditions(
    p_workspace_id UUID,
    p_contact_id UUID,
    p_conditions JSONB,
    p_context JSONB DEFAULT '{}'
) RETURNS BOOLEAN AS $$
DECLARE
    v_condition JSONB;
    v_result BOOLEAN := true;
    v_field_value TEXT;
    v_expected_value TEXT;
    v_operator TEXT;
    v_contact RECORD;
    v_score_value INTEGER;
BEGIN
    -- Get contact details
    SELECT c.*, cl.lead_status, cl.lead_score
    INTO v_contact
    FROM contacts c
    LEFT JOIN crm_leads cl ON cl.email = c.email AND cl.workspace_id = p_workspace_id
    WHERE c.id = p_contact_id;

    -- If no conditions, always return true
    IF p_conditions IS NULL OR jsonb_array_length(p_conditions) = 0 THEN
        RETURN true;
    END IF;

    -- Check each condition
    FOR v_condition IN SELECT * FROM jsonb_array_elements(p_conditions)
    LOOP
        v_field_value := NULL;
        v_expected_value := v_condition->>'value';
        v_operator := v_condition->>'operator';

        -- Get field value based on field type
        CASE v_condition->>'field'
            WHEN 'email_domain' THEN
                v_field_value := SPLIT_PART(v_contact.email, '@', 2);
            WHEN 'company_name' THEN
                v_field_value := v_contact.company_name;
            WHEN 'lead_status' THEN
                v_field_value := v_contact.lead_status;
            WHEN 'campaign_id' THEN
                v_field_value := p_context->>'campaign_id';
            WHEN 'unsubscribed' THEN
                v_field_value := CASE WHEN v_contact.unsubscribed_at IS NOT NULL THEN 'true' ELSE 'false' END;
            ELSE
                -- Check if it's a score field
                IF v_condition->>'field' LIKE 'score_%' THEN
                    SELECT current_score INTO v_score_value
                    FROM lead_scores
                    WHERE workspace_id = p_workspace_id
                    AND contact_id = p_contact_id
                    AND score_type = REPLACE(v_condition->>'field', 'score_', '')::lead_score_type;
                    
                    v_field_value := COALESCE(v_score_value, 0)::TEXT;
                END IF;
        END CASE;

        -- Apply operator
        CASE v_operator
            WHEN 'equals' THEN
                v_result := v_result AND (v_field_value = v_expected_value);
            WHEN 'not_equals' THEN
                v_result := v_result AND (v_field_value != v_expected_value);
            WHEN 'greater_than' THEN
                v_result := v_result AND (v_field_value::NUMERIC > v_expected_value::NUMERIC);
            WHEN 'less_than' THEN
                v_result := v_result AND (v_field_value::NUMERIC < v_expected_value::NUMERIC);
            WHEN 'contains' THEN
                v_result := v_result AND (v_field_value ILIKE '%' || v_expected_value || '%');
            WHEN 'not_contains' THEN
                v_result := v_result AND (v_field_value NOT ILIKE '%' || v_expected_value || '%');
            WHEN 'exists' THEN
                v_result := v_result AND (v_field_value IS NOT NULL);
            WHEN 'not_exists' THEN
                v_result := v_result AND (v_field_value IS NULL);
        END CASE;

        -- Early exit if any condition fails
        IF NOT v_result THEN
            EXIT;
        END IF;
    END LOOP;

    RETURN v_result;
END;
$$ LANGUAGE plpgsql;

-- Function to manually trigger workflow enrollment (for testing and admin use)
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

    RETURN v_enrollment_id;
END;
$$ LANGUAGE plpgsql;

-- Create an index for better performance on workflow processing
CREATE INDEX idx_workflow_enrollments_ready_for_action 
ON workflow_enrollments(status, next_action_at) 
WHERE status = 'active';

-- Sample data for workflows will be generated by the generate_sample_data.js script
-- This ensures proper workspace IDs and avoids foreign key constraint violations 
-- Workflow Processing Functions
-- These functions handle the core workflow execution logic

-- Function to process lead activity and update scores
CREATE OR REPLACE FUNCTION process_lead_activity(
    p_workspace_id UUID,
    p_contact_id UUID,
    p_activity_type lead_activity_type,
    p_activity_data JSONB DEFAULT '{}',
    p_email_id UUID DEFAULT NULL,
    p_campaign_id UUID DEFAULT NULL,
    p_workflow_id UUID DEFAULT NULL,
    p_crm_lead_id UUID DEFAULT NULL
) RETURNS TABLE(
    activity_id UUID,
    score_changes JSONB
) AS $$
DECLARE
    v_activity_id UUID;
    v_score_changes JSONB := '{}';
    v_rule RECORD;
    v_points INTEGER;
    v_can_apply BOOLEAN;
    v_activity_count INTEGER;
BEGIN
    -- Insert the activity record
    INSERT INTO lead_activities (
        workspace_id, contact_id, activity_type, activity_data,
        email_id, campaign_id, workflow_id, crm_lead_id,
        occurred_at, processed_for_scoring
    ) VALUES (
        p_workspace_id, p_contact_id, p_activity_type, p_activity_data,
        p_email_id, p_campaign_id, p_workflow_id, p_crm_lead_id,
        NOW(), false
    ) RETURNING id INTO v_activity_id;

    -- Process all applicable scoring rules
    FOR v_rule IN 
        SELECT * FROM lead_scoring_rules 
        WHERE workspace_id = p_workspace_id 
        AND activity_type = p_activity_type 
        AND is_active = true
    LOOP
        v_can_apply := true;
        v_points := v_rule.points;

        -- Check max occurrences if specified
        IF v_rule.max_occurrences IS NOT NULL AND v_rule.time_window_hours IS NOT NULL THEN
            SELECT COUNT(*) INTO v_activity_count
            FROM lead_activities 
            WHERE workspace_id = p_workspace_id
            AND contact_id = p_contact_id
            AND activity_type = p_activity_type
            AND occurred_at >= NOW() - (v_rule.time_window_hours || ' hours')::INTERVAL;

            IF v_activity_count >= v_rule.max_occurrences THEN
                v_can_apply := false;
            END IF;
        END IF;

        -- Apply scoring rule if applicable
        IF v_can_apply THEN
            -- Upsert lead score
            INSERT INTO lead_scores (
                workspace_id, contact_id, score_type, current_score, 
                lifetime_score, last_activity_at
            ) VALUES (
                p_workspace_id, p_contact_id, v_rule.score_type, v_points,
                v_points, NOW()
            )
            ON CONFLICT (workspace_id, contact_id, score_type)
            DO UPDATE SET
                current_score = lead_scores.current_score + v_points,
                lifetime_score = lead_scores.lifetime_score + v_points,
                last_activity_at = NOW(),
                updated_at = NOW();

            -- Track score change
            v_score_changes := v_score_changes || jsonb_build_object(
                v_rule.score_type, jsonb_build_object(
                    'rule_name', v_rule.name,
                    'points_added', v_points,
                    'rule_id', v_rule.id
                )
            );
        END IF;
    END LOOP;

    -- Update activity as processed
    UPDATE lead_activities 
    SET 
        processed_for_scoring = true,
        score_points = (
            SELECT SUM((value->>'points_added')::INTEGER) 
            FROM jsonb_each(v_score_changes)
        )
    WHERE id = v_activity_id;

    -- Check for workflow triggers based on score thresholds
    PERFORM check_score_thresholds(p_workspace_id, p_contact_id);

    RETURN QUERY SELECT v_activity_id, v_score_changes;
END;
$$ LANGUAGE plpgsql;

-- Function to apply score decay
CREATE OR REPLACE FUNCTION apply_score_decay(
    p_workspace_id UUID DEFAULT NULL,
    p_contact_id UUID DEFAULT NULL
) RETURNS INTEGER AS $$
DECLARE
    v_records_updated INTEGER := 0;
    v_record RECORD;
    v_days_since_decay INTEGER;
    v_decay_factor DECIMAL;
    v_new_score INTEGER;
BEGIN
    FOR v_record IN 
        SELECT ls.*, lsr.decay_rate
        FROM lead_scores ls
        JOIN lead_scoring_rules lsr ON ls.score_type = lsr.score_type 
        WHERE (p_workspace_id IS NULL OR ls.workspace_id = p_workspace_id)
        AND (p_contact_id IS NULL OR ls.contact_id = p_contact_id)
        AND lsr.decay_rate > 0
        AND lsr.workspace_id = ls.workspace_id
        GROUP BY ls.id, ls.workspace_id, ls.contact_id, ls.score_type, 
                 ls.current_score, ls.lifetime_score, ls.last_activity_at, 
                 ls.last_decay_at, ls.created_at, ls.updated_at, lsr.decay_rate
    LOOP
        -- Calculate days since last decay
        v_days_since_decay := EXTRACT(EPOCH FROM (NOW() - v_record.last_decay_at)) / 86400;
        
        IF v_days_since_decay >= 1 THEN
            -- Apply exponential decay
            v_decay_factor := POWER(1 - v_record.decay_rate, v_days_since_decay);
            v_new_score := GREATEST(0, FLOOR(v_record.current_score * v_decay_factor));
            
            -- Update if score changed
            IF v_new_score != v_record.current_score THEN
                UPDATE lead_scores 
                SET 
                    current_score = v_new_score,
                    last_decay_at = NOW(),
                    updated_at = NOW()
                WHERE id = v_record.id;
                
                v_records_updated := v_records_updated + 1;
            END IF;
        END IF;
    END LOOP;

    RETURN v_records_updated;
END;
$$ LANGUAGE plpgsql;

-- Function to check score thresholds and trigger workflows
CREATE OR REPLACE FUNCTION check_score_thresholds(
    p_workspace_id UUID,
    p_contact_id UUID
) RETURNS INTEGER AS $$
DECLARE
    v_triggers_fired INTEGER := 0;
    v_trigger RECORD;
    v_score_value INTEGER;
    v_condition JSONB;
    v_threshold INTEGER;
    v_operator TEXT;
    v_should_trigger BOOLEAN;
BEGIN
    -- Get all score threshold triggers for this workspace
    FOR v_trigger IN
        SELECT wt.*, wf.name as workflow_name
        FROM workflow_triggers wt
        JOIN campaign_workflows wf ON wt.workflow_id = wf.id
        WHERE wt.workspace_id = p_workspace_id
        AND wt.trigger_event = 'lead_score_threshold'
        AND wt.is_active = true
        AND wf.is_active = true
    LOOP
        v_should_trigger := false;
        
        -- Parse conditions for score thresholds
        FOR v_condition IN SELECT * FROM jsonb_array_elements(v_trigger.conditions)
        LOOP
            IF v_condition->>'field' LIKE 'score_%' THEN
                -- Get current score value
                SELECT current_score INTO v_score_value
                FROM lead_scores
                WHERE workspace_id = p_workspace_id
                AND contact_id = p_contact_id
                AND score_type = REPLACE(v_condition->>'field', 'score_', '')::lead_score_type;
                
                v_score_value := COALESCE(v_score_value, 0);
                v_threshold := (v_condition->>'value')::INTEGER;
                v_operator := v_condition->>'operator';
                
                -- Check threshold condition
                CASE v_operator
                    WHEN 'greater_than' THEN
                        v_should_trigger := v_score_value > v_threshold;
                    WHEN 'greater_than_or_equal' THEN
                        v_should_trigger := v_score_value >= v_threshold;
                    WHEN 'less_than' THEN
                        v_should_trigger := v_score_value < v_threshold;
                    WHEN 'equals' THEN
                        v_should_trigger := v_score_value = v_threshold;
                END CASE;
                
                IF v_should_trigger THEN
                    -- Enroll contact in workflow
                    INSERT INTO workflow_enrollments (
                        workflow_id, contact_id, current_stage_id,
                        enrollment_source, context
                    ) VALUES (
                        v_trigger.workflow_id, p_contact_id, v_trigger.target_stage_id,
                        'score_threshold', jsonb_build_object(
                            'trigger_id', v_trigger.id,
                            'score_type', REPLACE(v_condition->>'field', 'score_', ''),
                            'score_value', v_score_value,
                            'threshold', v_threshold
                        )
                    )
                    ON CONFLICT (workflow_id, contact_id) 
                    DO UPDATE SET
                        current_stage_id = v_trigger.target_stage_id,
                        current_stage_entered_at = NOW(),
                        status = 'active',
                        updated_at = NOW();
                    
                    v_triggers_fired := v_triggers_fired + 1;
                    EXIT; -- Only trigger once per workflow
                END IF;
            END IF;
        END LOOP;
    END LOOP;

    RETURN v_triggers_fired;
END;
$$ LANGUAGE plpgsql;

-- Function to process workflow enrollments that are ready for action
CREATE OR REPLACE FUNCTION process_workflow_actions(
    p_limit INTEGER DEFAULT 100
) RETURNS TABLE(
    enrollment_id UUID,
    action_taken TEXT,
    success BOOLEAN,
    error_message TEXT
) AS $$
DECLARE
    v_enrollment RECORD;
    v_stage RECORD;
    v_transition RECORD;
    v_should_transition BOOLEAN;
    v_next_stage_id UUID;
    v_delay_hours INTEGER;
    v_error_msg TEXT;
    v_action_taken TEXT;
    v_success BOOLEAN;
BEGIN
    -- Get enrollments ready for processing
    FOR v_enrollment IN
        SELECT we.*, ws.stage_type, ws.configuration
        FROM workflow_enrollments we
        JOIN workflow_stages ws ON we.current_stage_id = ws.id
        WHERE we.status = 'active'
        AND (we.next_action_at IS NULL OR we.next_action_at <= NOW())
        ORDER BY we.next_action_at NULLS FIRST, we.current_stage_entered_at
        LIMIT p_limit
    LOOP
        v_success := true;
        v_error_msg := NULL;
        v_action_taken := 'processed_stage';

        BEGIN
            -- Process based on stage type
            CASE v_enrollment.stage_type
                WHEN 'campaign' THEN
                    -- Launch a campaign for this contact
                    v_action_taken := 'launched_campaign';
                    PERFORM launch_campaign_for_contact(
                        v_enrollment.contact_id,
                        v_enrollment.configuration->>'campaign_id'
                    );
                    
                WHEN 'wait' THEN
                    -- Wait stage - just mark as ready for next transition
                    v_action_taken := 'completed_wait';
                    
                WHEN 'score_check' THEN
                    -- Check score conditions and route accordingly
                    v_action_taken := 'checked_scores';
                    PERFORM check_score_conditions(v_enrollment.id);
                    
                WHEN 'crm_action' THEN
                    -- Update CRM records
                    v_action_taken := 'updated_crm';
                    PERFORM update_crm_from_workflow(v_enrollment.id);
                    
                WHEN 'meeting_action' THEN
                    -- Process meeting-related actions
                    v_action_taken := 'processed_meeting';
                    PERFORM process_meeting_action(v_enrollment.id);
                    
                ELSE
                    v_action_taken := 'unknown_stage_type';
                    v_success := false;
                    v_error_msg := 'Unknown stage type: ' || v_enrollment.stage_type;
            END CASE;

            -- Check for available transitions
            SELECT * INTO v_transition
            FROM stage_transitions st
            WHERE st.from_stage_id = v_enrollment.current_stage_id
            AND st.is_active = true
            AND check_transition_conditions(
                v_enrollment.id, 
                st.conditions,
                st.trigger_event
            )
            ORDER BY st.priority DESC, st.created_at
            LIMIT 1;

            IF FOUND THEN
                v_delay_hours := COALESCE(v_transition.delay_hours, 0);
                
                -- Update enrollment to next stage
                UPDATE workflow_enrollments
                SET
                    current_stage_id = v_transition.to_stage_id,
                    current_stage_entered_at = NOW(),
                    next_action_at = CASE 
                        WHEN v_delay_hours > 0 THEN NOW() + (v_delay_hours || ' hours')::INTERVAL
                        ELSE NOW()
                    END,
                    updated_at = NOW()
                WHERE id = v_enrollment.id;

                -- Log the transition
                INSERT INTO workflow_execution_log (
                    enrollment_id, from_stage_id, to_stage_id,
                    trigger_event, execution_data, success
                ) VALUES (
                    v_enrollment.id, v_enrollment.current_stage_id, v_transition.to_stage_id,
                    v_transition.trigger_event, jsonb_build_object(
                        'action_taken', v_action_taken,
                        'delay_hours', v_delay_hours
                    ), v_success
                );
            ELSE
                -- No transitions available, mark for later processing
                UPDATE workflow_enrollments
                SET next_action_at = NOW() + '1 hour'::INTERVAL
                WHERE id = v_enrollment.id;
            END IF;

        EXCEPTION WHEN OTHERS THEN
            v_success := false;
            v_error_msg := SQLERRM;
            
            -- Log the error
            INSERT INTO workflow_execution_log (
                enrollment_id, from_stage_id, to_stage_id,
                trigger_event, execution_data, success, error_message
            ) VALUES (
                v_enrollment.id, v_enrollment.current_stage_id, NULL,
                'error', jsonb_build_object('action_attempted', v_action_taken), 
                false, v_error_msg
            );
        END;

        RETURN QUERY SELECT 
            v_enrollment.id, 
            v_action_taken, 
            v_success, 
            v_error_msg;
    END LOOP;
END;
$$ LANGUAGE plpgsql;

-- Function to check transition conditions
CREATE OR REPLACE FUNCTION check_transition_conditions(
    p_enrollment_id UUID,
    p_conditions JSONB,
    p_trigger_event workflow_trigger_event
) RETURNS BOOLEAN AS $$
DECLARE
    v_enrollment RECORD;
    v_condition JSONB;
    v_result BOOLEAN := true;
    v_field_value TEXT;
    v_expected_value TEXT;
    v_operator TEXT;
    v_score_value INTEGER;
BEGIN
    -- Get enrollment details
    SELECT we.*, c.email, c.company_name, cl.lead_status
    INTO v_enrollment
    FROM workflow_enrollments we
    JOIN contacts c ON we.contact_id = c.id
    LEFT JOIN crm_leads cl ON cl.email = c.email AND cl.workspace_id = we.workflow_id
    WHERE we.id = p_enrollment_id;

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
            WHEN 'days_in_stage' THEN
                v_field_value := EXTRACT(EPOCH FROM (NOW() - v_enrollment.current_stage_entered_at)) / 86400;
            WHEN 'email_domain' THEN
                v_field_value := SPLIT_PART(v_enrollment.email, '@', 2);
            WHEN 'company_name' THEN
                v_field_value := v_enrollment.company_name;
            WHEN 'lead_status' THEN
                v_field_value := v_enrollment.lead_status;
            ELSE
                -- Check if it's a score field
                IF v_condition->>'field' LIKE 'score_%' THEN
                    SELECT current_score INTO v_score_value
                    FROM lead_scores
                    WHERE workspace_id = (SELECT workspace_id FROM campaign_workflows WHERE id = v_enrollment.workflow_id)
                    AND contact_id = v_enrollment.contact_id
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

-- Helper function placeholder for campaign launch
CREATE OR REPLACE FUNCTION launch_campaign_for_contact(
    p_contact_id UUID,
    p_campaign_id TEXT
) RETURNS BOOLEAN AS $$
BEGIN
    -- This would integrate with your existing campaign system
    -- For now, just return true
    -- TODO: Implement actual campaign launch logic
    RETURN true;
END;
$$ LANGUAGE plpgsql;

-- Helper function placeholders for other actions
CREATE OR REPLACE FUNCTION check_score_conditions(p_enrollment_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    -- TODO: Implement score checking logic
    RETURN true;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION update_crm_from_workflow(p_enrollment_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    -- TODO: Implement CRM update logic
    RETURN true;
END;
$$ LANGUAGE plpgsql;

CREATE OR REPLACE FUNCTION process_meeting_action(p_enrollment_id UUID) RETURNS BOOLEAN AS $$
BEGIN
    -- TODO: Implement meeting processing logic
    RETURN true;
END;
$$ LANGUAGE plpgsql; 
-- Continuous Campaigns Migration
-- This creates the infrastructure for continuous campaign workflows

-- Enums for the workflow system
CREATE TYPE workflow_stage_type AS ENUM (
    'wait', 'campaign', 'score_check', 'crm_action', 'meeting_action', 'split_test'
);

CREATE TYPE workflow_trigger_event AS ENUM (
    'campaign_completed', 'email_opened', 'email_clicked', 'email_replied', 
    'email_bounced', 'email_unsubscribed', 'meeting_booked', 'meeting_completed',
    'crm_field_changed', 'lead_score_threshold', 'time_elapsed', 'manual_trigger'
);

CREATE TYPE workflow_condition_operator AS ENUM (
    'equals', 'not_equals', 'greater_than', 'less_than', 'contains', 
    'not_contains', 'in', 'not_in', 'exists', 'not_exists'
);

CREATE TYPE lead_activity_type AS ENUM (
    'email_sent', 'email_opened', 'email_clicked', 'email_replied', 'email_bounced',
    'video_clicked', 'video_watched', 'meeting_booked', 'meeting_attended', 
    'meeting_no_show', 'form_submitted', 'page_visited', 'document_downloaded',
    'crm_status_changed', 'qualification_updated', 'demo_requested'
);

CREATE TYPE lead_score_type AS ENUM (
    'engagement', 'intent', 'fit', 'activity', 'negative'
);

-- 1. Campaign Workflows - Define the overall workflow structure
CREATE TABLE campaign_workflows (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT true,
    is_template BOOLEAN DEFAULT false,
    entry_conditions JSONB, -- Conditions for when leads enter this workflow
    exit_conditions JSONB, -- Conditions for when leads exit this workflow
    settings JSONB, -- Workflow-level settings (timezone, working hours, etc.)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Workflow Stages - Individual stages within a workflow
CREATE TABLE workflow_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES campaign_workflows(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    stage_type workflow_stage_type NOT NULL,
    position INTEGER NOT NULL, -- Order within the workflow
    configuration JSONB NOT NULL, -- Stage-specific configuration
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workflow_id, position)
);

-- 3. Stage Transitions - Rules for moving between stages
CREATE TABLE stage_transitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    from_stage_id UUID NOT NULL REFERENCES workflow_stages(id) ON DELETE CASCADE,
    to_stage_id UUID REFERENCES workflow_stages(id) ON DELETE CASCADE, -- NULL for exit
    trigger_event workflow_trigger_event NOT NULL,
    conditions JSONB, -- Conditions that must be met for transition
    delay_hours INTEGER DEFAULT 0, -- Delay before transition
    priority INTEGER DEFAULT 0, -- Priority when multiple transitions match
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Lead Scoring Rules - Define how activities contribute to scores
CREATE TABLE lead_scoring_rules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    activity_type lead_activity_type NOT NULL,
    score_type lead_score_type NOT NULL,
    points INTEGER NOT NULL, -- Can be negative for penalties
    conditions JSONB, -- Additional conditions for when rule applies
    decay_rate DECIMAL(3,2) DEFAULT 0.00, -- Daily decay rate (0.01 = 1% per day)
    max_occurrences INTEGER, -- Max times this rule can apply per lead
    time_window_hours INTEGER, -- Time window for max_occurrences
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. Lead Scores - Current scores for each lead
CREATE TABLE lead_scores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    score_type lead_score_type NOT NULL,
    current_score INTEGER NOT NULL DEFAULT 0,
    lifetime_score INTEGER NOT NULL DEFAULT 0, -- Total accumulated score
    last_activity_at TIMESTAMP WITH TIME ZONE,
    last_decay_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workspace_id, contact_id, score_type)
);

-- 6. Workflow Enrollments - Track which leads are in which workflows
CREATE TABLE workflow_enrollments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id UUID NOT NULL REFERENCES campaign_workflows(id) ON DELETE CASCADE,
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    current_stage_id UUID REFERENCES workflow_stages(id) ON DELETE SET NULL,
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    current_stage_entered_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    next_action_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'active', -- active, paused, completed, failed
    enrollment_source VARCHAR(100), -- How they entered (campaign_result, manual, crm_trigger, etc.)
    context JSONB, -- Additional context data
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    UNIQUE(workflow_id, contact_id)
);

-- 7. Lead Activities - Enhanced activity tracking for scoring
CREATE TABLE lead_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    contact_id UUID NOT NULL REFERENCES contacts(id) ON DELETE CASCADE,
    activity_type lead_activity_type NOT NULL,
    activity_data JSONB NOT NULL, -- Activity-specific data
    email_id UUID REFERENCES emails(id) ON DELETE SET NULL,
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    workflow_id UUID REFERENCES campaign_workflows(id) ON DELETE SET NULL,
    crm_lead_id UUID REFERENCES crm_leads(id) ON DELETE SET NULL,
    score_points INTEGER DEFAULT 0, -- Points awarded for this activity
    occurred_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    processed_for_scoring BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. Workflow Triggers - External triggers that can enroll/move leads
CREATE TABLE workflow_triggers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    workflow_id UUID NOT NULL REFERENCES campaign_workflows(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    trigger_event workflow_trigger_event NOT NULL,
    conditions JSONB NOT NULL, -- Conditions for when trigger fires
    target_stage_id UUID REFERENCES workflow_stages(id) ON DELETE SET NULL, -- Stage to move to
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 9. Workflow Execution Log - Track workflow executions for debugging
CREATE TABLE workflow_execution_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    enrollment_id UUID NOT NULL REFERENCES workflow_enrollments(id) ON DELETE CASCADE,
    from_stage_id UUID REFERENCES workflow_stages(id) ON DELETE SET NULL,
    to_stage_id UUID REFERENCES workflow_stages(id) ON DELETE SET NULL,
    trigger_event workflow_trigger_event NOT NULL,
    execution_data JSONB,
    success BOOLEAN NOT NULL,
    error_message TEXT,
    executed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_workflow_enrollments_workflow_contact ON workflow_enrollments(workflow_id, contact_id);
CREATE INDEX idx_workflow_enrollments_current_stage ON workflow_enrollments(current_stage_id);
CREATE INDEX idx_workflow_enrollments_next_action ON workflow_enrollments(next_action_at) WHERE status = 'active';
CREATE INDEX idx_lead_activities_contact_type ON lead_activities(contact_id, activity_type);
CREATE INDEX idx_lead_activities_occurred_at ON lead_activities(occurred_at);
CREATE INDEX idx_lead_activities_processing ON lead_activities(processed_for_scoring) WHERE processed_for_scoring = false;
CREATE INDEX idx_lead_scores_contact_workspace ON lead_scores(workspace_id, contact_id);
CREATE INDEX idx_lead_scores_type ON lead_scores(score_type, current_score);
CREATE INDEX idx_stage_transitions_from_stage ON stage_transitions(from_stage_id);

-- Triggers for updated_at
CREATE TRIGGER update_campaign_workflows_updated_at BEFORE UPDATE ON campaign_workflows FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_stages_updated_at BEFORE UPDATE ON workflow_stages FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_stage_transitions_updated_at BEFORE UPDATE ON stage_transitions FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_lead_scoring_rules_updated_at BEFORE UPDATE ON lead_scoring_rules FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_lead_scores_updated_at BEFORE UPDATE ON lead_scores FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_enrollments_updated_at BEFORE UPDATE ON workflow_enrollments FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_workflow_triggers_updated_at BEFORE UPDATE ON workflow_triggers FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Note: Sample scoring rules should be created in a seed file or via API
-- after workspaces are created, since workspace IDs are dynamic 
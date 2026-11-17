-- Custom Fields System Migration
-- This creates a flexible system for adding custom fields to any table

-- Field types enum
CREATE TYPE custom_field_type AS ENUM (
    'text',
    'textarea', 
    'number',
    'decimal',
    'date',
    'datetime',
    'boolean',
    'select',
    'multi_select',
    'email',
    'phone',
    'url',
    'formula',
    'lookup',
    'currency'
);

-- Table to store custom field definitions
CREATE TABLE custom_field_definitions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    table_name VARCHAR(100) NOT NULL, -- e.g., 'crm_accounts', 'crm_leads'
    field_name VARCHAR(100) NOT NULL, -- e.g., 'annual_contract_value'
    field_label VARCHAR(200) NOT NULL, -- e.g., 'Annual Contract Value'
    field_type custom_field_type NOT NULL,
    field_order INTEGER NOT NULL DEFAULT 0,
    is_required BOOLEAN DEFAULT FALSE,
    is_visible BOOLEAN DEFAULT TRUE,
    
    -- Field-specific configuration stored as JSONB
    field_config JSONB DEFAULT '{}', -- validation rules, options, formulas, etc.
    
    -- Examples of field_config:
    -- For 'select': {"options": ["Option 1", "Option 2", "Option 3"]}
    -- For 'number': {"min": 0, "max": 1000000, "step": 1}
    -- For 'formula': {"formula": "{{annual_revenue}} * 0.1", "dependencies": ["annual_revenue"]}
    -- For 'lookup': {"target_table": "crm_accounts", "target_field": "name", "foreign_key": "crm_account_id"}
    
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    created_by UUID REFERENCES auth.users(id),
    
    UNIQUE(workspace_id, table_name, field_name)
);

-- Table to store custom field values (alternative to JSONB approach)
CREATE TABLE custom_field_values (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    field_definition_id UUID NOT NULL REFERENCES custom_field_definitions(id) ON DELETE CASCADE,
    record_id UUID NOT NULL, -- ID of the record (account_id, lead_id, etc.)
    
    -- Store values in appropriate columns based on type
    text_value TEXT,
    number_value NUMERIC,
    boolean_value BOOLEAN,
    date_value TIMESTAMPTZ,
    json_value JSONB, -- for complex types like multi_select, arrays
    
    created_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ DEFAULT CURRENT_TIMESTAMP,
    
    UNIQUE(field_definition_id, record_id)
);

-- Indexes for performance
CREATE INDEX idx_custom_field_definitions_workspace_table ON custom_field_definitions(workspace_id, table_name);
CREATE INDEX idx_custom_field_definitions_order ON custom_field_definitions(workspace_id, table_name, field_order);
CREATE INDEX idx_custom_field_values_record ON custom_field_values(record_id);
CREATE INDEX idx_custom_field_values_field_record ON custom_field_values(field_definition_id, record_id);

-- RLS Policies
ALTER TABLE custom_field_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE custom_field_values ENABLE ROW LEVEL SECURITY;

-- Users can manage custom field definitions in their workspace
CREATE POLICY "Users can manage custom field definitions in their workspace" ON custom_field_definitions
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    );

-- Users can manage custom field values in their workspace
CREATE POLICY "Users can manage custom field values in their workspace" ON custom_field_values
    FOR ALL USING (
        field_definition_id IN (
            SELECT id FROM custom_field_definitions 
            WHERE workspace_id IN (
                SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
            )
        )
    );

-- Triggers for updated_at
CREATE TRIGGER update_custom_field_definitions_updated_at
    BEFORE UPDATE ON custom_field_definitions
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_custom_field_values_updated_at
    BEFORE UPDATE ON custom_field_values
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Example custom fields can be added later via API or admin interface:
--
-- Sample custom fields for CRM accounts:
-- INSERT INTO custom_field_definitions (workspace_id, table_name, field_name, field_label, field_type, field_order, field_config) VALUES
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'annual_contract_value', 'Annual Contract Value', 'currency', 1, '{"currency": "USD", "min": 0}'),
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'contract_end_date', 'Contract End Date', 'date', 2, '{}'),
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'account_tier', 'Account Tier', 'select', 3, '{"options": ["Bronze", "Silver", "Gold", "Platinum"]}'),
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'technologies_used', 'Technologies Used', 'multi_select', 4, '{"options": ["React", "Node.js", "Python", "Java", ".NET", "PHP"]}'),
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'is_strategic', 'Strategic Account', 'boolean', 5, '{}'),
-- ('YOUR_WORKSPACE_ID', 'crm_accounts', 'notes', 'Internal Notes', 'textarea', 6, '{"rows": 3}');
--
-- Sample custom fields for CRM leads:
-- INSERT INTO custom_field_definitions (workspace_id, table_name, field_name, field_label, field_type, field_order, field_config) VALUES
-- ('YOUR_WORKSPACE_ID', 'crm_leads', 'budget_range', 'Budget Range', 'select', 1, '{"options": ["< $10K", "$10K - $50K", "$50K - $100K", "$100K+"]}'),
-- ('YOUR_WORKSPACE_ID', 'crm_leads', 'decision_timeline', 'Decision Timeline', 'select', 2, '{"options": ["Immediate", "1-3 months", "3-6 months", "6+ months"]}'),
-- ('YOUR_WORKSPACE_ID', 'crm_leads', 'pain_points', 'Pain Points', 'multi_select', 3, '{"options": ["Cost", "Efficiency", "Security", "Scalability", "Integration"]}'),
-- ('YOUR_WORKSPACE_ID', 'crm_leads', 'last_interaction_score', 'Last Interaction Score', 'number', 4, '{"min": 1, "max": 10}'),
-- ('YOUR_WORKSPACE_ID', 'crm_leads', 'referral_source', 'Referral Source', 'text', 5, '{}'); 
-- Create CRM notes table for lead notes functionality
CREATE TABLE IF NOT EXISTS crm_notes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    lead_id UUID NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_user_id UUID NOT NULL REFERENCES crm_users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_crm_notes_lead_id ON crm_notes(lead_id);
CREATE INDEX IF NOT EXISTS idx_crm_notes_workspace_id ON crm_notes(workspace_id);
CREATE INDEX IF NOT EXISTS idx_crm_notes_crm_user_id ON crm_notes(crm_user_id);
CREATE INDEX IF NOT EXISTS idx_crm_notes_created_at ON crm_notes(created_at DESC);

-- Enable RLS (Row Level Security)
ALTER TABLE crm_notes ENABLE ROW LEVEL SECURITY;

-- Create RLS policies
CREATE POLICY "Users can view notes in their workspace" ON crm_notes
    FOR SELECT
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can create notes in their workspace" ON crm_notes
    FOR INSERT
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
        AND crm_user_id IN (
            SELECT id 
            FROM crm_users 
            WHERE user_id = auth.uid() 
            AND workspace_id = crm_notes.workspace_id
        )
    );

CREATE POLICY "Users can update their own notes" ON crm_notes
    FOR UPDATE
    USING (
        crm_user_id IN (
            SELECT id 
            FROM crm_users 
            WHERE user_id = auth.uid() 
            AND workspace_id = crm_notes.workspace_id
        )
        AND workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete their own notes" ON crm_notes
    FOR DELETE
    USING (
        crm_user_id IN (
            SELECT id 
            FROM crm_users 
            WHERE user_id = auth.uid() 
            AND workspace_id = crm_notes.workspace_id
        )
        AND workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_crm_notes_updated_at 
    BEFORE UPDATE ON crm_notes 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column(); 
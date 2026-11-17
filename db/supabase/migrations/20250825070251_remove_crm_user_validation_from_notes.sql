-- Drop ALL existing policies for crm_notes (including the one that already exists)
DROP POLICY IF EXISTS "Users can create notes in their workspace" ON crm_notes;
DROP POLICY IF EXISTS "Users can update their own notes" ON crm_notes;
DROP POLICY IF EXISTS "Users can delete their own notes" ON crm_notes;
DROP POLICY IF EXISTS "Users can view notes in their workspace" ON crm_notes;

-- Create new policies WITHOUT CRM user validation
CREATE POLICY "Users can create notes in their workspace" ON crm_notes
    FOR INSERT
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can update notes in their workspace" ON crm_notes
    FOR UPDATE
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can delete notes in their workspace" ON crm_notes
    FOR DELETE
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Users can view notes in their workspace" ON crm_notes
    FOR SELECT
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );
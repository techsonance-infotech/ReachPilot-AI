-- Add RLS policies for lists table
-- These policies were removed in 20240827142601_remove_policies_from_lists.sql but are needed for proper access control

-- Policy for SELECT operations
CREATE POLICY "Users can view lists in their workspace" ON "public"."lists"
    FOR SELECT
    USING (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    );

-- Policy for INSERT operations
CREATE POLICY "Users can create lists in their workspace" ON "public"."lists"
    FOR INSERT
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    );

-- Policy for UPDATE operations
CREATE POLICY "Users can update lists in their workspace" ON "public"."lists"
    FOR UPDATE
    USING (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    )
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    );

-- Policy for DELETE operations
CREATE POLICY "Users can delete lists in their workspace" ON "public"."lists"
    FOR DELETE
    USING (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users WHERE user_id = auth.uid()
        )
    );

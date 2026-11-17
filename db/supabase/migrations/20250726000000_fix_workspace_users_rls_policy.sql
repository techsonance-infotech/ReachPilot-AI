-- Fix workspace_users RLS policy to allow users to see all members of workspaces they belong to
-- Current policy only allows users to see their own record: "(( SELECT auth.uid() AS uid) = user_id)"
-- New policy allows users to see all members of workspaces they are part of

-- Drop the existing restrictive policy
DROP POLICY IF EXISTS "Enable select for users based on workspace_id" ON workspace_users;

-- Create a new policy that allows users to see all members of workspaces they belong to
CREATE POLICY "Users can view all members of their workspaces" ON workspace_users
    FOR ALL USING (
        workspace_id IN (
            SELECT wu.workspace_id 
            FROM workspace_users wu 
            WHERE wu.user_id = auth.uid()
        )
    ); 
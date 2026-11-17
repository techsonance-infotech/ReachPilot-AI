-- Fix infinite recursion in workspace_users RLS policy
-- The previous policy tried to query workspace_users within the policy itself, causing infinite recursion
-- This migration replaces it with a simpler policy that allows users to see their own records only

-- Drop the problematic policy that causes infinite recursion
DROP POLICY IF EXISTS "Users can view all members of their workspaces" ON workspace_users;

-- Create a simple policy that allows users to see only their own records
-- Application code will handle workspace membership checks using service role when needed
CREATE POLICY "Users can view their own workspace memberships" ON workspace_users
    FOR ALL USING (user_id = auth.uid()); 
-- Drop existing policies
DROP POLICY IF EXISTS "Users can view their workspace's custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Users can insert custom domains for their workspace" ON public.custom_domains;
DROP POLICY IF EXISTS "Users can update their workspace's custom domains" ON public.custom_domains;
DROP POLICY IF EXISTS "Users can delete their workspace's custom domains" ON public.custom_domains;

-- Create new policies with simplified conditions
CREATE POLICY "Enable read access for workspace members"
    ON public.custom_domains
    FOR SELECT
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM public.workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Enable insert access for workspace members"
    ON public.custom_domains
    FOR INSERT
    WITH CHECK (
        workspace_id IN (
            SELECT workspace_id 
            FROM public.workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Enable update access for workspace members"
    ON public.custom_domains
    FOR UPDATE
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM public.workspace_users 
            WHERE user_id = auth.uid()
        )
    );

CREATE POLICY "Enable delete access for workspace members"
    ON public.custom_domains
    FOR DELETE
    USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM public.workspace_users 
            WHERE user_id = auth.uid()
        )
    ); 
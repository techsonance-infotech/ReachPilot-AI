-- Create custom_domains table
CREATE TABLE IF NOT EXISTS public.custom_domains (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    domain VARCHAR(255) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'active', 'failed')),
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, domain)
);

-- Add RLS policies
ALTER TABLE public.custom_domains ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view their workspace's custom domains"
    ON public.custom_domains
    FOR SELECT
    USING (
        workspace_id IN (
            SELECT id FROM public.workspaces
            WHERE id IN (
                SELECT workspace_id FROM public.workspace_users
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can insert custom domains for their workspace"
    ON public.custom_domains
    FOR INSERT
    WITH CHECK (
        workspace_id IN (
            SELECT id FROM public.workspaces
            WHERE id IN (
                SELECT workspace_id FROM public.workspace_users
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can update their workspace's custom domains"
    ON public.custom_domains
    FOR UPDATE
    USING (
        workspace_id IN (
            SELECT id FROM public.workspaces
            WHERE id IN (
                SELECT workspace_id FROM public.workspace_users
                WHERE user_id = auth.uid()
            )
        )
    );

CREATE POLICY "Users can delete their workspace's custom domains"
    ON public.custom_domains
    FOR DELETE
    USING (
        workspace_id IN (
            SELECT id FROM public.workspaces
            WHERE id IN (
                SELECT workspace_id FROM public.workspace_users
                WHERE user_id = auth.uid()
            )
        )
    );

-- Create function to check for duplicate domains
CREATE OR REPLACE FUNCTION check_duplicate_domain()
RETURNS TRIGGER AS $$
BEGIN
    IF EXISTS (
        SELECT 1 FROM public.custom_domains
        WHERE domain = NEW.domain
        AND workspace_id != NEW.workspace_id
    ) THEN
        RAISE EXCEPTION 'Domain already exists in another workspace';
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for duplicate domain check
CREATE TRIGGER check_duplicate_domain_trigger
    BEFORE INSERT OR UPDATE ON public.custom_domains
    FOR EACH ROW
    EXECUTE FUNCTION check_duplicate_domain(); 
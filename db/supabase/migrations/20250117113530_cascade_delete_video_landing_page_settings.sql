ALTER TABLE public.video_landing_page_settings 
DROP CONSTRAINT fk_workspace,
ADD CONSTRAINT fk_workspace 
    FOREIGN KEY (workspace_id) 
    REFERENCES public.workspaces(id) 
    ON DELETE CASCADE;
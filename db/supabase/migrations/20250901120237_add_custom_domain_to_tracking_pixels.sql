-- Add custom_domain_id to tracking_pixels table
ALTER TABLE public.tracking_pixels 
ADD COLUMN custom_domain_id UUID REFERENCES public.custom_domains(id) ON DELETE SET NULL;

-- Add index for better performance
CREATE INDEX idx_tracking_pixels_custom_domain_id ON public.tracking_pixels(custom_domain_id);

-- Note: Workspace validation is handled in the trigger function since CHECK constraints don't support subqueries

-- Add function to validate custom domain (optional)
CREATE OR REPLACE FUNCTION validate_tracking_pixel_custom_domain()
RETURNS TRIGGER AS $$
BEGIN
    -- If custom_domain_id is provided, ensure it's active and belongs to the workspace
    IF NEW.custom_domain_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT 1 FROM public.custom_domains 
            WHERE id = NEW.custom_domain_id 
            AND workspace_id = NEW.workspace_id 
            AND status = 'active'
        ) THEN
            RAISE EXCEPTION 'Selected custom domain must be active and belong to this workspace.';
        END IF;
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for custom domain validation
CREATE TRIGGER validate_tracking_pixel_custom_domain_trigger
    BEFORE INSERT OR UPDATE ON public.tracking_pixels
    FOR EACH ROW
    EXECUTE FUNCTION validate_tracking_pixel_custom_domain();

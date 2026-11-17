-- Create function to clear pause_reason when campaign status is set to Running
CREATE OR REPLACE FUNCTION public.clear_pause_reason_on_running_status()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  -- Only proceed if this is an UPDATE operation and status is being changed to 'Running'
  IF TG_OP = 'UPDATE' AND NEW.status = 'Running' AND OLD.status != 'Running' THEN
    -- Clear the pause_reason when status changes to Running
    NEW.pause_reason = NULL;
  END IF;

  RETURN NEW;
END;
$$;

-- Create trigger to execute the function on campaigns table updates
CREATE TRIGGER trigger_clear_pause_reason_on_running_status
  BEFORE UPDATE ON public.campaigns
  FOR EACH ROW
  EXECUTE FUNCTION public.clear_pause_reason_on_running_status();

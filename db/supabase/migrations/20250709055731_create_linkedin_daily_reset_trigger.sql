-- Create function to reset LinkedIn daily usage
CREATE OR REPLACE FUNCTION reset_linkedin_daily_usage()
RETURNS TRIGGER AS $$
BEGIN
    -- Check if the current time is past the reset date
    IF NOW() > NEW.usage_reset_date THEN
        -- Reset all usage fields to 0
        NEW.linkedin_connect_used := 0;
        NEW.linkedin_message_used := 0;
        NEW.linkedin_interact_used := 0;
        NEW.linkedin_follow_used := 0;
        NEW.linkedin_leadsearch_used := 0;
        
        -- Set new reset date to end of current day
        NEW.usage_reset_date := date_trunc('day', NOW()) + interval '1 day - 1 second';
    END IF;
    
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger that fires before insert or update
CREATE TRIGGER trigger_reset_linkedin_daily_usage
    BEFORE INSERT OR UPDATE ON linkedin_accounts
    FOR EACH ROW
    EXECUTE FUNCTION reset_linkedin_daily_usage();

-- Create a function to check and reset usage for a specific account
CREATE OR REPLACE FUNCTION check_and_reset_linkedin_usage(account_id UUID)
RETURNS void AS $$
BEGIN
    UPDATE linkedin_accounts 
    SET 
        linkedin_connect_used = 0,
        linkedin_message_used = 0,
        linkedin_interact_used = 0,
        linkedin_follow_used = 0,
        linkedin_leadsearch_used = 0,
        usage_reset_date = date_trunc('day', NOW()) + interval '1 day - 1 second'
    WHERE id = account_id AND usage_reset_date < NOW();
END;
$$ LANGUAGE plpgsql;

-- Create a function to manually reset all LinkedIn accounts
CREATE OR REPLACE FUNCTION reset_all_linkedin_daily_usage()
RETURNS void AS $$
BEGIN
    UPDATE linkedin_accounts 
    SET 
        linkedin_connect_used = 0,
        linkedin_message_used = 0,
        linkedin_interact_used = 0,
        linkedin_follow_used = 0,
        linkedin_leadsearch_used = 0,
        usage_reset_date = date_trunc('day', NOW()) + interval '1 day - 1 second'
    WHERE usage_reset_date < NOW();
END;
$$ LANGUAGE plpgsql; 
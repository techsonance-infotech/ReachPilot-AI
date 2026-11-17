-- Add enable_email_ramp_up field to campaigns table
ALTER TABLE campaigns 
ADD COLUMN enable_email_ramp_up BOOLEAN NOT NULL DEFAULT true;

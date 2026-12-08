-- Optimize get_enhanced_campaign_stats function performance
-- This migration adds composite indexes to improve query performance and prevent timeouts

-- Index for emails table - most critical for performance
CREATE INDEX IF NOT EXISTS idx_emails_workspace_campaign_status 
ON emails (workspace_id, campaign_id, status) 
WHERE status NOT IN ('Cancelled', 'Preview') AND from_email != 'hello@reachpilot.ai';

-- Index for emails table with sentiments filtering
CREATE INDEX IF NOT EXISTS idx_emails_workspace_campaign_sentiments 
ON emails (workspace_id, campaign_id, sentiments) 
WHERE status NOT IN ('Cancelled', 'Preview') AND from_email != 'hello@reachpilot.ai';

-- Index for email activity events with type filtering
CREATE INDEX IF NOT EXISTS idx_email_activity_events_email_type 
ON email_activity_events (email_id, type) 
WHERE type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch');

-- Index for campaign_contacts with next_action_status filtering
CREATE INDEX IF NOT EXISTS idx_campaign_contacts_campaign_status 
ON campaign_contacts (campaign_id, next_action_status) 
WHERE next_action_status IS NOT NULL;

-- Index for contacts with email domain extraction
CREATE INDEX IF NOT EXISTS idx_contacts_email_domain 
ON contacts (id, email) 
WHERE email IS NOT NULL;

-- Index for campaign_videos
CREATE INDEX IF NOT EXISTS idx_campaign_videos_campaign_contact 
ON campaign_videos (campaign_id, contact_id, video_status);

-- Index for campaigns workspace filtering
CREATE INDEX IF NOT EXISTS idx_campaigns_workspace_id 
ON campaigns (workspace_id, id, lead_count, account_quantity, email_count_per_lead);

-- Composite index for emails with contact_id for activity metrics
CREATE INDEX IF NOT EXISTS idx_emails_campaign_contact_status 
ON emails (campaign_id, contact_id, status) 
WHERE status NOT IN ('Cancelled', 'Preview') AND from_email != 'hello@reachpilot.ai';

-- Index for email activity events with email_id and type for faster lookups
CREATE INDEX IF NOT EXISTS idx_email_activity_events_type_email 
ON email_activity_events (type, email_id) 
WHERE type IN ('Open', 'LinkClick', 'Unsubscribe', 'VideoClick', 'VideoWatch');

-- Index for campaign_contacts with error filtering
CREATE INDEX IF NOT EXISTS idx_campaign_contacts_campaign_error 
ON campaign_contacts (campaign_id, next_action_status, error) 
WHERE next_action_status = 'error';

-- Add partial index for bounced emails
CREATE INDEX IF NOT EXISTS idx_emails_bounced 
ON emails (campaign_id, contact_id) 
WHERE status = 'Bounced' AND from_email != 'hello@reachpilot.ai';

-- Add partial index for sent emails
CREATE INDEX IF NOT EXISTS idx_emails_sent 
ON emails (campaign_id, contact_id) 
WHERE status = 'Sent' AND from_email != 'hello@reachpilot.ai';

-- Add partial index for scheduled emails
CREATE INDEX IF NOT EXISTS idx_emails_scheduled 
ON emails (campaign_id, contact_id) 
WHERE status = 'Scheduled' AND from_email != 'hello@reachpilot.ai';

-- Index for email sequence number queries
CREATE INDEX IF NOT EXISTS idx_emails_sequence_status 
ON emails (campaign_id, contact_id, sequence_number, status) 
WHERE status IN ('Sent', 'Bounced') AND from_email != 'hello@reachpilot.ai';

-- Additional strategic indexes for the optimized function
-- These indexes target the most common query patterns in the optimized function

-- Index for the main emails query pattern: workspace_id + from_email + status + campaign_id
CREATE INDEX IF NOT EXISTS idx_emails_workspace_from_status_campaign 
ON emails (workspace_id, from_email, status, campaign_id) 
WHERE status NOT IN ('Cancelled', 'Preview');

-- Index for contact_id lookups in activity events (most common JOIN pattern)
CREATE INDEX IF NOT EXISTS idx_emails_contact_campaign_workspace 
ON emails (contact_id, campaign_id, workspace_id) 
WHERE status NOT IN ('Cancelled', 'Preview') AND from_email != 'hello@reachpilot.ai';

-- Index for the domain extraction query pattern in account stats
CREATE INDEX IF NOT EXISTS idx_emails_workspace_sent_contact 
ON emails (workspace_id, status, contact_id, campaign_id) 
WHERE status = 'Sent' AND from_email != 'hello@reachpilot.ai';

-- Analyze tables to update statistics
ANALYZE emails;
ANALYZE email_activity_events;
ANALYZE campaign_contacts;
ANALYZE contacts;
ANALYZE campaign_videos;
ANALYZE campaigns;

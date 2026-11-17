CREATE TABLE IF NOT EXISTS workspace_settings (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
  max_emails_per_mailbox_per_day INT4 NOT NULL DEFAULT 30,
  max_emails_per_domain_per_day INT4 NOT NULL DEFAULT 150,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE(workspace_id)
);

CREATE INDEX IF NOT EXISTS workspace_settings_workspace_id_idx ON workspace_settings(workspace_id);

-- Insert default settings for all existing workspaces
INSERT INTO workspace_settings (workspace_id, max_emails_per_mailbox_per_day, max_emails_per_domain_per_day)
SELECT 
    id as workspace_id,
    30 as max_emails_per_mailbox_per_day,
    150 as max_emails_per_domain_per_day
FROM workspaces
WHERE id NOT IN (SELECT workspace_id FROM workspace_settings);

-- Create bulk_mailbox_jobs table for tracking bulk mailbox uploads
CREATE TABLE bulk_mailbox_jobs (
    id TEXT PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    total_mailboxes INTEGER NOT NULL,
    processed_mailboxes INTEGER NOT NULL DEFAULT 0,
    successful_mailboxes INTEGER NOT NULL DEFAULT 0,
    failed_mailboxes INTEGER NOT NULL DEFAULT 0,
    status TEXT NOT NULL DEFAULT 'processing' CHECK (status IN ('processing', 'completed', 'failed')),
    current_mailbox TEXT,
    error_csv_url TEXT,
    failed_mailboxes_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add RLS policies
ALTER TABLE bulk_mailbox_jobs ENABLE ROW LEVEL SECURITY;

-- Policy for workspace access
CREATE POLICY "Users can access bulk mailbox jobs for their workspace" ON bulk_mailbox_jobs
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id FROM workspace_users
            WHERE user_id = auth.uid()
        )
    );

-- Index for performance
CREATE INDEX idx_bulk_mailbox_jobs_workspace_id ON bulk_mailbox_jobs(workspace_id);
CREATE INDEX idx_bulk_mailbox_jobs_status ON bulk_mailbox_jobs(status);
CREATE INDEX idx_bulk_mailbox_jobs_created_at ON bulk_mailbox_jobs(created_at);

-- Migration: Fix mailbox email unique constraint to allow soft-deleted mailboxes to be reused
-- This fixes the issue where soft-deleted mailboxes prevent adding the same email to a different workspace

-- Drop the existing unique constraint that doesn't account for soft deletes
ALTER TABLE mailboxes DROP CONSTRAINT mailboxes_email_key;

-- Add a partial unique constraint that only applies to non-deleted records
-- This allows the same email to exist multiple times if the previous ones are soft-deleted
CREATE UNIQUE INDEX mailboxes_email_unique_not_deleted 
ON mailboxes (email) 
WHERE deleted_at IS NULL;

-- Add a comment to explain the constraint
COMMENT ON INDEX mailboxes_email_unique_not_deleted IS 'Ensures email uniqueness only among active (non-deleted) mailboxes, allowing soft-deleted mailboxes to be reused';

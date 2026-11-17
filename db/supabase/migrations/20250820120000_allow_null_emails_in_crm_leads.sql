-- Step 1: Drop the existing unique constraint
ALTER TABLE crm_leads DROP CONSTRAINT IF EXISTS crm_leads_workspace_id_email_key;

-- Step 2: Make email column nullable
ALTER TABLE crm_leads ALTER COLUMN email DROP NOT NULL;

-- Step 3: Create a new unique constraint that allows NULL emails
-- This ensures workspace_id + email combination is unique, but allows multiple NULL emails
CREATE UNIQUE INDEX crm_leads_workspace_id_email_unique 
ON crm_leads (workspace_id, email) 
WHERE email IS NOT NULL;

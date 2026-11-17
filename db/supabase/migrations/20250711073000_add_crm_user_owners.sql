-- Add owner columns to CRM tables that reference crm_users

-- Add owner column to crm_accounts
ALTER TABLE crm_accounts ADD COLUMN owner UUID REFERENCES crm_users(id);

-- Add owner column to crm_leads  
ALTER TABLE crm_leads ADD COLUMN owner UUID REFERENCES crm_users(id);

-- Add owner column to crm_opportunities
ALTER TABLE crm_opportunities ADD COLUMN owner UUID REFERENCES crm_users(id);

-- Add owner column to crm_activities
ALTER TABLE crm_activities ADD COLUMN owner UUID REFERENCES crm_users(id);

-- Create indexes for performance
CREATE INDEX idx_crm_accounts_owner ON crm_accounts(owner);
CREATE INDEX idx_crm_leads_owner ON crm_leads(owner);
CREATE INDEX idx_crm_opportunities_owner ON crm_opportunities(owner);
CREATE INDEX idx_crm_activities_owner ON crm_activities(owner);

-- Migrate existing owner_id data to the new owner columns
-- First ensure CRM users exist for all current owners
INSERT INTO crm_users (workspace_id, user_id, display_name, is_active)
SELECT DISTINCT 
    ca.workspace_id,
    ca.owner_id,
    COALESCE(p.first_name || ' ' || p.last_name, u.email) as display_name,
    TRUE
FROM crm_accounts ca
LEFT JOIN profiles p ON p.id = ca.owner_id
LEFT JOIN auth.users u ON u.id = ca.owner_id
WHERE ca.owner_id IS NOT NULL
ON CONFLICT (workspace_id, user_id) DO NOTHING;

INSERT INTO crm_users (workspace_id, user_id, display_name, is_active)
SELECT DISTINCT 
    cl.workspace_id,
    cl.owner_id,
    COALESCE(p.first_name || ' ' || p.last_name, u.email) as display_name,
    TRUE
FROM crm_leads cl
LEFT JOIN profiles p ON p.id = cl.owner_id
LEFT JOIN auth.users u ON u.id = cl.owner_id
WHERE cl.owner_id IS NOT NULL
ON CONFLICT (workspace_id, user_id) DO NOTHING;

INSERT INTO crm_users (workspace_id, user_id, display_name, is_active)
SELECT DISTINCT 
    co.workspace_id,
    co.owner_id,
    COALESCE(p.first_name || ' ' || p.last_name, u.email) as display_name,
    TRUE
FROM crm_opportunities co
LEFT JOIN profiles p ON p.id = co.owner_id
LEFT JOIN auth.users u ON u.id = co.owner_id
WHERE co.owner_id IS NOT NULL
ON CONFLICT (workspace_id, user_id) DO NOTHING;

INSERT INTO crm_users (workspace_id, user_id, display_name, is_active)
SELECT DISTINCT 
    ca.workspace_id,
    ca.owner_id,
    COALESCE(p.first_name || ' ' || p.last_name, u.email) as display_name,
    TRUE
FROM crm_activities ca
LEFT JOIN profiles p ON p.id = ca.owner_id
LEFT JOIN auth.users u ON u.id = ca.owner_id
WHERE ca.owner_id IS NOT NULL
ON CONFLICT (workspace_id, user_id) DO NOTHING;

-- Populate the new owner columns
UPDATE crm_accounts ca
SET owner = cu.id
FROM crm_users cu
WHERE ca.owner_id IS NOT NULL 
AND cu.workspace_id = ca.workspace_id 
AND cu.user_id = ca.owner_id;

UPDATE crm_leads cl
SET owner = cu.id
FROM crm_users cu
WHERE cl.owner_id IS NOT NULL 
AND cu.workspace_id = cl.workspace_id 
AND cu.user_id = cl.owner_id;

UPDATE crm_opportunities co
SET owner = cu.id
FROM crm_users cu
WHERE co.owner_id IS NOT NULL 
AND cu.workspace_id = co.workspace_id 
AND cu.user_id = co.owner_id;

UPDATE crm_activities ca
SET owner = cu.id
FROM crm_users cu
WHERE ca.owner_id IS NOT NULL 
AND cu.workspace_id = ca.workspace_id 
AND cu.user_id = ca.owner_id;

-- Remove the old owner_id columns
ALTER TABLE crm_accounts DROP COLUMN IF EXISTS owner_id;
ALTER TABLE crm_leads DROP COLUMN IF EXISTS owner_id;
ALTER TABLE crm_opportunities DROP COLUMN IF EXISTS owner_id;
ALTER TABLE crm_activities DROP COLUMN IF EXISTS owner_id; 
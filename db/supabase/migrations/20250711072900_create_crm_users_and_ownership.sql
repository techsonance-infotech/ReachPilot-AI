-- Create CRM users table for workspace users with CRM profile information
CREATE TABLE crm_users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name VARCHAR(255),
    job_title VARCHAR(100),
    phone_number VARCHAR(50),
    mobile_number VARCHAR(50),
    department VARCHAR(100),
    bio TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, user_id)
);

-- Create ownership tables for accounts and leads to support multiple owners
CREATE TABLE crm_account_owners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_account_id UUID NOT NULL REFERENCES crm_accounts(id) ON DELETE CASCADE,
    crm_user_id UUID NOT NULL REFERENCES crm_users(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(crm_account_id, crm_user_id)
);

CREATE TABLE crm_lead_owners (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_lead_id UUID NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
    crm_user_id UUID NOT NULL REFERENCES crm_users(id) ON DELETE CASCADE,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(crm_lead_id, crm_user_id)
);

-- Add indexes for performance
CREATE INDEX idx_crm_users_workspace_id ON crm_users(workspace_id);
CREATE INDEX idx_crm_users_user_id ON crm_users(user_id);
CREATE INDEX idx_crm_account_owners_account_id ON crm_account_owners(crm_account_id);
CREATE INDEX idx_crm_account_owners_user_id ON crm_account_owners(crm_user_id);
CREATE INDEX idx_crm_lead_owners_lead_id ON crm_lead_owners(crm_lead_id);
CREATE INDEX idx_crm_lead_owners_user_id ON crm_lead_owners(crm_user_id);

-- Enable RLS
ALTER TABLE crm_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_account_owners ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_lead_owners ENABLE ROW LEVEL SECURITY;

-- RLS policies for crm_users
CREATE POLICY "Users can manage CRM users in their workspace" ON crm_users
    FOR ALL USING (
        workspace_id IN (
            SELECT wu.workspace_id 
            FROM workspace_users wu 
            WHERE wu.user_id = auth.uid()
        )
    );

-- RLS policies for crm_account_owners
CREATE POLICY "Users can manage account owners in their workspace" ON crm_account_owners
    FOR ALL USING (
        workspace_id IN (
            SELECT wu.workspace_id 
            FROM workspace_users wu 
            WHERE wu.user_id = auth.uid()
        )
    );

-- RLS policies for crm_lead_owners
CREATE POLICY "Users can manage lead owners in their workspace" ON crm_lead_owners
    FOR ALL USING (
        workspace_id IN (
            SELECT wu.workspace_id 
            FROM workspace_users wu 
            WHERE wu.user_id = auth.uid()
        )
    );

-- Add triggers for updated_at
CREATE TRIGGER update_crm_users_updated_at
    BEFORE UPDATE ON crm_users
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();

-- Migrate existing owner_id data to the new ownership tables
-- First, create CRM users for existing owners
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

-- Migrate account ownership
INSERT INTO crm_account_owners (workspace_id, crm_account_id, crm_user_id, is_primary)
SELECT 
    ca.workspace_id,
    ca.id,
    cu.id,
    TRUE
FROM crm_accounts ca
JOIN crm_users cu ON cu.workspace_id = ca.workspace_id AND cu.user_id = ca.owner_id
WHERE ca.owner_id IS NOT NULL;

-- Migrate lead ownership
INSERT INTO crm_lead_owners (workspace_id, crm_lead_id, crm_user_id, is_primary)
SELECT 
    cl.workspace_id,
    cl.id,
    cu.id,
    TRUE
FROM crm_leads cl
JOIN crm_users cu ON cu.workspace_id = cl.workspace_id AND cu.user_id = cl.owner_id
WHERE cl.owner_id IS NOT NULL; 
-- Create CRM accounts table for companies/organizations
CREATE TABLE crm_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    domain VARCHAR(255) NOT NULL,
    name TEXT NOT NULL,
    industry VARCHAR(100),
    company_size VARCHAR(50),
    annual_revenue DECIMAL(15,2),
    website_url TEXT,
    description TEXT,
    account_status VARCHAR(50) DEFAULT 'active', -- active, inactive, prospect, customer
    account_type VARCHAR(50), -- prospect, customer, partner, competitor
    lead_source VARCHAR(100),
    address_line1 TEXT,
    address_line2 TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    phone_number VARCHAR(50),
    owner_id UUID REFERENCES auth.users(id),
    last_contact_date TIMESTAMP WITH TIME ZONE,
    next_followup_date TIMESTAMP WITH TIME ZONE,
    tags TEXT[], -- array of tags
    custom_fields JSONB, -- flexible custom fields
    source_tables TEXT[] DEFAULT '{}', -- track which source tables this came from
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, domain)
);

-- Create CRM leads table for individual contacts
CREATE TABLE crm_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_account_id UUID REFERENCES crm_accounts(id) ON DELETE SET NULL,
    email VARCHAR(255) NOT NULL,
    first_name VARCHAR(100),
    last_name VARCHAR(100),
    full_name TEXT GENERATED ALWAYS AS (
        CASE 
            WHEN first_name IS NOT NULL AND last_name IS NOT NULL THEN first_name || ' ' || last_name
            WHEN first_name IS NOT NULL THEN first_name
            WHEN last_name IS NOT NULL THEN last_name
            ELSE NULL
        END
    ) STORED,
    job_title VARCHAR(200),
    department VARCHAR(100),
    phone_number VARCHAR(50),
    mobile_number VARCHAR(50),
    linkedin_url TEXT,
    twitter_handle VARCHAR(100),
    lead_status VARCHAR(50) DEFAULT 'new', -- new, contacted, qualified, unqualified, converted
    lead_score INTEGER DEFAULT 0 CHECK (lead_score >= 0 AND lead_score <= 100),
    lead_source VARCHAR(100),
    qualification_notes TEXT,
    address_line1 TEXT,
    address_line2 TEXT,
    city VARCHAR(100),
    state VARCHAR(100),
    country VARCHAR(100),
    postal_code VARCHAR(20),
    timezone VARCHAR(50),
    owner_id UUID REFERENCES auth.users(id),
    last_contact_date TIMESTAMP WITH TIME ZONE,
    next_followup_date TIMESTAMP WITH TIME ZONE,
    email_bounced BOOLEAN DEFAULT FALSE,
    email_unsubscribed BOOLEAN DEFAULT FALSE,
    do_not_contact BOOLEAN DEFAULT FALSE,
    tags TEXT[], -- array of tags
    custom_fields JSONB, -- flexible custom fields
    source_tables TEXT[] DEFAULT '{}', -- track which source tables this came from
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, email)
);

-- Create opportunities table for CRM functionality
CREATE TABLE crm_opportunities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_account_id UUID REFERENCES crm_accounts(id) ON DELETE SET NULL,
    name TEXT NOT NULL,
    amount DECIMAL(15,2),
    currency VARCHAR(3) DEFAULT 'USD',
    stage VARCHAR(50) NOT NULL DEFAULT 'prospecting',
    probability INTEGER DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
    expected_close_date DATE,
    actual_close_date DATE,
    lead_source VARCHAR(100),
    opportunity_type VARCHAR(50), -- new_business, existing_business, renewal
    description TEXT,
    next_step TEXT,
    owner_id UUID REFERENCES auth.users(id),
    competitor_info TEXT,
    loss_reason VARCHAR(200),
    tags TEXT[],
    custom_fields JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create opportunity stages table for customizable pipeline stages
CREATE TABLE crm_opportunity_stages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    probability INTEGER DEFAULT 0 CHECK (probability >= 0 AND probability <= 100),
    position INTEGER NOT NULL,
    is_closed_won BOOLEAN DEFAULT FALSE,
    is_closed_lost BOOLEAN DEFAULT FALSE,
    stage_color VARCHAR(7) DEFAULT '#6b7280', -- hex color code
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(workspace_id, name),
    UNIQUE(workspace_id, position)
);

-- Create opportunity leads junction table to link opportunities with leads
CREATE TABLE crm_opportunity_leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    opportunity_id UUID NOT NULL REFERENCES crm_opportunities(id) ON DELETE CASCADE,
    lead_id UUID NOT NULL REFERENCES crm_leads(id) ON DELETE CASCADE,
    role VARCHAR(100), -- decision_maker, influencer, champion, gatekeeper
    is_primary_contact BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(opportunity_id, lead_id)
);

-- Create CRM activities table for tracking interactions
CREATE TABLE crm_activities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    crm_account_id UUID REFERENCES crm_accounts(id) ON DELETE CASCADE,
    crm_lead_id UUID REFERENCES crm_leads(id) ON DELETE CASCADE,
    crm_opportunity_id UUID REFERENCES crm_opportunities(id) ON DELETE CASCADE,
    activity_type VARCHAR(50) NOT NULL, -- email, call, meeting, task, note
    subject TEXT NOT NULL,
    description TEXT,
    activity_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    due_date TIMESTAMP WITH TIME ZONE,
    completed BOOLEAN DEFAULT FALSE,
    owner_id UUID REFERENCES auth.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for optimal performance
CREATE INDEX idx_crm_accounts_workspace_id ON crm_accounts(workspace_id);
CREATE INDEX idx_crm_accounts_domain ON crm_accounts(domain);
CREATE INDEX idx_crm_accounts_owner_id ON crm_accounts(owner_id);
CREATE INDEX idx_crm_accounts_status ON crm_accounts(account_status);
CREATE INDEX idx_crm_accounts_created_at ON crm_accounts(created_at);

CREATE INDEX idx_crm_leads_workspace_id ON crm_leads(workspace_id);
CREATE INDEX idx_crm_leads_email ON crm_leads(email);
CREATE INDEX idx_crm_leads_account_id ON crm_leads(crm_account_id);
CREATE INDEX idx_crm_leads_owner_id ON crm_leads(owner_id);
CREATE INDEX idx_crm_leads_status ON crm_leads(lead_status);
CREATE INDEX idx_crm_leads_full_name ON crm_leads(full_name);
CREATE INDEX idx_crm_leads_created_at ON crm_leads(created_at);

CREATE INDEX idx_crm_opportunities_workspace_id ON crm_opportunities(workspace_id);
CREATE INDEX idx_crm_opportunities_account_id ON crm_opportunities(crm_account_id);
CREATE INDEX idx_crm_opportunities_stage ON crm_opportunities(stage);
CREATE INDEX idx_crm_opportunities_owner_id ON crm_opportunities(owner_id);
CREATE INDEX idx_crm_opportunities_close_date ON crm_opportunities(expected_close_date);
CREATE INDEX idx_crm_opportunities_created_at ON crm_opportunities(created_at);

CREATE INDEX idx_crm_opportunity_stages_workspace_id ON crm_opportunity_stages(workspace_id);
CREATE INDEX idx_crm_opportunity_stages_position ON crm_opportunity_stages(workspace_id, position);

CREATE INDEX idx_crm_opportunity_leads_opportunity_id ON crm_opportunity_leads(opportunity_id);
CREATE INDEX idx_crm_opportunity_leads_lead_id ON crm_opportunity_leads(lead_id);

CREATE INDEX idx_crm_activities_workspace_id ON crm_activities(workspace_id);
CREATE INDEX idx_crm_activities_account_id ON crm_activities(crm_account_id);
CREATE INDEX idx_crm_activities_lead_id ON crm_activities(crm_lead_id);
CREATE INDEX idx_crm_activities_opportunity_id ON crm_activities(crm_opportunity_id);
CREATE INDEX idx_crm_activities_type ON crm_activities(activity_type);
CREATE INDEX idx_crm_activities_date ON crm_activities(activity_date);
CREATE INDEX idx_crm_activities_owner_id ON crm_activities(owner_id);

-- Full-text search indexes
CREATE INDEX idx_crm_accounts_name_search ON crm_accounts USING gin(to_tsvector('english', name));
CREATE INDEX idx_crm_leads_name_search ON crm_leads USING gin(to_tsvector('english', coalesce(full_name, '')));
CREATE INDEX idx_crm_opportunities_name_search ON crm_opportunities USING gin(to_tsvector('english', name));

-- Insert default opportunity stages for all existing workspaces (if workspaces table exists)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'workspaces') THEN
        INSERT INTO crm_opportunity_stages (workspace_id, name, probability, position, is_closed_won, is_closed_lost, stage_color)
        SELECT 
            w.id as workspace_id,
            stage_data.name,
            stage_data.probability,
            stage_data.position,
            stage_data.is_closed_won,
            stage_data.is_closed_lost,
            stage_data.stage_color
        FROM workspaces w
        CROSS JOIN (
            VALUES 
                ('Prospecting', 10, 1, FALSE, FALSE, '#ef4444'),
                ('Qualification', 25, 2, FALSE, FALSE, '#f97316'),
                ('Proposal', 50, 3, FALSE, FALSE, '#eab308'),
                ('Negotiation', 75, 4, FALSE, FALSE, '#3b82f6'),
                ('Closed Won', 100, 5, TRUE, FALSE, '#22c55e'),
                ('Closed Lost', 0, 6, FALSE, TRUE, '#6b7280')
        ) AS stage_data(name, probability, position, is_closed_won, is_closed_lost, stage_color);
    END IF;
END
$$;

-- Add RLS (Row Level Security) policies
ALTER TABLE crm_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_opportunities ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_opportunity_stages ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_opportunity_leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE crm_activities ENABLE ROW LEVEL SECURITY;

-- RLS policies for crm_accounts
CREATE POLICY "Users can manage accounts in their workspace" ON crm_accounts
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- RLS policies for crm_leads
CREATE POLICY "Users can manage leads in their workspace" ON crm_leads
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- RLS policies for crm_opportunities
CREATE POLICY "Users can manage opportunities in their workspace" ON crm_opportunities
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- RLS policies for crm_opportunity_stages
CREATE POLICY "Users can manage opportunity stages in their workspace" ON crm_opportunity_stages
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- RLS policies for crm_opportunity_leads
CREATE POLICY "Users can manage opportunity leads in their workspace" ON crm_opportunity_leads
    FOR ALL USING (
        opportunity_id IN (
            SELECT id FROM crm_opportunities 
            WHERE workspace_id IN (
                SELECT workspace_id 
                FROM workspace_users 
                WHERE user_id = auth.uid()
            )
        )
    );

-- RLS policies for crm_activities
CREATE POLICY "Users can manage activities in their workspace" ON crm_activities
    FOR ALL USING (
        workspace_id IN (
            SELECT workspace_id 
            FROM workspace_users 
            WHERE user_id = auth.uid()
        )
    );

-- Create triggers to automatically update updated_at timestamps
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_crm_accounts_updated_at 
    BEFORE UPDATE ON crm_accounts 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crm_leads_updated_at 
    BEFORE UPDATE ON crm_leads 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crm_opportunities_updated_at 
    BEFORE UPDATE ON crm_opportunities 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crm_opportunity_stages_updated_at 
    BEFORE UPDATE ON crm_opportunity_stages 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_crm_activities_updated_at 
    BEFORE UPDATE ON crm_activities 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create a function to sync contacts into CRM accounts and leads
CREATE OR REPLACE FUNCTION sync_contacts_to_crm()
RETURNS void AS $$
BEGIN
    -- Sync unique accounts first
    INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
    SELECT DISTINCT
        cd.workspace_id,
        LOWER(REGEXP_REPLACE(
            CASE 
                WHEN cd.company_website IS NOT NULL AND cd.company_website != '' THEN 
                    REGEXP_REPLACE(cd.company_website, '^https?://(www\.)?', '')
                WHEN c.email LIKE '%@%' THEN SPLIT_PART(c.email, '@', 2)
                ELSE NULL
            END, 
            '^www\.', ''
        )) as domain,
        COALESCE(cd.company_name, c.company_name, SPLIT_PART(c.email, '@', 2)) as name,
        'contacts_import' as lead_source,
        ARRAY['contacts'] as source_tables
    FROM contacts c
    JOIN company_details cd ON c.company_id = cd.id
    WHERE cd.workspace_id IS NOT NULL
    AND (
        (cd.company_website IS NOT NULL AND cd.company_website != '') 
        OR (c.email IS NOT NULL AND c.email LIKE '%@%')
    )
    ON CONFLICT (workspace_id, domain) 
    DO UPDATE SET 
        name = COALESCE(EXCLUDED.name, crm_accounts.name),
        source_tables = array_append(crm_accounts.source_tables, 'contacts'),
        updated_at = CURRENT_TIMESTAMP;

    -- Sync leads and link to accounts
    INSERT INTO crm_leads (
        workspace_id, 
        crm_account_id,
        email, 
        first_name, 
        last_name, 
        job_title,
        phone_number,
        linkedin_url,
        lead_source,
        source_tables
    )
    SELECT DISTINCT ON (cd.workspace_id, c.email)
        cd.workspace_id,
        ca.id as crm_account_id,
        c.email,
        c.first_name,
        c.last_name,
        c.title as job_title,
        c.phone_number,
        c.linkedin_url,
        'contacts_import' as lead_source,
        ARRAY['contacts'] as source_tables
    FROM contacts c
    JOIN company_details cd ON c.company_id = cd.id
    LEFT JOIN crm_accounts ca ON (
        ca.workspace_id = cd.workspace_id 
        AND ca.domain = LOWER(REGEXP_REPLACE(
            CASE 
                WHEN cd.company_website IS NOT NULL AND cd.company_website != '' THEN 
                    REGEXP_REPLACE(cd.company_website, '^https?://(www\.)?', '')
                WHEN c.email LIKE '%@%' THEN SPLIT_PART(c.email, '@', 2)
                ELSE NULL
            END, 
            '^www\.', ''
        ))
    )
    WHERE cd.workspace_id IS NOT NULL
    AND c.email IS NOT NULL
    ON CONFLICT (workspace_id, email) 
    DO UPDATE SET 
        first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
        last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
        job_title = COALESCE(EXCLUDED.job_title, crm_leads.job_title),
        phone_number = COALESCE(EXCLUDED.phone_number, crm_leads.phone_number),
        linkedin_url = COALESCE(EXCLUDED.linkedin_url, crm_leads.linkedin_url),
        crm_account_id = COALESCE(EXCLUDED.crm_account_id, crm_leads.crm_account_id),
        source_tables = array_append(crm_leads.source_tables, 'contacts'),
        updated_at = CURRENT_TIMESTAMP;

END;
$$ LANGUAGE plpgsql;

-- Initial sync of existing contacts (if contacts and company_details tables exist)
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'contacts') 
       AND EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'company_details') THEN
        PERFORM sync_contacts_to_crm();
    END IF;
END
$$; 
-- Create comprehensive CRM sync functions for all import sources

-- Function to extract domain from email or company domain
CREATE OR REPLACE FUNCTION extract_domain(email_addr text, company_domain text DEFAULT NULL)
RETURNS text AS $$
BEGIN
    IF company_domain IS NOT NULL AND company_domain != '' THEN
        RETURN LOWER(REGEXP_REPLACE(company_domain, '^www\.', ''));
    ELSIF email_addr IS NOT NULL AND email_addr LIKE '%@%' THEN
        RETURN LOWER(REGEXP_REPLACE(SPLIT_PART(email_addr, '@', 2), '^www\.', ''));
    ELSE
        RETURN NULL;
    END IF;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- Function to sync CSV imports (imported_contacts) to CRM
CREATE OR REPLACE FUNCTION sync_imported_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id uuid DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from imported_contacts
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT
            ic.workspace_id,
            extract_domain(ic.email, NULL) as domain,
            COALESCE(ic.company_name, SPLIT_PART(ic.email, '@', 2)) as name,
            'csv_import' as lead_source,
            ARRAY['imported_contacts'] as source_tables
        FROM imported_contacts ic 
        WHERE (p_workspace_id IS NULL OR ic.workspace_id = p_workspace_id)
        AND (p_list_id IS NULL OR ic.list_id = p_list_id)
        AND extract_domain(ic.email, NULL) IS NOT NULL
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET 
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            source_tables = CASE 
                WHEN 'imported_contacts' = ANY(crm_accounts.source_tables) THEN crm_accounts.source_tables
                ELSE array_append(crm_accounts.source_tables, 'imported_contacts')
            END,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO accounts_count FROM account_inserts;

    -- Sync leads from imported_contacts
    WITH lead_inserts AS (
        INSERT INTO crm_leads (
            workspace_id, 
            crm_account_id,
            email, 
            first_name, 
            last_name, 
            phone_number,
            lead_source,
            source_tables,
            tags
        )
        SELECT DISTINCT ON (ic.workspace_id, ic.email)
            ic.workspace_id,
            ca.id as crm_account_id,
            ic.email,
            ic.first_name,
            ic.last_name,
            ic.phone_number,
            'csv_import' as lead_source,
            ARRAY['imported_contacts'] as source_tables,
            CASE WHEN l.name IS NOT NULL THEN ARRAY[l.name] ELSE ARRAY[]::text[] END as tags
        FROM imported_contacts ic
        LEFT JOIN crm_accounts ca ON (
            ca.workspace_id = ic.workspace_id 
            AND ca.domain = extract_domain(ic.email, NULL)
        )
        LEFT JOIN lists l ON l.id = ic.list_id
        WHERE (p_workspace_id IS NULL OR ic.workspace_id = p_workspace_id)
        AND (p_list_id IS NULL OR ic.list_id = p_list_id)
        AND ic.email IS NOT NULL
        ON CONFLICT (workspace_id, email) 
        DO UPDATE SET 
            first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
            last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
            phone_number = COALESCE(EXCLUDED.phone_number, crm_leads.phone_number),
            crm_account_id = COALESCE(EXCLUDED.crm_account_id, crm_leads.crm_account_id),
            source_tables = CASE 
                WHEN 'imported_contacts' = ANY(crm_leads.source_tables) THEN crm_leads.source_tables
                ELSE array_append(crm_leads.source_tables, 'imported_contacts')
            END,
            tags = array_cat(crm_leads.tags, EXCLUDED.tags),
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO leads_count FROM lead_inserts;

    RETURN QUERY SELECT accounts_count, leads_count;
END;
$$ LANGUAGE plpgsql;

-- Function to sync HubSpot contacts to CRM
CREATE OR REPLACE FUNCTION sync_hubspot_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id integer DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from hubspot_contacts
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables, city, state_province, country)
        SELECT DISTINCT
            hc.workspace_id,
            extract_domain(hc.email, NULL) as domain,
            COALESCE(hc.company, SPLIT_PART(hc.email, '@', 2)) as name,
            'hubspot_import' as lead_source,
            ARRAY['hubspot_contacts'] as source_tables,
            hc.city,
            hc.state,
            'US' as country  -- Default assumption, could be enhanced
        FROM hubspot_contacts hc 
        WHERE (p_workspace_id IS NULL OR hc.workspace_id = p_workspace_id)
        AND (p_list_id IS NULL OR hc.list_id = p_list_id)
        AND extract_domain(hc.email, NULL) IS NOT NULL
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET 
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            city = COALESCE(EXCLUDED.city, crm_accounts.city),
            state_province = COALESCE(EXCLUDED.state_province, crm_accounts.state_province),
            source_tables = CASE 
                WHEN 'hubspot_contacts' = ANY(crm_accounts.source_tables) THEN crm_accounts.source_tables
                ELSE array_append(crm_accounts.source_tables, 'hubspot_contacts')
            END,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO accounts_count FROM account_inserts;

    -- Sync leads from hubspot_contacts
    WITH lead_inserts AS (
        INSERT INTO crm_leads (
            workspace_id, 
            crm_account_id,
            email, 
            first_name, 
            last_name, 
            job_title,
            phone_number,
            linkedin_url,
            city,
            state_province,
            postal_code,
            lead_source,
            source_tables,
            tags
        )
        SELECT DISTINCT ON (hc.workspace_id, hc.email)
            hc.workspace_id,
            ca.id as crm_account_id,
            hc.email,
            hc.firstname,
            hc.lastname,
            hc.jobtitle,
            hc.phone,
            hc.linkedin_url,
            hc.city,
            hc.state,
            hc.zip,
            'hubspot_import' as lead_source,
            ARRAY['hubspot_contacts'] as source_tables,
            CASE WHEN hcl.name IS NOT NULL THEN ARRAY[hcl.name] ELSE ARRAY[]::text[] END as tags
        FROM hubspot_contacts hc
        LEFT JOIN crm_accounts ca ON (
            ca.workspace_id = hc.workspace_id 
            AND ca.domain = extract_domain(hc.email, NULL)
        )
        LEFT JOIN hubspot_contact_lists hcl ON hcl.list_id = hc.list_id AND hcl.workspace_id = hc.workspace_id
        WHERE (p_workspace_id IS NULL OR hc.workspace_id = p_workspace_id)
        AND (p_list_id IS NULL OR hc.list_id = p_list_id)
        AND hc.email IS NOT NULL
        ON CONFLICT (workspace_id, email) 
        DO UPDATE SET 
            first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
            last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
            job_title = COALESCE(EXCLUDED.job_title, crm_leads.job_title),
            phone_number = COALESCE(EXCLUDED.phone_number, crm_leads.phone_number),
            linkedin_url = COALESCE(EXCLUDED.linkedin_url, crm_leads.linkedin_url),
            city = COALESCE(EXCLUDED.city, crm_leads.city),
            state_province = COALESCE(EXCLUDED.state_province, crm_leads.state_province),
            postal_code = COALESCE(EXCLUDED.postal_code, crm_leads.postal_code),
            crm_account_id = COALESCE(EXCLUDED.crm_account_id, crm_leads.crm_account_id),
            source_tables = CASE 
                WHEN 'hubspot_contacts' = ANY(crm_leads.source_tables) THEN crm_leads.source_tables
                ELSE array_append(crm_leads.source_tables, 'hubspot_contacts')
            END,
            tags = array_cat(crm_leads.tags, EXCLUDED.tags),
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO leads_count FROM lead_inserts;

    RETURN QUERY SELECT accounts_count, leads_count;
END;
$$ LANGUAGE plpgsql;

-- Function to sync Salesforce campaign members to CRM
CREATE OR REPLACE FUNCTION sync_salesforce_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_campaign_id text DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from salesforce_campaign_members
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT
            scm.workspace_id,
            extract_domain(scm.email, NULL) as domain,
            COALESCE(sc.name, SPLIT_PART(scm.email, '@', 2)) as name,
            'salesforce_import' as lead_source,
            ARRAY['salesforce_campaign_members'] as source_tables
        FROM salesforce_campaign_members scm 
        LEFT JOIN salesforce_campaigns sc ON sc.campaign_id = scm.campaign_id AND sc.workspace_id = scm.workspace_id
        WHERE (p_workspace_id IS NULL OR scm.workspace_id = p_workspace_id)
        AND (p_campaign_id IS NULL OR scm.campaign_id = p_campaign_id)
        AND extract_domain(scm.email, NULL) IS NOT NULL
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET 
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            source_tables = CASE 
                WHEN 'salesforce_campaign_members' = ANY(crm_accounts.source_tables) THEN crm_accounts.source_tables
                ELSE array_append(crm_accounts.source_tables, 'salesforce_campaign_members')
            END,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO accounts_count FROM account_inserts;

    -- Sync leads from salesforce_campaign_members
    WITH lead_inserts AS (
        INSERT INTO crm_leads (
            workspace_id, 
            crm_account_id,
            email, 
            first_name, 
            last_name, 
            job_title,
            linkedin_url,
            lead_status,
            lead_source,
            source_tables,
            tags
        )
        SELECT DISTINCT ON (scm.workspace_id, scm.email)
            scm.workspace_id,
            ca.id as crm_account_id,
            scm.email,
            SPLIT_PART(scm.name, ' ', 1) as first_name,
            CASE 
                WHEN array_length(string_to_array(scm.name, ' '), 1) > 1 
                THEN array_to_string((string_to_array(scm.name, ' '))[2:array_length(string_to_array(scm.name, ' '), 1)], ' ')
                ELSE NULL 
            END as last_name,
            scm.title,
            scm.linkedin_url,
            CASE 
                WHEN scm.status = 'Responded' THEN 'qualified'
                WHEN scm.status = 'Sent' THEN 'contacted'
                ELSE 'new'
            END as lead_status,
            'salesforce_import' as lead_source,
            ARRAY['salesforce_campaign_members'] as source_tables,
            CASE WHEN sc.name IS NOT NULL THEN ARRAY[sc.name] ELSE ARRAY[]::text[] END as tags
        FROM salesforce_campaign_members scm
        LEFT JOIN crm_accounts ca ON (
            ca.workspace_id = scm.workspace_id 
            AND ca.domain = extract_domain(scm.email, NULL)
        )
        LEFT JOIN salesforce_campaigns sc ON sc.campaign_id = scm.campaign_id AND sc.workspace_id = scm.workspace_id
        WHERE (p_workspace_id IS NULL OR scm.workspace_id = p_workspace_id)
        AND (p_campaign_id IS NULL OR scm.campaign_id = p_campaign_id)
        AND scm.email IS NOT NULL
        ON CONFLICT (workspace_id, email) 
        DO UPDATE SET 
            first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
            last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
            job_title = COALESCE(EXCLUDED.job_title, crm_leads.job_title),
            linkedin_url = COALESCE(EXCLUDED.linkedin_url, crm_leads.linkedin_url),
            lead_status = COALESCE(EXCLUDED.lead_status, crm_leads.lead_status),
            crm_account_id = COALESCE(EXCLUDED.crm_account_id, crm_leads.crm_account_id),
            source_tables = CASE 
                WHEN 'salesforce_campaign_members' = ANY(crm_leads.source_tables) THEN crm_leads.source_tables
                ELSE array_append(crm_leads.source_tables, 'salesforce_campaign_members')
            END,
            tags = array_cat(crm_leads.tags, EXCLUDED.tags),
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO leads_count FROM lead_inserts;

    RETURN QUERY SELECT accounts_count, leads_count;
END;
$$ LANGUAGE plpgsql;

-- Function to sync campaign contacts to CRM tables (pre-launch and ongoing enrichment)
CREATE OR REPLACE FUNCTION sync_campaign_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_campaign_id uuid DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from campaign contacts
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, account_type, lead_source, source_tables)
        SELECT DISTINCT
            cc.workspace_id,
            extract_domain(c.email, NULL) as domain,
            COALESCE(c.company_name, SPLIT_PART(c.email, '@', 2)) as name,
            'prospect' as account_type,
            'campaign_generation' as lead_source,
            ARRAY['campaign_contacts'] as source_tables
        FROM campaign_contacts cc
        JOIN contacts c ON cc.contact_id = c.id
        WHERE (p_workspace_id IS NULL OR cc.workspace_id = p_workspace_id)
          AND (p_campaign_id IS NULL OR cc.campaign_id = p_campaign_id)
          AND extract_domain(c.email, NULL) IS NOT NULL
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            account_type = COALESCE(EXCLUDED.account_type, crm_accounts.account_type),
            source_tables = CASE 
                WHEN 'campaign_contacts' = ANY(crm_accounts.source_tables) THEN crm_accounts.source_tables
                ELSE array_append(crm_accounts.source_tables, 'campaign_contacts')
            END,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO accounts_count FROM account_inserts;

    -- Sync leads from campaign contacts with buyer persona information
    WITH lead_inserts AS (
        INSERT INTO crm_leads (
            workspace_id, 
            crm_account_id,
            email, 
            first_name, 
            last_name, 
            job_title,
            phone_number,
            linkedin_url,
            twitter_url,
            github_url,
            facebook_url,
            country,
            state_province,
            city,
            timezone,
            lead_score,
            lead_source,
            source_tables,
            tags,
            custom_fields
        )
        SELECT DISTINCT ON (cc.workspace_id, c.email)
            cc.workspace_id,
            ca.id as crm_account_id,
            c.email,
            c.first_name,
            c.last_name,
            c.title,
            c.phone_number,
            c.linkedin_url,
            c.twitter_url,
            c.github_url,
            c.facebook_url,
            c.country,
            c.state,
            c.city,
            c.timezone,
            COALESCE(cc.company_fit_score, 0) as lead_score,
            'campaign_generation' as lead_source,
            ARRAY['campaign_contacts'] as source_tables,
            CASE 
                WHEN cc.buyer_persona IS NOT NULL AND cc.buyer_persona::jsonb ? 'persona_name' 
                THEN ARRAY[cc.buyer_persona::jsonb ->> 'persona_name']
                ELSE ARRAY[]::text[]
            END ||
            CASE 
                WHEN camp.name IS NOT NULL 
                THEN ARRAY[camp.name]
                ELSE ARRAY[]::text[]
            END as tags,
            jsonb_build_object(
                'buyer_persona', cc.buyer_persona,
                'company_fit_score', cc.company_fit_score,
                'campaign_id', cc.campaign_id,
                'campaign_name', camp.name,
                'next_action_status', cc.next_action_status
            ) as custom_fields
        FROM campaign_contacts cc
        JOIN contacts c ON cc.contact_id = c.id
        LEFT JOIN crm_accounts ca ON (ca.workspace_id = cc.workspace_id AND ca.domain = extract_domain(c.email, NULL))
        LEFT JOIN campaigns camp ON cc.campaign_id = camp.id
        WHERE (p_workspace_id IS NULL OR cc.workspace_id = p_workspace_id)
          AND (p_campaign_id IS NULL OR cc.campaign_id = p_campaign_id)
          AND c.email IS NOT NULL
        ON CONFLICT (workspace_id, email)
        DO UPDATE SET
            first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
            last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
            job_title = COALESCE(EXCLUDED.job_title, crm_leads.job_title),
            phone_number = COALESCE(EXCLUDED.phone_number, crm_leads.phone_number),
            linkedin_url = COALESCE(EXCLUDED.linkedin_url, crm_leads.linkedin_url),
            twitter_url = COALESCE(EXCLUDED.twitter_url, crm_leads.twitter_url),
            github_url = COALESCE(EXCLUDED.github_url, crm_leads.github_url),
            facebook_url = COALESCE(EXCLUDED.facebook_url, crm_leads.facebook_url),
            country = COALESCE(EXCLUDED.country, crm_leads.country),
            state_province = COALESCE(EXCLUDED.state_province, crm_leads.state_province),
            city = COALESCE(EXCLUDED.city, crm_leads.city),
            timezone = COALESCE(EXCLUDED.timezone, crm_leads.timezone),
            lead_score = GREATEST(COALESCE(EXCLUDED.lead_score, 0), COALESCE(crm_leads.lead_score, 0)),
            crm_account_id = COALESCE(EXCLUDED.crm_account_id, crm_leads.crm_account_id),
            source_tables = CASE 
                WHEN 'campaign_contacts' = ANY(crm_leads.source_tables) THEN crm_leads.source_tables
                ELSE array_append(crm_leads.source_tables, 'campaign_contacts')
            END,
            tags = array_cat(crm_leads.tags, EXCLUDED.tags),
            custom_fields = COALESCE(crm_leads.custom_fields, '{}'::jsonb) || EXCLUDED.custom_fields,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO leads_count FROM lead_inserts;

    RETURN QUERY SELECT accounts_count, leads_count;
END;
$$ LANGUAGE plpgsql;

-- Function to sync imported domains to CRM accounts
CREATE OR REPLACE FUNCTION sync_imported_domains_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id uuid DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from imported_domains
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT
            id.workspace_id,
            LOWER(REGEXP_REPLACE(id.name, '^www\.', '')) as domain,
            COALESCE(id.company_name, id.name) as name,
            'domain_import' as lead_source,
            ARRAY['imported_domains'] as source_tables
        FROM imported_domains id 
        WHERE (p_workspace_id IS NULL OR id.workspace_id = p_workspace_id)
        AND (p_list_id IS NULL OR id.list_id = p_list_id)
        AND id.name IS NOT NULL
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET 
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            source_tables = CASE 
                WHEN 'imported_domains' = ANY(crm_accounts.source_tables) THEN crm_accounts.source_tables
                ELSE array_append(crm_accounts.source_tables, 'imported_domains')
            END,
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT COUNT(*) INTO accounts_count FROM account_inserts;

    -- Domain imports don't typically have individual leads, so leads_count remains 0
    leads_count := 0;

    RETURN QUERY SELECT accounts_count, leads_count;
END;
$$ LANGUAGE plpgsql;

-- Function to sync all import sources to CRM for a workspace
CREATE OR REPLACE FUNCTION sync_all_imports_to_crm(p_workspace_id uuid)
RETURNS TABLE(
    source text, 
    accounts_synced integer, 
    leads_synced integer
) AS $$
DECLARE
    csv_accounts integer;
    csv_leads integer;
    domain_accounts integer;
    domain_leads integer;
    hubspot_accounts integer;
    hubspot_leads integer;
    salesforce_accounts integer;
    salesforce_leads integer;
    campaign_accounts integer;
    campaign_leads integer;
    contacts_accounts integer;
    contacts_leads integer;
BEGIN
    -- Sync CSV imports
    SELECT * INTO csv_accounts, csv_leads FROM sync_imported_contacts_to_crm(p_workspace_id);
    
    -- Sync domain imports
    SELECT * INTO domain_accounts, domain_leads FROM sync_imported_domains_to_crm(p_workspace_id);
    
    -- Sync HubSpot imports
    SELECT * INTO hubspot_accounts, hubspot_leads FROM sync_hubspot_contacts_to_crm(p_workspace_id);
    
    -- Sync Salesforce imports
    SELECT * INTO salesforce_accounts, salesforce_leads FROM sync_salesforce_contacts_to_crm(p_workspace_id);
    
    -- Sync campaign contacts (pre-launch and ongoing enrichment)
    SELECT * INTO campaign_accounts, campaign_leads FROM sync_campaign_contacts_to_crm(p_workspace_id);
    
    -- Sync enriched contacts
    SELECT * INTO contacts_accounts, contacts_leads FROM sync_contacts_to_crm();

    -- Return results
    RETURN QUERY VALUES 
        ('csv_imports', csv_accounts, csv_leads),
        ('domain_imports', domain_accounts, domain_leads),
        ('hubspot_imports', hubspot_accounts, hubspot_leads),
        ('salesforce_imports', salesforce_accounts, salesforce_leads),
        ('campaign_contacts', campaign_accounts, campaign_leads),
        ('contacts', contacts_accounts, contacts_leads);
END;
$$ LANGUAGE plpgsql; 
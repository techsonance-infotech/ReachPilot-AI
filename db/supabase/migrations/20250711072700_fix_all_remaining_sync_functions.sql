-- Fix all remaining sync functions to properly handle duplicate constraints
-- This fixes: sync_hubspot_contacts_to_crm, sync_salesforce_contacts_to_crm, 
-- sync_imported_domains_to_crm, and sync_contacts_to_crm

-- Fix sync_hubspot_contacts_to_crm
CREATE OR REPLACE FUNCTION sync_hubspot_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id integer DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from hubspot_contacts - use DISTINCT ON to handle duplicates properly
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables, city, state_province, country)
        SELECT DISTINCT ON (workspace_id, domain)
            workspace_id,
            domain,
            name,
            lead_source,
            source_tables,
            city,
            state_province,
            country
        FROM (
            SELECT
                hc.workspace_id,
                extract_domain(hc.email, NULL) as domain,
                COALESCE(hc.company, SPLIT_PART(hc.email, '@', 2)) as name,
                'hubspot_import' as lead_source,
                ARRAY['hubspot_contacts'] as source_tables,
                hc.city,
                hc.state as state_province,
                'US' as country  -- Default assumption, could be enhanced
            FROM hubspot_contacts hc 
            WHERE (p_workspace_id IS NULL OR hc.workspace_id = p_workspace_id)
            AND (p_list_id IS NULL OR hc.list_id = p_list_id)
            AND extract_domain(hc.email, NULL) IS NOT NULL
        ) subquery
        ORDER BY workspace_id, domain, name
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

    -- Sync leads from hubspot_contacts (this part was already correct)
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

-- Fix sync_salesforce_contacts_to_crm
CREATE OR REPLACE FUNCTION sync_salesforce_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_campaign_id text DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from salesforce_campaign_members - use DISTINCT ON to handle duplicates properly
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT ON (workspace_id, domain)
            workspace_id,
            domain,
            name,
            lead_source,
            source_tables
        FROM (
            SELECT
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
        ) subquery
        ORDER BY workspace_id, domain, name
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

    -- Sync leads from salesforce_campaign_members (this part was already correct)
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

-- Fix sync_imported_domains_to_crm
CREATE OR REPLACE FUNCTION sync_imported_domains_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id uuid DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from imported_domains - use DISTINCT ON to handle duplicates properly
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT ON (workspace_id, domain)
            workspace_id,
            domain,
            name,
            lead_source,
            source_tables
        FROM (
            SELECT
                id.workspace_id,
                LOWER(REGEXP_REPLACE(id.name, '^www\.', '')) as domain,
                COALESCE(id.company_name, id.name) as name,
                'domain_import' as lead_source,
                ARRAY['imported_domains'] as source_tables
            FROM imported_domains id 
            WHERE (p_workspace_id IS NULL OR id.workspace_id = p_workspace_id)
            AND (p_list_id IS NULL OR id.list_id = p_list_id)
            AND id.name IS NOT NULL
        ) subquery
        ORDER BY workspace_id, domain, name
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

-- Fix sync_contacts_to_crm
CREATE OR REPLACE FUNCTION sync_contacts_to_crm()
RETURNS void AS $$
BEGIN
    -- Sync unique accounts first - use DISTINCT ON to handle duplicates properly
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, lead_source, source_tables)
        SELECT DISTINCT ON (workspace_id, domain)
            workspace_id,
            domain,
            name,
            lead_source,
            source_tables
        FROM (
            SELECT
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
        ) subquery
        ORDER BY workspace_id, domain, name
        ON CONFLICT (workspace_id, domain) 
        DO UPDATE SET 
            name = COALESCE(EXCLUDED.name, crm_accounts.name),
            source_tables = array_append(crm_accounts.source_tables, 'contacts'),
            updated_at = CURRENT_TIMESTAMP
        RETURNING 1
    )
    SELECT 1; -- We don't need the count for this function

    -- Sync leads and link to accounts (this part was already correct)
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
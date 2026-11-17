-- Fix sync_imported_contacts_to_crm function to properly handle duplicates
-- Same issue as campaign contacts - need to use DISTINCT ON instead of DISTINCT

CREATE OR REPLACE FUNCTION sync_imported_contacts_to_crm(p_workspace_id uuid DEFAULT NULL, p_list_id uuid DEFAULT NULL)
RETURNS TABLE(accounts_synced integer, leads_synced integer) AS $$
DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from imported_contacts - use DISTINCT ON to handle duplicates properly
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
                ic.workspace_id,
                extract_domain(ic.email, NULL) as domain,
                COALESCE(ic.company_name, SPLIT_PART(ic.email, '@', 2)) as name,
                'csv_import' as lead_source,
                ARRAY['imported_contacts'] as source_tables
            FROM imported_contacts ic 
            WHERE (p_workspace_id IS NULL OR ic.workspace_id = p_workspace_id)
            AND (p_list_id IS NULL OR ic.list_id = p_list_id)
            AND extract_domain(ic.email, NULL) IS NOT NULL
        ) subquery
        ORDER BY workspace_id, domain, name -- Prefer non-null, more specific company names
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

    -- Sync leads from imported_contacts - use DISTINCT ON to handle duplicates properly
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
        SELECT DISTINCT ON (workspace_id, email)
            workspace_id,
            crm_account_id,
            email,
            first_name,
            last_name,
            phone_number,
            lead_source,
            source_tables,
            tags
        FROM (
            SELECT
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
        ) subquery
        ORDER BY workspace_id, email, first_name, last_name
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
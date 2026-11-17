
set check_function_bodies = off;

CREATE OR REPLACE FUNCTION public.sync_campaign_contacts_to_crm(p_workspace_id uuid DEFAULT NULL::uuid, p_campaign_id uuid DEFAULT NULL::uuid)
 RETURNS TABLE(accounts_synced integer, leads_synced integer)
 LANGUAGE plpgsql
AS $function$DECLARE
    accounts_count integer := 0;
    leads_count integer := 0;
BEGIN
    -- Sync accounts from campaign contacts - use DISTINCT ON to handle duplicates properly
    WITH account_inserts AS (
        INSERT INTO crm_accounts (workspace_id, domain, name, account_type, lead_source, source_tables, phone_number)
        SELECT DISTINCT ON (workspace_id, domain)
            workspace_id,
            domain,
            name,
            account_type,
            lead_source,
            source_tables,
            phone_number
        FROM (
            SELECT 
                cc.workspace_id,
                extract_domain(c.email, c.organization->>'primary_domain') as domain,
                COALESCE(c.organization->>'name', SPLIT_PART(c.email, '@', 2)) as name,
                c.organization->>'phone' as phone_number,
                'prospect' as account_type,
                'campaign_generation' as lead_source,
                ARRAY['campaign_contacts'] as source_tables
            FROM campaign_contacts cc
            JOIN contacts c ON cc.contact_id = c.id
            WHERE (p_workspace_id IS NULL OR cc.workspace_id = p_workspace_id)
              AND (p_campaign_id IS NULL OR cc.campaign_id = p_campaign_id)
              AND extract_domain(c.email, NULL) IS NOT NULL
        ) subquery
        ORDER BY workspace_id, domain, name -- Prefer non-null, more specific company names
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

    -- Sync leads from campaign contacts - use DISTINCT ON to handle duplicates properly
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
            twitter_handle,
            country,
            state,
            city,
            timezone,
            lead_score,
            lead_source,
            source_tables,
            tags,
            custom_fields
        )
        SELECT DISTINCT ON (workspace_id, email)
            workspace_id,
            crm_account_id,
            email,
            first_name,
            last_name,
            job_title,
            phone_number,
            linkedin_url,
            twitter_handle,
            country,
            state,
            city,
            timezone,
            lead_score,
            lead_source,
            source_tables,
            tags,
            custom_fields
        FROM (
            SELECT 
                cc.workspace_id,
                ca.id as crm_account_id,
                c.email,
                c.first_name,
                c.last_name,
                -- Truncate job title to 200 characters to fit the column limit
                CASE 
                    WHEN LENGTH(c.title) > 200 THEN LEFT(c.title, 197) || '...'
                    ELSE c.title
                END as job_title,
                c.phone_number,
                c.linkedin_url,
                -- Extract Twitter handle from URL if present
                CASE 
                    WHEN c.twitter_url IS NOT NULL AND c.twitter_url != '' 
                    THEN regexp_replace(c.twitter_url, '^https?://(www\.)?twitter\.com/@?', '@')
                    ELSE NULL 
                END as twitter_handle,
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
                    'next_action_status', cc.next_action_status,
                    'twitter_url', c.twitter_url,
                    'github_url', c.github_url,
                    'facebook_url', c.facebook_url,
                    'full_job_title', c.title  -- Store full job title in custom_fields
                ) as custom_fields
            FROM campaign_contacts cc
            JOIN contacts c ON cc.contact_id = c.id
            LEFT JOIN crm_accounts ca ON (ca.workspace_id = cc.workspace_id AND ca.domain = extract_domain(c.email, NULL))
            LEFT JOIN campaigns camp ON cc.campaign_id = camp.id
            WHERE (p_workspace_id IS NULL OR cc.workspace_id = p_workspace_id)
              AND (p_campaign_id IS NULL OR cc.campaign_id = p_campaign_id)
              AND c.email IS NOT NULL
        ) subquery
        ORDER BY workspace_id, email, first_name, last_name
        -- FIXED: Use the correct constraint specification for the partial unique index
        ON CONFLICT (workspace_id, email) WHERE email IS NOT NULL
        DO UPDATE SET
            first_name = COALESCE(EXCLUDED.first_name, crm_leads.first_name),
            last_name = COALESCE(EXCLUDED.last_name, crm_leads.last_name),
            job_title = COALESCE(EXCLUDED.job_title, crm_leads.job_title),
            phone_number = COALESCE(EXCLUDED.phone_number, crm_leads.phone_number),
            linkedin_url = COALESCE(EXCLUDED.linkedin_url, crm_leads.linkedin_url),
            twitter_handle = COALESCE(EXCLUDED.twitter_handle, crm_leads.twitter_handle),
            country = COALESCE(EXCLUDED.country, crm_leads.country),
            state = COALESCE(EXCLUDED.state, crm_leads.state),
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
END;$function$
;
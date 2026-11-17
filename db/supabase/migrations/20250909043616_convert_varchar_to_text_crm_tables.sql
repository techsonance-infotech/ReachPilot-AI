-- Migration to convert VARCHAR fields to TEXT in CRM tables to prevent "value too long" errors
-- This migration safely converts VARCHAR fields to TEXT without data loss
-- Convert VARCHAR fields in crm_accounts table
ALTER TABLE crm_accounts
ALTER COLUMN domain TYPE TEXT,
ALTER COLUMN industry TYPE TEXT,
ALTER COLUMN company_size TYPE TEXT,
ALTER COLUMN account_status TYPE TEXT,
ALTER COLUMN account_type TYPE TEXT,
ALTER COLUMN lead_source TYPE TEXT,
ALTER COLUMN city TYPE TEXT,
ALTER COLUMN state TYPE TEXT,
ALTER COLUMN country TYPE TEXT,
ALTER COLUMN postal_code TYPE TEXT,
ALTER COLUMN phone_number TYPE TEXT;

-- Convert VARCHAR fields in crm_leads table
-- First, drop the generated column that depends on first_name and last_name
ALTER TABLE crm_leads
DROP COLUMN full_name;

-- Now alter the base columns
ALTER TABLE crm_leads
ALTER COLUMN email TYPE TEXT,
ALTER COLUMN first_name TYPE TEXT,
ALTER COLUMN last_name TYPE TEXT,
ALTER COLUMN job_title TYPE TEXT,
ALTER COLUMN department TYPE TEXT,
ALTER COLUMN phone_number TYPE TEXT,
ALTER COLUMN mobile_number TYPE TEXT,
ALTER COLUMN twitter_handle TYPE TEXT,
ALTER COLUMN lead_status TYPE TEXT,
ALTER COLUMN lead_source TYPE TEXT,
ALTER COLUMN city TYPE TEXT,
ALTER COLUMN state TYPE TEXT,
ALTER COLUMN country TYPE TEXT,
ALTER COLUMN postal_code TYPE TEXT,
ALTER COLUMN timezone TYPE TEXT;

-- Recreate the generated column with TEXT type
ALTER TABLE crm_leads
ADD COLUMN full_name TEXT GENERATED ALWAYS AS (
  CASE
    WHEN first_name IS NOT NULL
    AND last_name IS NOT NULL THEN first_name || ' ' || last_name
    WHEN first_name IS NOT NULL THEN first_name
    WHEN last_name IS NOT NULL THEN last_name
    ELSE NULL
  END
) STORED;

-- Recreate the index on full_name
CREATE INDEX idx_crm_leads_full_name ON crm_leads (full_name);

-- Recreate the full-text search index on full_name
CREATE INDEX idx_crm_leads_name_search ON crm_leads USING gin (to_tsvector ('english', coalesce(full_name, '')));

-- Convert VARCHAR fields in crm_opportunities table
ALTER TABLE crm_opportunities
ALTER COLUMN currency TYPE TEXT,
ALTER COLUMN stage TYPE TEXT,
ALTER COLUMN lead_source TYPE TEXT,
ALTER COLUMN opportunity_type TYPE TEXT,
ALTER COLUMN loss_reason TYPE TEXT;

-- Convert VARCHAR fields in crm_opportunity_stages table
ALTER TABLE crm_opportunity_stages
ALTER COLUMN name TYPE TEXT,
ALTER COLUMN stage_color TYPE TEXT;

-- Convert VARCHAR fields in crm_opportunity_leads table
ALTER TABLE crm_opportunity_leads
ALTER COLUMN role TYPE TEXT;

-- Convert VARCHAR fields in crm_activities table
ALTER TABLE crm_activities
ALTER COLUMN activity_type TYPE TEXT;
-- Create temporary table to backup existing data
CREATE TEMPORARY TABLE custom_domains_backup AS
SELECT * FROM public.custom_domains;

-- Drop the existing table
DROP TABLE IF EXISTS public.custom_domains;

-- Create the enum type
CREATE TYPE public.custom_domain_status AS ENUM ('pending', 'active', 'failed');

-- Create the new table with the enum type
CREATE TABLE public.custom_domains (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    domain TEXT NOT NULL,
    status custom_domain_status DEFAULT 'pending',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, domain)
);

-- Restore data from backup
INSERT INTO public.custom_domains (id, workspace_id, domain, status, created_at, updated_at)
SELECT 
    id,
    workspace_id,
    domain,
    status::custom_domain_status, -- Convert VARCHAR to enum
    created_at,
    updated_at
FROM custom_domains_backup;

-- Drop temporary table
DROP TABLE custom_domains_backup; 
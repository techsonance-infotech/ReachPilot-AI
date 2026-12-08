-- Buying-Signal Lead Scraper tables (raw items, leads, runs, HTTP page cache)

CREATE TABLE IF NOT EXISTS public.scraper_raw_items (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    source text NOT NULL CHECK (source IN ('product_hunt', 'techcrunch', 'hacker_news')),
    source_url text NOT NULL,
    external_id text NOT NULL,
    title text NOT NULL,
    text text NOT NULL,
    meta jsonb NOT NULL DEFAULT '{}'::jsonb,
    posted_at timestamptz NOT NULL,
    processed boolean NOT NULL DEFAULT false,
    processing_error text,
    prompt_version text,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT scraper_raw_items_workspace_source_external_id_unique UNIQUE (workspace_id, source, external_id)
);

CREATE INDEX IF NOT EXISTS scraper_raw_items_unprocessed_idx
    ON public.scraper_raw_items (workspace_id, processed, created_at DESC);

CREATE TABLE IF NOT EXISTS public.scraper_leads (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    raw_item_id uuid REFERENCES public.scraper_raw_items(id) ON DELETE SET NULL,
    first_name text,
    last_name text,
    role text,
    company_name text NOT NULL,
    domain text,
    country text,
    linkedin_url text,
    linkedin_search_url text,
    email text,
    email_status text NOT NULL DEFAULT 'none' CHECK (email_status IN ('valid', 'risky', 'invalid', 'none')),
    funded boolean NOT NULL DEFAULT false,
    funding_round text,
    funding_amount text,
    funding_amount_usd bigint,
    funding_date timestamptz,
    need_summary text NOT NULL,
    buying_signals jsonb NOT NULL DEFAULT '[]'::jsonb,
    reason text NOT NULL,
    service_match text NOT NULL,
    confidence real NOT NULL DEFAULT 0,
    prompt_version text NOT NULL,
    score integer NOT NULL DEFAULT 0,
    tier text NOT NULL CHECK (tier IN ('A', 'B', 'C')),
    source text NOT NULL CHECK (source IN ('product_hunt', 'techcrunch', 'hacker_news')),
    source_url text NOT NULL,
    signal_date timestamptz NOT NULL,
    status text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'ready', 'queued', 'sent', 'replied', 'skip')),
    contact_id uuid REFERENCES public.contacts(id) ON DELETE SET NULL,
    crm_lead_id uuid REFERENCES public.crm_leads(id) ON DELETE SET NULL,
    campaign_id uuid REFERENCES public.campaigns(id) ON DELETE SET NULL,
    contacted_at timestamptz,
    dedupe_key text,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX IF NOT EXISTS scraper_leads_domain_email_unique_idx
    ON public.scraper_leads (workspace_id, lower(domain), lower(email))
    WHERE domain IS NOT NULL AND email IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS scraper_leads_domain_lastname_unique_idx
    ON public.scraper_leads (workspace_id, lower(domain), lower(last_name))
    WHERE domain IS NOT NULL AND email IS NULL AND last_name IS NOT NULL;

CREATE INDEX IF NOT EXISTS scraper_leads_workspace_status_tier_score_idx
    ON public.scraper_leads (workspace_id, status, tier, score DESC);

CREATE TABLE IF NOT EXISTS public.scraper_runs (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    workspace_id uuid NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    job_type text NOT NULL,
    trigger_type text NOT NULL DEFAULT 'cron' CHECK (trigger_type IN ('cron', 'manual')),
    started_at timestamptz NOT NULL DEFAULT now(),
    finished_at timestamptz,
    status text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed')),
    items_fetched integer NOT NULL DEFAULT 0,
    items_new integer NOT NULL DEFAULT 0,
    items_classified integer NOT NULL DEFAULT 0,
    leads_created integer NOT NULL DEFAULT 0,
    leads_skipped_dedupe integer NOT NULL DEFAULT 0,
    errors jsonb NOT NULL DEFAULT '[]'::jsonb
);

CREATE INDEX IF NOT EXISTS scraper_runs_workspace_started_at_idx
    ON public.scraper_runs (workspace_id, started_at DESC);

CREATE TABLE IF NOT EXISTS public.scraper_page_cache (
    url_hash text PRIMARY KEY,
    url text NOT NULL,
    domain text NOT NULL,
    status_code integer NOT NULL DEFAULT 200,
    content_text text NOT NULL,
    expires_at timestamptz NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS scraper_page_cache_expires_at_idx
    ON public.scraper_page_cache (expires_at);

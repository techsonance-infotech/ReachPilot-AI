# Buying-Signal Lead Scraper: Implementation Plan (ReachPilot-AI)

## 1. Goal and Core Rules

Output: a daily ranked list of companies showing real-time intent to buy dev, web, mobile, AI, or automation services right now, complete with decision maker, verified contact info, concrete need summary, score, and tier. Target volume is 20 to 40 high-signal leads per day rather than high-volume noise.

Hard rules:
1. One isolated collector file per source (`productHunt.collector.ts`, `techCrunch.collector.ts`, `hackerNews.collector.ts`). Collectors only fetch and normalize into `RawItem[]`. They never score, enrich, call LLMs, or write leads.
2. Every stored lead preserves `source` (`product_hunt`, `techcrunch`, `hacker_news`), `source_url`, and `signal_date`.
3. All API keys and tokens live in `.env` / environment secrets only. Never commit keys or tokens.
4. Zero LinkedIn scraping. Never fetch or scrape LinkedIn pages directly. Only keep `linkedin_url` if found on public sources (company site, GitHub, Crunchbase/TechCrunch mention, Product Hunt maker links) and always generate a `linkedin_search_url` fallback (`https://www.linkedin.com/search/results/people/?keywords=<encoded name + company>`) for manual opening.
5. Respect `robots.txt` and per-domain rate limits (max 1 request/sec per domain, 24h cache for fetched company pages).
6. Do not alter existing CSV, Salesforce, HubSpot, Visitor List, or LinkedIn campaign ingestion paths.
7. Do not use em dashes or en dashes in copy, docs, prompts, or comments.

---

## 2. ReachPilot-AI Architecture Alignment (Answering Open Questions)

The original draft left two open questions about ReachPilot-AI's stack. Based on the codebase audit, here is how the scraper integrates cleanly without introducing redundant infrastructure:

### 2.1 How ReachPilot-AI Stores Leads Today (DB, Client, Tables)
- **Database & Query Layer**: Supabase Postgres (`DATABASE_URL`), SQL migrations under `db/supabase/migrations/`, TypeScript Zod models in `db/src/models/db/`, `@supabase/supabase-js` for standard CRUD, and `knex` (`pg`) in `services/queue-service` for complex queries/updates. There is no Prisma, TypeORM, or Drizzle.
- **How leads flow into campaigns and CRM**:
  1. **Source Staging Tables**: `imported_contacts` (linked to `lists`), `salesforce_campaigns` + `salesforce_campaign_members`, `hubspot_contact_lists` + `hubspot_contacts`, and `visitor_contacts`.
  2. **Campaign Contacts (`contacts` + `campaign_contacts`)**: `generateCampaignLeads` (`services/queue-service/src/tasks/generateCampaignLeads/controller.ts`) normalizes staged leads into `contacts` (`email`, `email_status` using `contactEmailStatus` enum `verified | guessed | unavailable | bounced | pending_manual_fulfillment | extrapolated`, `source`, `source_id`, `linkedin_url`, `unsubscribed_at`, `do_not_send_reason`) and inserts per-campaign execution state into `campaign_contacts` (`next_action_status`, `next_action_at`, `buyer_persona`).
  3. **CRM Leads (`crm_leads`)**: Powers `/crm/leads` (`app/src/app/(app)/crm/leads/page.tsx` and `/api/crm/leads`). Stores `workspace_id`, `email` (nullable, `UNIQUE(workspace_id, email)`), `lead_source`, `lead_status`, `lead_score`, `qualification_notes`, `custom_fields` (JSONB), and `source_tables` (JSONB).
  4. **Lists Sidebar UI (`/lists`)**: `app/src/client/components/contactLists/ContactList.tsx` renders separate sections for `CONTACT` ("Lead Lists from CSV"), `LINKEDIN`, `DOMAIN`, `VISITOR`, `SALESFORCE`, `HUBSPOT`, and `CAMPAIGN`. `db/src/models/db/campaigns.ts` defines `campaignLeadListType = z.enum(["CSV", "Salesforce", "Hubspot"])`.
- **Plan Decision**: Keep scraper staging/scoring data in dedicated `scraper_raw_items`, `scraper_leads`, and `scraper_runs` tables, and materialize approved/pushed leads into `contacts` (`source = 'scraper'`) + `crm_leads` + `campaign_contacts` using the same pattern as CSV/Salesforce/HubSpot/Visitor workflows.

### 2.2 Queue Engine (`graphile-worker`, NOT BullMQ)
- `services/queue-service` does **not** use BullMQ or Redis.
- It runs **Graphile Worker** (`graphile-worker` `^0.16.6` in `services/queue-service/src/workers/index.ts`) backed directly by Postgres (`pgPool` + `parsedCronItems` + `taskList` + `addJob` with `jobKey` idempotency).
- **Plan Decision**: Do **not** add Redis or BullMQ. Run all collector crons and pipeline stages as Graphile Worker tasks inside `services/queue-service` (`parsedCronItems` + `JobTypes` + Zod-validated `task()` handlers).

### 2.3 Existing Shared Services to Reuse
- **Gemini LLM Wrapper**: `services/queue-service/src/services/llm/openai.ts` (`chat()`, `withStructuredOutput()`, `call()`) + `prompts/src/services/factory.ts` (`createChatModel`, `normalizeMessagesForGemini`, `classifyLLMError`) already handle free Gemini Flash (`LLM_PROVIDER=gemini`, `GEMINI_MODEL=gemini-2.5-flash`), RPM backoff (`LLM_RPM_LIMIT=15`), and RPD hard stops (`LLM_RPD_LIMIT=1500`).
- **Email Verification**: `services/queue-service/src/services/million-verifier/index.ts` (`getEmailVerifications`) is already wired for `MILLION_VERIFIER_API_KEY`. We can support a pluggable `EmailVerifier` interface with two adapters:
  1. **Reacher** (self-hosted open-source SMTP check container, zero per-email cost, best default for daily scraper volume).
  2. **MillionVerifier** (existing `getEmailVerifications`, optional fallback when self-hosted port 25 outbound SMTP is blocked by VPS provider).

---

## 3. Repository Placement and Folder Structure

Place the scraper cleanly inside the existing monorepo so it shares `@reachpilot-ai/db`, `@reachpilot-ai/prompts`, Postgres pools, and Graphile Worker crons without duplicating config:

```text
services/queue-service/src/
  lead-scraper/
    collectors/
      types.ts                    # RawItem interface, CollectorConfig, CollectorFn
      productHunt.collector.ts    # Product Hunt GraphQL API (last 30d launches)
      techCrunch.collector.ts     # TechCrunch RSS + cheerio article extraction
      hackerNews.collector.ts     # HN Algolia: Who's Hiring / Seeking Freelancer + Show HN
    pipeline/
      classify.ts                 # Stage 1: Gemini Flash buying-signal classifier (versioned prompts)
      resolveCompany.ts           # Stage 2: Domain cleanup, site HTML/about crawl, size/stack
      findDecisionMaker.ts        # Stage 3: Team/about/GitHub/PGP extraction + linkedin_search_url
      findEmail.ts                # Stage 4a: Public emails -> GitHub commits -> pattern generator
      verifyEmail.ts              # Stage 4b: Reacher / MillionVerifier adapter -> valid|risky|invalid|none
      score.ts                    # Stage 5a: Point rubric + penalties -> score (0-100) & tier (A/B/C)
      dedupe.ts                   # Stage 5b: domain+email / domain+last_name + 90-day contact check
      publish.ts                  # Stage 5c: Upsert scraper_leads + auto-sync CRM / campaign push helper
    lib/
      http.ts                     # Polite HTTP client, User-Agent, robots.txt cache, 1 req/s per domain
      cache.ts                    # 24h page/domain cache (backed by Postgres or in-memory TTL + DB)
      llm.ts                      # Wrapper over queue-service llm/openai.ts structured output
      domain.ts                   # DNS MX lookup, canonical domain extraction, free-mail filter
      constants.ts                # Scoring weights, excluded domains/agencies, ICP topic allowlists
    index.ts                      # runCollector(source, workspaceId), runPipeline(workspaceId, limit)
  tasks/
    runLeadScraperCollector/
      index.ts
      controller.ts
      schema.ts
    runLeadScraperPipeline/
      index.ts
      controller.ts
      schema.ts

db/supabase/migrations/
  YYYYMMDDHHMMSS_add_lead_scraper_tables.sql

db/src/models/db/
  scraper.ts                      # Zod schemas for scraper_raw_items, scraper_leads, scraper_runs

app/src/app/api/scraper/
  leads/route.ts                  # GET /api/scraper/leads (filter by tier, source, status, funded, has_email)
  leads/[id]/status/route.ts      # PATCH /api/scraper/leads/[id]/status
  leads/push-to-campaign/route.ts # POST /api/scraper/leads/push-to-campaign
  runs/route.ts                   # GET /api/scraper/runs & POST manual trigger

app/src/app/(app)/lists/          # Add "Scraper Leads" section or dedicated /scraper-leads tab
```

### Shared Collector Interface (`collectors/types.ts`)
```ts
export type ScraperSource = "product_hunt" | "techcrunch" | "hacker_news";

export interface RawItem {
  source: ScraperSource;
  source_url: string;
  external_id: string;        // unique per source for (source, external_id) dedupe
  title: string;
  text: string;               // post body, tagline + description, or article text
  posted_at: string;          // ISO 8601 UTC timestamp
  meta: Record<string, unknown>; // makers, topics, funding round/amount, HN author/thread_type
}
```

---

## 4. Collectors (3 Separate Modules)

Each collector exports one pure async function `collect...(): Promise<RawItem[]>` with zero DB writes or LLM calls. Collectors support narrow lookback windows and sub-stream selection so scheduled runs only fetch what actually changes.

### 4.1 Product Hunt (`productHunt.collector.ts`)
- **Transport**: Product Hunt GraphQL API (`https://api.producthunt.com/v2/api/graphql`) authenticated with `PRODUCT_HUNT_TOKEN` (Developer Token or OAuth Client Credentials).
- **Window Modes**:
  - **Daily mode (`windowDays: 1` or `2` overlap buffer)**: Fetches yesterday/last-24h ranked launches after daily rankings settle (early morning US Pacific time).
  - **Weekly backfill mode (`windowDays: 30`)**: Runs once per week to catch delayed rankings or missed days; `UNIQUE (workspace_id, source, external_id)` ignores already-seen posts.
  - Paginate with cursor up to configurable `maxPages` (default 5 pages / 100 posts per run).
- **Fields fetched**: `id`, `slug`, `name`, `tagline`, `description`, `url`, `website`, `votesCount`, `createdAt`, `topics.edges[].node.name`, `makers { name username websiteUrl twitterUsername }`.
- **Pre-filters (deterministic)**:
  - Keep if topics match ICP allowlist: `AI`, `Artificial Intelligence`, `SaaS`, `Developer Tools`, `Fintech`, `Health Tech`, `Productivity`, `No-Code`, `Automation`.
  - Skip obvious enterprise/big-company launches (known enterprise domain blocklist or maker count > 10 with corporate domain).
- **Meta**: `{ makers, maker_count, launch_date, votes_count, topics, website }`.

### 4.2 TechCrunch (`techCrunch.collector.ts`)
- **Transport**: RSS feeds for Startups, Venture, and AI (`https://techcrunch.com/category/startups/feed/`, `https://techcrunch.com/category/venture/feed/`, `https://techcrunch.com/category/artificial-intelligence/feed/`).
- **Cadence Design**: Polled every 6 hours because TechCrunch only publishes a handful of early funding stories per day; tighter loops yield duplicates without new signal.
- **Pre-filters (deterministic)**:
  - Keep titles/snippets matching early funding keywords: `raises`, `raised`, `seed`, `pre-seed`, `series a`, `secures`, `funding`, `nabs`.
  - Skip Series C+, IPO, acquisitions of large public companies, and crypto token drops.
- **Article Fetch**: For matching RSS URLs only, fetch article HTML via polite HTTP helper (respecting 1 req/sec + 24h cache) and extract main body with `cheerio` (strip nav/footer/scripts, extract paragraphs). Keep top ~4,000 chars of clean text.
- **Meta**: `{ feed_category, extracted_round_hint, extracted_amount_hint, author }`.

### 4.3 Hacker News (`hackerNews.collector.ts`)
- **Transport**: HN Algolia API (`https://hn.algolia.com/api/v1/`). No key required.
- **Configurable Sub-Streams (`streams`)** so different cadences can run independently:
  1. **`seeking_freelancer` (`whoishiring`)**: Search latest story matching `"Freelancer? Seeking freelancer?"` by `author=whoishiring` (`tags=story`). Fetch all top-level comments (`/items/:id`). Keep **only** comments starting with or explicitly marked `SEEKING FREELANCER` / `SEEKING WORKER` / `SEEKING AGENCY` (buyers). Drop `SEEKING WORK` comments (freelancers advertising themselves).
  2. **`who_is_hiring` (`whoishiring`)**: Search latest `"Ask HN: Who is hiring?"` by `author=whoishiring`. Pull comments mentioning small startup / remote / contract / AI / MVP capacity needs (scored weaker than explicit freelancer seeking).
  3. **`show_hn` (last 14 days)**: Search `tags=show_hn` with `created_at_i > 14d ago`. Good source for solo/technical founders launching early MVPs with a steady stream all month.
- **Meta**: `{ author, thread_type: "seeking_freelancer" | "who_is_hiring" | "show_hn", comment_id, parent_story_id, points }`.

---

## 5. Data Model and Migrations

Add a Supabase migration in `db/supabase/migrations/` creating three tables and non-breaking extensions to `contacts` / `crm_leads` / `campaignLeadListType`.

### 5.1 `scraper_raw_items`
Stores normalized outputs from all 3 collectors before LLM classification.
- `id`: `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `workspace_id`: `uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
- `source`: `text NOT NULL CHECK (source IN ('product_hunt', 'techcrunch', 'hacker_news'))`
- `source_url`: `text NOT NULL`
- `external_id`: `text NOT NULL`
- `title`: `text NOT NULL`
- `text`: `text NOT NULL`
- `meta`: `jsonb NOT NULL DEFAULT '{}'::jsonb`
- `posted_at`: `timestamptz NOT NULL`
- `processed`: `boolean NOT NULL DEFAULT false`
- `processing_error`: `text`
- `prompt_version`: `text`
- `created_at`: `timestamptz NOT NULL DEFAULT now()`
- **Constraint**: `UNIQUE (workspace_id, source, external_id)`
- **Index**: `(workspace_id, processed, created_at DESC)`

### 5.2 `scraper_leads`
Stores enriched, verified, scored buying-signal leads.
- `id`: `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `workspace_id`: `uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
- `raw_item_id`: `uuid REFERENCES scraper_raw_items(id) ON DELETE SET NULL`
- **Identity**:
  - `first_name`: `text`
  - `last_name`: `text`
  - `role`: `text`
  - `company_name`: `text NOT NULL`
  - `domain`: `text`
  - `country`: `text`
- **Links & Contact**:
  - `linkedin_url`: `text` (only if found on public site/API, never scraped)
  - `linkedin_search_url`: `text` (generated fallback search link)
  - `email`: `text`
  - `email_status`: `text NOT NULL DEFAULT 'none' CHECK (email_status IN ('valid', 'risky', 'invalid', 'none'))`
- **Funding**:
  - `funded`: `boolean NOT NULL DEFAULT false`
  - `funding_round`: `text`
  - `funding_amount`: `text`
  - `funding_amount_usd`: `bigint`
  - `funding_date`: `timestamptz`
- **Intent & Classification**:
  - `need_summary`: `text NOT NULL`
  - `buying_signals`: `jsonb NOT NULL DEFAULT '[]'::jsonb` (array of `{ code, label, points }`)
  - `reason`: `text NOT NULL` (tailored outreach hook: why they need dev/AI help now)
  - `service_match`: `text NOT NULL` (`AI integration`, `MVP`, `web app`, `mobile`, `automation`)
  - `confidence`: `real NOT NULL DEFAULT 0`
  - `prompt_version`: `text NOT NULL`
- **Scoring**:
  - `score`: `integer NOT NULL DEFAULT 0`
  - `tier`: `text NOT NULL CHECK (tier IN ('A', 'B', 'C'))`
- **Source Tracking**:
  - `source`: `text NOT NULL CHECK (source IN ('product_hunt', 'techcrunch', 'hacker_news'))`
  - `source_url`: `text NOT NULL`
  - `signal_date`: `timestamptz NOT NULL`
- **ReachPilot-AI Workflow & Sync**:
  - `status`: `text NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'ready', 'queued', 'sent', 'replied', 'skip'))`
  - `contact_id`: `uuid REFERENCES contacts(id) ON DELETE SET NULL`
  - `crm_lead_id`: `uuid REFERENCES crm_leads(id) ON DELETE SET NULL`
  - `campaign_id`: `uuid REFERENCES campaigns(id) ON DELETE SET NULL`
  - `contacted_at`: `timestamptz`
  - `dedupe_key`: `text` (canonical `domain + email` or `domain + last_name`)
  - `created_at`: `timestamptz NOT NULL DEFAULT now()`
  - `updated_at`: `timestamptz NOT NULL DEFAULT now()`
- **Indexes & Dedupe**:
  - Partial unique index on `(workspace_id, lower(domain), lower(email)) WHERE domain IS NOT NULL AND email IS NOT NULL`
  - Partial unique index on `(workspace_id, lower(domain), lower(last_name)) WHERE domain IS NOT NULL AND email IS NULL AND last_name IS NOT NULL`
  - Index on `(workspace_id, status, tier, score DESC)`

### 5.3 `scraper_runs`
Health and observability dashboard per collector/pipeline run.
- `id`: `uuid PRIMARY KEY DEFAULT gen_random_uuid()`
- `workspace_id`: `uuid NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE`
- `job_type`: `text NOT NULL` (`product_hunt`, `techcrunch`, `hacker_news`, `pipeline`)
- `started_at`: `timestamptz NOT NULL DEFAULT now()`
- `finished_at`: `timestamptz`
- `status`: `text NOT NULL DEFAULT 'running' CHECK (status IN ('running', 'completed', 'failed'))`
- `items_fetched`: `integer NOT NULL DEFAULT 0`
- `items_new`: `integer NOT NULL DEFAULT 0`
- `items_classified`: `integer NOT NULL DEFAULT 0`
- `leads_created`: `integer NOT NULL DEFAULT 0`
- `leads_skipped_dedupe`: `integer NOT NULL DEFAULT 0`
- `errors`: `jsonb NOT NULL DEFAULT '[]'::jsonb`

### 5.4 Non-Breaking Contacts & Prompts Integration
- **`contacts`**: Already has `source` (`text`), `source_id` (`uuid`), `custom_fields` (`jsonb`), `linkedin_url`, `email`, `email_status`, and `intent_reason` (added in `LINKEDIN_INTENT_SEARCH` Phase 1). When pushing a `scraper_leads` row to a campaign:
  - Map `scraper_leads.email_status`: `'valid' -> 'verified'`, `'risky' -> 'guessed'`, `'invalid' | 'none' -> 'unavailable'`.
  - Set `contacts.source = 'scraper'`, `contacts.source_id = scraper_lead.id`, `contacts.custom_fields = { need_summary, buying_signals, score, tier, source_url, funding_round, funding_amount, service_match }`, and `contacts.intent_reason = scraper_lead.reason`.
- **`crm_leads`**: Upsert into `crm_leads` (on `(workspace_id, email)` when `email` is non-null, or insert with `lead_source = 'scraper:' || source`, `lead_score = score`, `qualification_notes = need_summary || ' | ' || reason`, `custom_fields`).

---

## 6. Enrichment, Classification, and Scoring Pipeline

Processed asynchronously via `runLeadScraperPipeline` on batches of unprocessed `scraper_raw_items` (`processed = false`).

### Stage 1: Classify (`classify.ts`)
- **Model**: Gemini 2.5 Flash via existing `services/queue-service/src/services/llm/openai.ts` (`withStructuredOutput` + Zod schema). Respects global `LLM_RPM_LIMIT` and `LLM_RPD_LIMIT`.
- **Prompt Versioning**: Export `CLASSIFIER_PROMPT_VERSION = "v1.0.0"` and record it on both `scraper_raw_items.prompt_version` and `scraper_leads.prompt_version`.
- **Batching**: Batch 5 items per LLM call to cut token/RPM overhead by 5x.
- **Strict Zod Output per item**:
  ```ts
  {
    external_id: string,
    is_buyer: boolean,
    reject_reason: string | null,
    company_name: string | null,
    company_domain_hint: string | null,
    founder_names: string[],
    buying_signals: string[],       // e.g. ["explicit_freelancer_need", "recent_seed_round"]
    need_summary: string,           // 1 concrete sentence on what they appear to need
    reason: string,                 // 1 personalized sentence usable directly in cold email
    service_match: "AI integration" | "MVP" | "web app" | "mobile" | "automation",
    funding_round: string | null,
    funding_amount: string | null,
    funding_amount_usd: number | null,
    country: string | null,
    confidence: number              // 0.0 to 1.0
  }
  ```
- **Gate**: Drop if `is_buyer === false` or `confidence < 0.65`. Reject agencies, recruiters, dev shops, enterprise companies (>200 employees), or "looking for a job" posts.

### Stage 2: Resolve Company (`resolveCompany.ts`)
- Resolve canonical domain from: explicit website URL (Product Hunt), HN text URLs, TechCrunch article links, or domain extracted from founder website/email. Strip tracking UTM params and normalize apex domain (`example.com`).
- Fetch homepage + `/about` + `/careers` / `/jobs` HTML via polite HTTP helper (1 req/sec per domain, `robots.txt` checked, cached 24h) using `cheerio`.
- Extract:
  - Live site status (`200` check + DNS MX check).
  - Approximate team size / enterprise indicators (drop if huge enterprise footer/copyright or obvious big-co).
  - Open engineering/contractor signals (e.g., `/careers` mentioning AI/backend/contract).
  - Publicly listed `mailto:` addresses and public social URLs (including any `linkedin.com/in/...` or `linkedin.com/company/...` linked directly on their site, **never** crawling LinkedIn itself).

### Stage 3: Find Decision Maker (`findDecisionMaker.ts`)
- Priority order for finding CEO / Founder / CTO / Head of Product:
  1. Product Hunt `makers[]` from `meta` (cross-checked against company site).
  2. TechCrunch article quotes/founder names from Classifier + article regex (`"co-founder and CEO Name"`).
  3. Company `/about` or `/team` HTML scraped cleanly with `cheerio`.
  4. Public GitHub org repos/commits linked from site footer (public GitHub API: commit author name + public email if non-`noreply.github.com`).
- Always generate `linkedin_search_url`:
  `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(`${fullName} ${companyName}`)}`

### Stage 4: Find Email & Verify (`findEmail.ts`, `verifyEmail.ts`)
- **Email Discovery Waterfall** (`findEmail.ts`):
  1. Direct email from HN comment text / company `/contact` or `/about` page / Product Hunt maker website / public GitHub commits.
  2. Pattern generation using resolved `first_name`, `last_name`, and `domain` (verify domain has MX records first):
     `first@domain`, `first.last@domain`, `f.last@domain`, `firstl@domain`, `founders@domain`, `hello@domain`.
- **Verification Adapter** (`verifyEmail.ts`):
  - **Primary (Self-Hosted Free)**: Reacher HTTP API (`REACHER_API_URL`, optional `REACHER_API_KEY`) for SMTP RCPT check + catch-all detection.
  - **Fallback (Paid/Existing)**: `getEmailVerifications` from `services/queue-service/src/services/million-verifier/index.ts` when `EMAIL_VERIFIER_PROVIDER=million_verifier` or Reacher times out.
  - Normalize output strictly to `valid | risky | invalid | none`.
  - Stop pattern guessing as soon as one candidate verifies as `valid` (or keep best `risky` catch-all candidate if domain is catch-all, capped at 6 checks/lead).

### Stage 5: Score, Dedupe & Publish (`score.ts`, `dedupe.ts`, `publish.ts`)
- **Scoring Rubric** (`score.ts`):

| Signal / Condition | Source | Points |
| --- | --- | --- |
| Explicit "looking for developer/agency/freelancer" | HN Seeking Freelancer | +40 |
| Raised pre-seed / seed / Series A in last 30 days | TechCrunch / Classifier | +30 |
| Funding amount $500k to $15M (sweet spot) | TechCrunch / Classifier | +10 |
| New AI/SaaS product launch with small team (1 to 3 makers) | Product Hunt / Show HN | +20 |
| Hiring first engineer / contract role found on site or HN Who Is Hiring | Site / HN | +25 |
| Small founder/company (<15 people) with concrete need | All | +15 |
| Verified (`valid`) decision-maker email | Email Verifier | +10 |
| Non-technical or product-heavy solo founder needing build capacity | Classifier / PH | +10 |

- **Penalties**:
  - Team size appears > 50 or enterprise subsidiary: `-30`
  - Unclear or generic need (`"might need tech someday"`): `-20`
  - Signal older than 30 days: `-15`
- **Score Bounds & Tiers**:
  - Clamp `score` between `0` and `100`.
  - **Tier A**: `70 to 100` (publish with `status = 'ready'` if email is `valid` or `risky`, otherwise `status = 'new'`).
  - **Tier B**: `45 to 69` (publish with `status = 'new'`).
  - **Tier C**: `< 45` (skip persisting, or optionally store in `scraper_leads` with `status = 'skip'` depending on config; recommended default is persist with `status = 'skip'` only if debugging, otherwise drop below threshold 35 and store 35-44 as `C / skip` so dedupe remembers them).
- **Deduplication (`dedupe.ts`)**:
  1. Primary key: `(workspace_id, lower(domain), lower(email))`.
  2. Fallback key (when email missing): `(workspace_id, lower(domain), lower(last_name))`.
  3. **90-day Outreach Guard**: Before inserting or promoting to `ready`, check both:
     - `scraper_leads` where `contacted_at > now() - interval '90 days'`
     - `contacts` + `campaign_contacts` + `campaigns_emails` (or `contacts` in workspace with `email = lead.email` and recent `campaign_contacts.updated_at > now() - interval '90 days'` or `unsubscribed_at IS NOT NULL` / `do_not_send_reason IS NOT NULL`).
     - If contacted within 90 days or unsubscribed/bounced, do not re-create or queue.

---

## 7. Scheduling and Rate Limiting (Graphile Worker)

These sources do not emit buying signals fast enough to justify tight loops. Over-polling wastes Gemini free-tier RPD/RPM quota and increases block risk. Register the new tasks in `services/queue-service/src/models/jobs/index.ts` and `services/queue-service/src/workers/index.ts`:

- **Job Types**:
  - `RUN_LEAD_SCRAPER_COLLECTOR`: accepts `{ source, streams?, windowDays? }` and writes new normalized rows into `scraper_raw_items` (deduped by `(workspace_id, source, external_id)`) plus `scraper_runs`. If `items_new > 0`, automatically enqueues `RUN_LEAD_SCRAPER_PIPELINE` with a singleton `jobKey`.
  - `RUN_LEAD_SCRAPER_PIPELINE`: picks up `processed = false` items in batches of 5 to 10, runs Stages 1 to 5, writes `scraper_leads` & `scraper_runs`. Immediately exits with zero LLM calls if no unprocessed rows exist.

- **Cron Schedule (`parsedCronItems`, evaluated in UTC)**:

| Source / Stream | Cadence | Cron (UTC) | Payload | Why |
| --- | --- | --- | --- | --- |
| TechCrunch RSS | Every 6 hours | `15 */6 * * *` | `{ source: "techcrunch" }` | Only a handful of funding stories publish per day; tighter polling adds nothing. |
| HN: Seeking Freelancer | Every 12h on days 1 to 7 of month, then 1x/day | `0 1,13 1-7 * *` and `0 13 8-31 * *` | `{ source: "hacker_news", streams: ["seeking_freelancer"] }` | Almost all comments land in the first week after the 1st-of-month thread opens; late replies are rare. |
| HN: Who Is Hiring | Every 12h on days 1 to 7 of month, then 1x/day | `10 1,13 1-7 * *` and `10 13 8-31 * *` | `{ source: "hacker_news", streams: ["who_is_hiring"] }` | Same monthly posting curve; staggered 10 min after freelancer thread. |
| HN: Show HN | Every 6 hours | `30 */6 * * *` | `{ source: "hacker_news", streams: ["show_hn"] }` | Steady flow of new product launches all month. |
| Product Hunt (Daily) | Once daily, early morning US Pacific time | `0 14 * * *` (06:00 PST / 07:00 PDT) | `{ source: "product_hunt", windowDays: 2 }` | Launches are ranked daily; running once after daily rankings settle captures the last 24h cleanly (2-day buffer deduped). |
| Product Hunt (Weekly Backfill) | Once weekly, early morning US Pacific time | `0 15 * * 0` (Sun 07:00 PST / 08:00 PDT) | `{ source: "product_hunt", windowDays: 30 }` | Catches missed launches or late-rising products over a rolling 30-day window without daily re-pulls. |
| Pipeline Safety Sweep | Every 6 hours (plus event-triggered after new items) | `45 */6 * * *` | `{ batchSize: 10 }` | Retries any leftover unprocessed items; short-circuits before any Gemini call if queue is empty. |

- **Rate Limits**:
  - Outbound HTTP fetcher: token bucket per hostname (`1 req/sec`, jitter `200-500ms`), timeout `10s`, max redirects `3`, polite `User-Agent` header.
  - Gemini calls: delegated entirely to `services/queue-service/src/services/llm/openai.ts`, honoring `LLM_RPM_LIMIT` and halting gracefully on `LLM_RPD_LIMIT`. Because collectors only enqueue unseen `external_id`s, recurring polls consume zero Gemini quota when nothing new is published.

---

## 8. ReachPilot-AI App, CRM, and Outreach Integration

### 8.1 Next.js API Routes (`app/src/app/api/scraper/...`)
Follow existing workspace auth/session guards used in `app/src/app/api/crm/...` and `app/src/app/api/campaigns/...`:
1. `GET /api/scraper/leads`:
   - Query params: `tier` (`A,B,C`), `source`, `status`, `funded` (`true|false`), `hasEmail` (`true|false`), `minScore`, `search`, `page`, `limit`.
   - Returns paginated `scraper_leads` sorted by `score DESC, signal_date DESC`.
2. `PATCH /api/scraper/leads/[id]/status`:
   - Allows manual status change (`ready`, `skip`, `new`) and optional manual email/LinkedIn fill-in (important when `linkedin_search_url` helps a user grab an email or mark `ready`).
3. `POST /api/scraper/leads/push-to-campaign`:
   - Input: `{ leadIds: string[], campaignId: string }` (or bulk filter `{ filter, campaignId }`).
   - Validates `campaignId` belongs to the workspace and ensures only leads with `email_status IN ('valid', 'risky')` (for email campaigns) enter `contacts` + `campaign_contacts`.
   - Respects buyer persona mapping (picks campaign's first `buyer_persona` or lets user choose `buyerPersonaName` in modal, since `generateEmailForContact` requires `campaign_contact.buyer_persona`).
   - Inserts/upserts `contacts` (`source = 'scraper'`), `crm_leads` (`lead_source = 'scraper'`), and `campaign_contacts` (`next_action_status = 'generate_email_1'` or queued via existing `enqueueCampaignContacts` flow), then marks `scraper_leads.status = 'queued'`, `campaign_id`, `contact_id`, `crm_lead_id`.
4. `GET /api/scraper/runs` & `POST /api/scraper/runs`:
   - Shows run logs (`scraper_runs`) and allows triggering an on-demand Graphile job (`graphile_worker.add_job('runLeadScraperCollector', ...)` with `triggerType: 'manual'`) so Instant Scrape executes immediately even if scheduled cron is paused (`SCRAPER_ENABLED=false`).

### 8.2 UI Integration (`/scraper-leads`, `/lists`, and `/crm/leads`)
- Add a **"Scraper Leads"** page (`/scraper-leads`, linked from main sidebar) with:
  - **Instant Scrape Controls**: Source selector (`all`, `techcrunch`, `hacker_news`, `product_hunt`), optional pipeline-immediately toggle, and **Instant Scrape Now** button so users can test end-to-end collection + classification immediately without waiting for cron intervals, watching live `scraper_runs` progress.
  - Filters: Tier (`A / B / C`), Source (`Product Hunt`, `TechCrunch`, `Hacker News`), Status (`new`, `ready`, `queued`, `sent`, `replied`, `skip`), Funded only, Valid email only.
  - Row drawer / detail view: Signal source link (`source_url`), `need_summary`, `reason` (editable before push), `buying_signals` chips, score breakdown, `linkedin_search_url` quick-open button, and **Push to Campaign** action.
  - Health header banner fed by `scraper_runs`: last run timestamps per source, 24h leads created, errors count.
- **Feedback Loop (Campaign -> `scraper_leads`)**:
  - When `sendEmail` marks an email sent or `syncReplies` detects a reply for a `contact` with `contacts.source = 'scraper'`, update the matching `scraper_leads` row (`status = 'sent' | 'replied'`, `contacted_at = now()`).

### 8.3 Email & LinkedIn Personalization Integration
- `generateEmailForContact` in `services/queue-service/src/tasks/generateEmails/controller.ts` already passes `lead: contact` into `GenerateEmailOptions`.
- When pushing a `scraper_leads` row to a campaign, store `contacts.intent_reason = scraper_lead.reason` and `contacts.source_post_url = scraper_lead.source_url` (and full breakdown in `crm_leads.custom_fields`) so outreach has the concrete hook without altering existing `contacts` schema constraints.

---

## 9. Dependencies & Environment Variables

### Dependencies
- Uses pure TypeScript HTML/RSS XML helpers in `services/queue-service/src/lead-scraper/lib/html.ts` (zero extra npm dependencies required offline/online).
- **No Redis / BullMQ** required.

### Environment Variables (`.env`, Never Committed)
```bash
PRODUCT_HUNT_TOKEN=              # Product Hunt API v2 Developer / OAuth token
REACHER_API_URL=                 # e.g. http://localhost:8080 (optional if using MillionVerifier)
REACHER_API_KEY=                 # optional Reacher auth header
EMAIL_VERIFIER_PROVIDER=reacher  # "reacher" | "million_verifier"
SCRAPER_ENABLED=false            # safe toggle so scheduled crons are opt-in (manual Instant Scrape still works)
SCRAPER_WORKSPACE_ID=            # default workspace ID for scheduled collection
SCRAPER_MAX_RAW_PER_RUN=100

# Cron schedules (all configurable via env, evaluated in UTC by graphile-worker)
SCRAPER_CRON_TECHCRUNCH="15 */6 * * *"
SCRAPER_CRON_HN_FREELANCER_EARLY="0 1,13 1-7 * *"
SCRAPER_CRON_HN_FREELANCER_LATE="0 13 8-31 * *"
SCRAPER_CRON_HN_HIRING_EARLY="10 1,13 1-7 * *"
SCRAPER_CRON_HN_HIRING_LATE="10 13 8-31 * *"
SCRAPER_CRON_HN_SHOW="30 */6 * * *"
SCRAPER_CRON_PRODUCT_HUNT_DAILY="0 14 * * *"
SCRAPER_CRON_PRODUCT_HUNT_WEEKLY="0 15 * * 0"
SCRAPER_CRON_PIPELINE="45 */6 * * *"
```
Existing vars already used: `DATABASE_URL`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `GEMINI_API_KEY`, `LLM_PROVIDER=gemini`, `GEMINI_MODEL=gemini-2.5-flash`, `MILLION_VERIFIER_API_KEY`.

---

## 10. Gated Implementation Roadmap (10-Day Milestone Plan)

Work in gated phases, verifying tests and linting after each phase before moving on:

- **Phase 1 (Days 1 to 2): Schema, Models, Shared HTTP/Cache Utils**
  - Create migration `add_lead_scraper_tables.sql` (`scraper_raw_items`, `scraper_leads`, `scraper_runs`).
  - Add Zod schemas in `db/src/models/db/scraper.ts` and export from `@reachpilot-ai/db`.
  - Build `lib/http.ts` (`robots.txt` check, 1 req/s domain throttle, retries), `lib/cache.ts`, `lib/domain.ts`, `lib/constants.ts`.
  - **Verification**: Migration runs cleanly, `@reachpilot-ai/db` builds, unit tests for domain extraction and rate limiter.

- **Phase 2 (Days 3 to 4): 3 Isolated Collectors + Fixtures**
  - Implement `productHunt.collector.ts`, `techCrunch.collector.ts`, `hackerNews.collector.ts` returning `RawItem[]`.
  - Add Graphile task `runLeadScraperCollector` + `scraper_runs` logging.
  - **Verification**: Fixture-based Vitest suite with saved GraphQL, RSS/HTML, and Algolia JSON snapshots validating normalization and deterministic pre-filters (`SEEKING WORK` dropped, old posts dropped).

- **Phase 3 (Days 5 to 7): 5-Stage Pipeline + Reacher/MillionVerifier**
  - Implement `classify.ts` (Gemini Flash batched 5 per call via existing LLM wrapper, `CLASSIFIER_PROMPT_VERSION`), `resolveCompany.ts`, `findDecisionMaker.ts`, `findEmail.ts`, `verifyEmail.ts`, `score.ts`, `dedupe.ts`, `publish.ts`.
  - Add Graphile task `runLeadScraperPipeline` + cron schedules in `workers/index.ts` (gated by `SCRAPER_ENABLED`).
  - **Verification**: Unit + integration tests covering scoring rubric, `-30/-20/-15` penalties, Tier A/B/C boundaries, 90-day outreach dedupe against `contacts`/`campaign_contacts`, and mocked Gemini/verifier responses. Tune prompt and rubric against 50 to 100 real collected raw items.

- **Phase 4 (Days 8 to 9): ReachPilot-AI API, UI & Outreach Hookup**
  - Implement `/api/scraper/leads`, `/api/scraper/leads/[id]/status`, `/api/scraper/leads/push-to-campaign`, `/api/scraper/runs`.
  - Build "Scraper Leads" UI view (`app/`) with filters, `reason`/`need_summary` editor, `linkedin_search_url` quick link, run health banner, and "Push to Campaign" modal.
  - Wire `need_summary` and `intent_reason` variables into email generation (`prompts/` + `generateEmails`) and add sent/replied status sync back to `scraper_leads`.
  - **Verification**: Typecheck, lint, API route tests, push-to-campaign dedupe & `buyer_persona` mapping test.

- **Phase 5 (Day 10): Shadow Run, Tuning & Rollout**
  - Run collectors + pipeline in staging (`SCRAPER_ENABLED=true`) for 48 hours without auto-pushing to live campaigns.
  - Measure precision across Tier A/B leads, email verification hit rate (`valid` + `risky`), and Gemini RPD consumption.
  - Promote top 20 to 40 daily Tier A/B leads into a live outreach campaign and monitor reply rate.

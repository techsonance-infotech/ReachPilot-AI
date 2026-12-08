# Audit: LinkedIn Intent Search Campaign (`LINKEDIN_INTENT_SEARCH`)

Date: 2026-11-26
Status: Phase 0 Audit Complete (Ready for Phase 1 approval)
Scope: `db/`, `prompts/`, `services/queue-service/`, `app/`, and integration boundary with external `li-automation` service.

---

## 1. How Campaigns, Types, Config, and Statuses Are Modeled

### 1.1 Database and Zod Schema (`db/`)
Campaigns are stored in `public.campaigns` (`db/supabase/migrations/20240826162336_initial.sql`, altered in subsequent migrations) and modeled in Zod in `db/src/models/db/campaigns.ts` and `db/src/models/db/enums.ts`:

- **Campaign Type (`public.campaign_type` enum)**:
  - Defined in `db/src/models/db/enums.ts` (`campaignType`, lines 156-172), generated into `db/src/types/supabase.ts` (`Database["public"]["Enums"]["campaign_type"]`) and `db/src/types/knex.ts` (`CampaignType`).
  - Current values: `"One click"`, `"Existing leads"`, `"Demo"`, `"Event"`, `"ABM"`, `"Product"`, `"LinkedIn"`, `"LinkedIn Basic Search"`, `"LinkedIn Sales Navigator"`, `"LinkedIn CSV Upload"`, `"LinkedIn Post Engagement"`, `"Trigger-Based"`.
  - LinkedIn type grouping is registered via `LINKEDIN_CAMPAIGN_TYPES` and `isLinkedInCampaignType(type)` in `db/src/models/db/campaigns.ts` (lines 967-977), plus duplicated arrays in `services/queue-service/src/tasks/scheduleCampaignProcessing/database.ts` (`linkedInCampaignTypes`, lines 14-20) and `app/src/server/components/campaigns/controller.ts`.
  - Postgres enum migrations replace the enum by rename/recreate/cast/drop (see `db/supabase/migrations/20250820093250_add_linkedin_post_engagement_campaign_type.sql`).

- **Campaign Status (`public.campaign_status` enum)**:
  - Defined in `db/src/models/db/enums.ts` (`campaignStatus`, lines 20-28): `"Draft"`, `"Planning"`, `"Running"`, `"Paused"`, `"Completed"`, `"Waiting for mailboxes"`.
  - `campaigns.pause_reason` (nullable text) stores pause reasons (`db/src/models/db/campaigns.ts`, line 672).
  - Status transitions in `app/src/server/components/campaigns/router.ts` (`campaign.PUT`, lines 363-473) enforce explicit state checks:
    - `Draft` -> `Draft` | `Planning`
    - `Paused` -> `Paused` | `Running`
    - `Running` -> `Running` | `Paused`
    - Note: `PAUSED_SAFETY` is NOT currently in `campaign_status` and must be added in Phase 1 (both in Postgres enum `campaign_status`, `db/src/models/db/enums.ts`, and `router.ts` resume transition rules).

- **Config / Metadata JSON**:
  - `campaigns.metadata` (`json`, validated by `campaignMetadata` in `db/src/models/db/campaigns.ts`, lines 354-510) holds wizard UI state (`metadata.wizard.steps.*`), runtime trackers (`personaCountTracker`, `organizationQueryCount`, `account_organization_offset`), and LinkedIn workflow ID (`metadata.wizard.steps.linkedinsequence.workflowId`).
  - `campaigns` also has typed columns for schedule and outreach config: `sending_schedule` (`weekday[]`), `recipient_timezone`, `lead_count`, `email_count_per_lead`, `day_count_between_emails`, `enable_email_ramp_up`, `lead_info` (`campaignLeadInfo` JSON).
  - Note: Existing `campaignRow` requires `offer` (4-element tuple), `metadata.wizard` (all step sub-objects), `sending_schedule`, `lead_info`, `unsubscribe_type`. Any new `intent_config` (either as a dedicated JSONB column `intent_config` on `campaigns` or inside `campaigns.metadata`) must preserve compatibility with existing `campaignRow` / `campaignRowLightweight` parsers.

- **UI Type & Step Registration (`app/src/client/`)**:
  - Campaign type cards: `app/src/client/components/campaigns/campaign-list/CampaignTypeList.tsx` (lines 778-888 for LinkedIn types).
  - Wizard step definitions: `app/src/client/components/campaigns/campaign-creation/campaignSteps.ts` (`getCampaignSteps`, `Record<CampaignType, ...>` exhaustive map - adding a new `CampaignType` requires updating this map).
  - Wizard step renderer: `app/src/client/components/campaigns/campaign-creation/CampaignCreation.tsx` (`CampaignCreationRenderer`).

---

## 2. How Leads Enter a Campaign (and the Salesforce Fetch Pattern)

### 2.1 Core Tables and Deduplication
- **`public.contacts`** (`db/src/models/db/contacts.ts`, `db/supabase/migrations/20240826162336_initial.sql` lines 445-483, `20241006154338_just-in-time-emails.sql`):
  - `email` is nullable (altered in `20241006154338_just-in-time-emails.sql`, line 9); `linkedin_url`, `source`, `source_id`, `enriched_at`, `email_status`, `headline`, `country`, `title`, `company_name`, `first_name`, `last_name`, `name` exist.
  - Note: `contacts` does NOT currently have `source_post_id`, `source_post_url`, `intent_reason`, or a per-lead intent lifecycle status column (`FOUND`, `QUALIFIED`, `APPROVED`, `ENRICHED`, `ENGAGED`). Also `contacts.email_status` currently uses `contact_email_status` enum (`verified`, `guessed`, `unavailable`, `bounced`, `pending_manual_fulfillment`, `extrapolated`), which differs from the plan's `FOUND | NOT_FOUND | ERROR` (needs either an intent-specific email status field or enum alignment).
- **`public.campaign_contacts`** (`db/src/models/db/campaignContacts.ts`):
  - Composite PK `(campaign_id, contact_id)`.
  - Stores `next_action_status` (`contact_next_action` enum: `send_email_1..4`, `completed`, `enrich_contact`, `not_fit`, `error`, `unable_to_enrich`), `next_action_at`, `buyer_persona`, `unsubscribed_at`, `error`.
- **`public.crm_leads`** (`db/supabase/migrations/20250701190001_create_crm_tables.sql`, `20250820120000_allow_null_emails_in_crm_leads.sql`):
  - Mirrors leads for CRM UI (`UNIQUE(workspace_id, email)`).

### 2.2 Salesforce Fetch Pattern (to Mirror)
The Salesforce integration follows a clean two-stage pattern:
1. **Sync/Ingest into staging table (`services/sync-service/src/tasks/syncSalesforce/controller.ts`, `syncSalesforce`)**:
   - External source records are fetched and upserted into a dedicated staging table (`salesforce_campaigns`, `salesforce_campaign_members`) with sync logs (`salesforce_sync_logs`).
2. **Campaign Lead Materialization (`services/queue-service/src/tasks/generateCampaignLeads/controller.ts`, `processSalesforceContacts`, lines 1515-1570)**:
   - Checks `getCampaignContactsForCampaign(campaign.id)` count vs source member count to skip already-processed items.
   - Fetches exclusion list via `getExcludedLeads(campaign)` (emails with `Bounced`, `Sent`, `Cancelled` in `exclude_leads_from_campaign_ids`).
   - Maps source rows into `ContactInsert` objects with `source: "salesforce"` and `source_id: contact.id`, inserts into `contacts` via `insertContacts(...)`, and links to the campaign in `campaign_contacts` via `insertCampaignContacts(...)`.
   - For LinkedIn campaigns (`generateCampaignLeads/controller.ts`, lines 860-890 and 893-965), prospects with `linkedin_url` are pushed to the external LinkedIn service via `addContactsToLinkedInCampaign(campaign.id, { prospects })`.

For `LINKEDIN_INTENT_SEARCH`, `intent_posts` and `intent_classifications` serve as the staging/audit layer (analogous to `salesforce_campaign_members`), and qualified/approved posts materialize rows into `contacts` (`source = 'linkedin_intent'`) + `campaign_contacts` + `crm_leads`, then feed into LinkedIn connect/engage and email flows.

---

## 3. How `li-automation` Is Invoked and Browser Acquisition

### 3.1 Architecture Finding: `li-automation` Is an External Microservice
`li-automation` is **not** inside the `ReachPilot-AI` repository. Within `ReachPilot-AI`, it is invoked strictly over HTTP using an `x-api-key` header:
- **`app` server proxy**: `app/src/app/api/linkedin/proxy/[...path]/route.ts` forwards `/api/linkedin/proxy/*` to `config.linkedIn.apiUrl` (`LINKEDIN_API_URL`, e.g., `http://192.168.29.30:3005/api/` in `app/.env.docker`) with header `x-api-key: LINKEDIN_X_API_KEY`.
- **`app` server DB helper**: `app/src/server/components/campaigns/database.ts` (`apiAxios`, lines 103-150) calls `POST v1/campaigns/${campaignId}/resume` (`callCampaignResumeAPI`).
- **`app` client mutations**: `app/src/client/api/mutations/linkedin/index.ts` calls:
  - `POST /v1/campaigns`
  - `POST v1/campaigns/${campaignId}/start`
  - `POST v1/campaigns/leadsearch`
  - `POST v1/campaigns/snleadsearch`
  - `POST v1/campaigns/postengagementsearch`
  - `POST v1/campaigns/${campaignId}/pause`
  - `POST v1/campaigns/${campaignId}/resume`
  - `PATCH v1/campaigns/${linkedInCampaignId}`
  - `DELETE v1/campaigns/${campaignId}`
  - `POST/PUT/DELETE v1/workflows`
  - `DELETE /v1/linkedin/${liEmail}`
- **`queue-service` LinkedIn client**: `services/queue-service/src/services/linked-in/index.ts` (`linkedInApiClient` using `config.linkedInService.URL` = `LINKED_IN_SERVICE_API_URL` and `x-api-key: LINKED_IN_SERVICE_API_KEY`) exposes:
  - `addContactsToLinkedInCampaign(linkedInCampaignId, body)`: `POST /v1/prospects/${linkedInCampaignId}/add` with `{ prospects: [{ linkedInUrl, prospectName, prospectFirstName, prospectLastName, company, location, title }] }`.
  - `getLinkedInCampaign(linkedInCampaignId)`: `GET /v1/campaigns/${linkedInCampaignId}/internal` returning `{ campaign: LinkedInCampaign, prospects: Prospect[] }`.
  - `pauseLinkedInCampaign(linkedInCampaignId)`: `POST /v1/campaigns/${linkedInCampaignId}/pause`.

### 3.2 Browser Automation in `ReachPilot-AI` vs `li-automation`
- **No LinkedIn CDP browser code exists in `ReachPilot-AI`.**
  - `services/queue-service/package.json` already depends on `"playwright": "^1.45.2"`, though no runtime code in `services/queue-service/src/` currently imports `playwright` or calls `chromium.connectOverCDP(...)`.
  - `services/video-service/src/tasks/processCampaignVideo/controller.ts` uses `puppeteer-extra` (`puppeteer.launch(...)`) for video recording only (unrelated to LinkedIn).
- **Gap / Boundary Note**: Because `li-automation` runs out-of-repo at `LINKED_IN_SERVICE_API_URL`, its internal queue job names, internal browser acquisition (whether it launches a browser or attaches over CDP), and internal action logging cannot be verified from `ReachPilot-AI` alone.
  - **Recommended integration**:
    1. Build the new browser attach layer (`chromium.connectOverCDP("http://localhost:9222")` with `BROWSER_NOT_AVAILABLE` on failure, no launch fallback), post search, GetProspect extension fallback, and `ENGAGE_POST` (like/comment) inside `services/queue-service` behind the new `linkedin_action_log` rate limiter and per-account lock.
    2. Hand off approved/engaged leads to the existing LinkedIn connect/message/reply-check/follow-up flow by calling `addContactsToLinkedInCampaign(campaign.id, { prospects })` (`POST /v1/prospects/${linkedInCampaignId}/add`) once a LinkedIn campaign exists on `li-automation` (or confirm whether `li-automation` also needs an endpoint/contract update to respect `linkedin_action_log` / per-account lock and `PAUSED_SAFETY`).

---

## 4. Existing Daily-Limit and Action-Log Mechanisms

There is **no** `linkedin_action_log` table in `db/supabase/migrations/` today. Daily LinkedIn limits are currently tracked in two places:

1. **Per-account counters on `public.linkedin_accounts`**:
   - Columns added in `db/supabase/migrations/20250709055730_add_linkedin_credit_usage_to_accounts.sql` and modeled in `db/src/models/db/linkedin_accounts.ts`:
     - `linkedin_connect_used`, `linkedin_message_used`, `linkedin_interact_used`, `linkedin_follow_used`, `linkedin_leadsearch_used`, `usage_reset_date`.
   - A Postgres `BEFORE INSERT OR UPDATE` trigger (`reset_linkedin_daily_usage` in `20250709055731_create_linkedin_daily_reset_trigger.sql`) resets those counters when `NOW() > usage_reset_date`.
   - Managed in `app/src/server/components/linkedin-accounts/credit-manager.ts` (`getLinkedInAccountCreditUsage`, `updateLinkedInAccountUsage`).
   - Note: `updateLinkedInAccountUsage` overwrites `[fieldName] = amount` rather than using an append-only log, so it cannot enforce per-account locks, track `PROFILE_VIEW`/`COMMENT`/`LIKE` separately, or survive partial retries reliably.
2. **Subscription-level credit caps and campaign lead limits**:
   - Workspace subscription plans define daily LinkedIn credit types in `db/src/models/db/enums.ts` (`creditType`: `linkedin_connects_per_day`, `linkedin_messages_per_day`, `linkedin_interacts_per_day`, `linkedin_follows_per_day`, `linkedin_leadsearch_per_day`).
   - `services/queue-service/src/tasks/scheduleCampaignProcessing/controller.ts` (`getLinkedInDailyLeadLimit`, lines 683-702) caps daily prospect additions for LinkedIn campaigns at `Math.min(100, remainingCampaignLeadCount) - countOfContactsCreatedToday` using `getLinkedInCampaign(campaign.id)`.

**What Phase 1 & Phase 5 must add**: Create `public.linkedin_action_log` (`id`, `account_id`, `campaign_id`, `action_type`, `target_url`, `status`, `idempotency_key`, `metadata`, `created_at`), a central per-account rate limiter querying `linkedin_action_log` for the account's current day window, and a Postgres advisory lock (or DB lease row) keyed by `account_id` to guarantee zero parallel LinkedIn jobs per account.

---

## 5. How Gemini Calls Are Made

After the Gemini migration, LLM calls use LangChain (`@langchain/core`, `@langchain/google-genai`) via a shared factory in `prompts/`:

- **Model Factory (`prompts/src/services/factory.ts`)**:
  - `createChatModel(temperature = 0.7, modelName?)` (lines 62-128): reads `LLM_PROVIDER` (default `"gemini"`), `GEMINI_API_KEY`, and `GEMINI_MODEL` (default `"gemini-3.5-flash-lite"` in code, `"gemini-2.5-flash"` in `render.yaml`). Instantiates `ChatGoogleGenerativeAI` with `maxRetries: 0` (so retries are controlled by the caller).
  - `normalizeMessagesForGemini(messages)` (lines 28-54): merges all `SystemMessage` entries into one leading `SystemMessage` at index 0.
  - `classifyLLMError(error)` (lines 143-201): distinguishes 429 **RPM** (`isRpmLimit`) vs **RPD** (`isRpdLimit`, checking `requestsperday`, `quota_limit_per_day`, `perday`, `daily quota`, `limit: 0`), parses `retryAfterSeconds`, and flags `isAuthOrConfigError` (401/403) and `isSafetyBlocked`.
  - `getNextMidnightLosAngeles()` (lines 207-221): computes quota reset time in `America/Los_Angeles`.
- **Service Wrappers**:
  - **Queue Service**: `services/queue-service/src/services/llm/openai.ts` exports `chat` (`createChatModel`), `withStructuredOutput` (`chat.withStructuredOutput(schema, { name })`), and `call(prompt, llm, data, retryIndex)`.
    - For `provider === "gemini"`, `call` formats messages, runs `normalizeMessagesForGemini`, and invokes `llm.invoke(normalizedMessages)`.
    - Retry policy in `call`: 1 repair retry on `OutputParserException`; up to 2 retries on `isRpmLimit` with `retryAfterSeconds * 1000` or `(retryIndex + 1) * 6000` + jitter; immediate abort on `isRpdLimit`.
  - **App Server**: `app/src/server/services/llm/openai/api.ts` has the same `chat`, `withStructuredOutput`, and `call` structure, plus `deductCredits` (`CreditType.AiResearchCredits`, `1 / 3`) and HTTP error mapping (`ApiError` 429/503).
- **Rate Limits and Key Rotation**:
  - `LLM_RPM_LIMIT` and `LLM_RPD_LIMIT` are parsed into `config.llm` (`app/src/server/config.ts` lines 186-190; `services/queue-service/src/config.ts` lines 128-132), though `call(...)` currently relies on reactive 429 `classifyLLMError` handling rather than proactive RPM/RPD throttling.
  - **No Gemini API key rotation exists**: `factory.ts` reads a single `process.env.GEMINI_API_KEY`. If multi-key rotation or a daily classification cap is required, we can wrap `createChatModel` / classifier calls with a key pool or DB-backed daily classification counter without breaking existing callers.

---

## 6. Queue System and Scheduler (`services/queue-service`)

- **Queue Engine**: `graphile-worker` (`^0.16.6`) configured in `services/queue-service/src/workers/index.ts` (`startGraphileWorker`, lines 48-120):
  - Uses a `pg.Pool` (`max: 5`), `concurrency: 7`, `pollInterval: 1_000`, `noPreparedStatements: true`, and `forceShutdownPlugin` (`src/workers/plugins.ts`).
  - Task wrapper `task({ body }, callback)` in `services/queue-service/src/utils/tasks/index.ts` validates payloads with Zod and attaches a Winston child logger (`taskName`, `taskId`).
- **Job Registry (`services/queue-service/src/models/jobs/index.ts`)**:
  - Enum `JobTypes` currently registers 17 tasks (`scheduleCampaignProcessing`, `generateCampaignLeads`, `enrichCampaignLeads`, `generateCampaignEmails`, `updateCampaignStatus`, `submitVideoBatchJob`, `sendTestEmails`, `addLeadsToExistingCampaign`, `addContactToTriggerCampaign`, `addContactToCampaign`, `processWorkflow`, `scanCompletedContacts`, `processVisitorListWorkflow`, `rotateMailboxEmails`, `launchCampaign`, `linkEmailReply`, `followEmailReply`).
- **Recurring Cron Jobs (`parsedCronItems` in `workers/index.ts`, lines 56-93)**:
  - `scheduleCampaignProcessing`: `config.campaigns.cronScheduleProcessCampaignSequence` (default `*/5 * * * *`, `* * * * *` in `.env.example`), `maxAttempts: 1`, `jobKey: JobTypes.ScheduleCampaignProcessing`.
  - `updateCampaignStatus`: `*/3 * * * *`, `maxAttempts: 1`.
  - `sendTestEmails`: `*/1 * * * *`, `maxAttempts: 1`.
  - `scanCompletedContacts`: `*/5 * * * *`, `maxAttempts: 1`.
- **Enqueueing & Idempotency**:
  - Within `queue-service`: `addJob(identifier, payload, options)` (`workers/index.ts`, lines 133-172) uses `worker.addJob(...)` with `jobKey` deduplication (e.g. `${identifier}-${payload.campaignId}`). Delayed jobs can pass `runAt: Date` in `TaskSpec`.
  - From `app`: `enqueueCampaignLaunch` in `app/src/server/components/campaigns/controller.ts` (lines 2720-2732) inserts Graphile jobs directly via SQL `SELECT graphile_worker.add_job(...)` with `job_key` and `job_key_mode => 'unsafe_dedupe'` when SQS is not configured.
  - Legacy SQS consumers (`linker`, `follower`, `launcher`) still start in `services/queue-service/src/index.ts`, while `queueBridge/task.ts` adapts their handlers to Graphile Worker.

---

## 7. Test Structure and Regression Baseline

### 7.1 Queue Service (`services/queue-service`)
- Runner: **Vitest** (`^3.2.3`, `vitest.config.ts` aliases `@`, `@reachpilot-ai/db`, `@reachpilot-ai/prompts`).
- Existing test files:
  - `__tests__/mailboxStats.test.ts` (pure unit tests for mailbox limits)
  - `__tests__/gemini-prompts.test.ts` (prompt normalization/validation tests)
  - `__tests__/models/message-normalization.test.ts` (Gemini message merging tests)
  - `__tests__/models/llm.test.ts` (legacy LLM model tests)
  - `src/tasks/rotateMailboxEmails/__tests__/controller.test.ts` (controller test importing `@/services/db` -> `@/config`)
  - `__tests__/response-handling/*` (manual `tsx` verification scripts, not Vitest suites)
- **Baseline Run (`cd services/queue-service && npx vitest run`)**:
  - **Passed (3 files, 19 tests)**: `mailboxStats.test.ts` (7), `message-normalization.test.ts` (4), `gemini-prompts.test.ts` (8).
  - **Failed (2 files at load time)**:
    1. `__tests__/models/llm.test.ts`: `re2.node` native binary ABI mismatch (compiled for `NODE_MODULE_VERSION 115` / Node 20, current runtime requires `147`).
    2. `src/tasks/rotateMailboxEmails/__tests__/controller.test.ts`: importing `@/config` throws `AssertionError: GEMINI_API_KEY environment variable is not set` when `.env` is absent.
- **Typecheck (`cd services/queue-service && npm run typecheck`)**: Passes with 0 errors.

### 7.2 Web App (`app`)
- Runner: **Playwright Test** (`@playwright/test` `^1.52.0`, `app/playwright.config.ts`).
- Existing test files: `app/tests/campaign.spec.ts`, `app/tests/campaign.seed.ts`, `app/tests/campaign-cleanup.seed.ts` (end-to-end UI test requiring running Next.js app + DB).
- **Typecheck (`cd app && npm run typecheck`)**: Passes with 0 errors.

---

## 8. Exact Files and Functions to Extend

### 8.1 Database & Shared Models (`db/`)
- **New migration(s)** in `db/supabase/migrations/`:
  - Extend `campaign_type` enum with `'LINKEDIN_INTENT_SEARCH'`.
  - Extend `campaign_status` enum with `'PAUSED_SAFETY'`.
  - Add `intent_config` (`jsonb`) column (or store validated config in `campaigns.intent_config`) and safety metadata (`safety_paused_until`, `safety_pause_reason`) on `campaigns`.
  - Create `intent_posts` table (unique `post_url`, FK `campaign_id`, status `NEW | REJECTED_RULE | CLASSIFIED | QUALIFIED | REJECTED_LLM`, `reject_reason`, `posted_at_raw`, `posted_at_est`, `author_url`, `author_name`, `author_headline`, `found_by_keyword`).
  - Create `intent_classifications` table (unique `post_id` FK to `intent_posts`, `is_buyer`, `is_hiring_employee`, `is_vendor_or_bde`, `stage`, `service_needed`, `decision_maker`, `country`, `confidence`, `reason`, `model`, `prompt_version`, `raw_response`).
  - Create `linkedin_action_log` table (`id`, `account_id`, `campaign_id`, `action_type`, `target_url`, `status`, `idempotency_key`, `error_message`, `created_at`) + index on `(account_id, action_type, created_at)`.
  - Extend `contacts` (or add intent lead columns on `contacts` / `campaign_contacts` with status `FOUND | QUALIFIED | APPROVED | ENRICHED | ENGAGED`): `source_post_id` (FK to `intent_posts`), `source_post_url`, `intent_reason`, `intent_email_status` (`FOUND | NOT_FOUND | ERROR`), `intent_status`, plus global uniqueness/dedupe support on normalized `author_url` (`linkedin_url`) for `source = 'linkedin_intent'`.
- **Schema & type files**:
  - `db/src/models/db/enums.ts`: add `"LINKEDIN_INTENT_SEARCH"` to `campaignType`, `"PAUSED_SAFETY"` to `campaignStatus`, plus new enums (`intentPostStatus`, `intentLeadStatus`, `intentEmailStatus`, `linkedinActionType`).
  - `db/src/models/db/campaigns.ts`: add `intentConfigSchema` and optional `intent_config` field on `campaignRow` / `campaignInsert` / `campaignUpdate`; update `LINKEDIN_CAMPAIGN_TYPES` / `isLinkedInCampaignType` carefully so existing LinkedIn flows are not unintentionally triggered without intent guards.
  - `db/src/models/db/contacts.ts`: add new optional/nullable intent lead fields.
  - New Zod model files in `db/src/models/db/`: `intentPosts.ts`, `intentClassifications.ts`, `linkedinActionLog.ts`, exported via `db/src/index.ts`.
  - Regenerate `db/src/types/supabase.ts` and `db/src/types/knex.ts`.

### 8.2 Prompts (`prompts/`)
- `prompts/src/prompts/linkedin-intent/` (new):
  - Post intent batch classifier prompt (versioned `prompt_version`, strict JSON schema for `is_buyer`, `is_hiring_employee`, `is_vendor_or_bde`, `stage`, `service_needed`, `decision_maker`, `country`, `confidence`, `reason`).
  - Lead personalization prompt (returning `connect_note` < 300 chars, `email_subject`, `email_body` < 90 words with one proof point and one question, optional `comment_text`).
- `prompts/src/index.ts`: export new prompts and Zod schemas.

### 8.3 Queue Service (`services/queue-service/`)
- `services/queue-service/src/models/jobs/index.ts`: add new `JobTypes` (e.g., `IntentOrchestrate`, `IntentSearchPosts`, `IntentClassifyPosts`, `IntentEnrichLead`, `IntentEngagePost`, `IntentConnectLead`, `IntentScheduleEmail`).
- `services/queue-service/src/workers/index.ts`: register new task handlers in `taskList`, add cron schedule for intent orchestrator, and add `jobKey` / per-account queue serialization in `addJob`.
- `services/queue-service/src/tasks/scheduleCampaignProcessing/database.ts` & `controller.ts`: ensure `getRunningLinkedInCampaigns()` does not pull `LINKEDIN_INTENT_SEARCH` into the old `addContactsToLinkedInCampaign` auto-generator loop (keep existing types untouched).
- New modules in `services/queue-service/src/services/linkedin-intent/`:
  - `browser.ts`: Playwright `chromium.connectOverCDP("http://localhost:9222")` attach layer (`getBrowser`), `BROWSER_NOT_AVAILABLE` error, single working tab management, human-like delays/scroll/mouse/typing helpers.
  - `linkedin-selectors.ts`: centralized LinkedIn DOM selectors.
  - `filter-rules.ts` & `constants.ts`: relative 24h time parser and rule-filter lists (headline/text/negative keywords/already-contacted).
  - `post-search.ts`: LinkedIn content search scraper with captcha/checkpoint/login-wall detection.
  - `rate-limiter.ts`: central per-account rate limiter backed by `linkedin_action_log`, per-account lock, week-one warm-up scaling, and kill switch (`PAUSED_SAFETY` + owner alert).
  - `classifier.ts`: batched Gemini classifier via `@/services/llm/openai` (`chat`, `withStructuredOutput`, `call`) with DB caching (`intent_classifications`) and daily classification cap.
  - `getprospect.ts`: GetProspect API client + isolated extension DOM fallback module.
  - `personalizer.ts`: Gemini personalization + length/banned-phrase validator.
- New tasks in `services/queue-service/src/tasks/intent*/`: orchestrator, search, classify, enrich, engage (`ENGAGE_POST`), connect handoff (reusing `addContactsToLinkedInCampaign` or existing connect flow), delayed email scheduling.

### 8.4 Web App API & UI (`app/`)
- **API routes & controllers**:
  - `app/src/server/components/campaigns/router.ts` & `controller.ts` & `database.ts`:
    - `POST /api/campaigns` (or extend `app/src/app/api/campaigns/route.ts` `POST` alongside `/api/campaign/generate`): accept `type = "LINKEDIN_INTENT_SEARCH"` with validated `intent_config`.
    - `GET /api/campaigns/[id]/intent-posts`: return `intent_posts` joined with `intent_classifications`.
    - `GET /api/campaigns/[id]/stats`: stage counts (`found`, `rejected_rule`, `rejected_llm`, `qualified`, `approved`, `enriched`, `engaged`, `connected`, `replied`).
    - `POST /api/campaigns/[id]/pause` and `POST /api/campaigns/[id]/resume` (plus `PAUSED_SAFETY` handling in `campaign.PUT`).
    - `POST /api/leads/[id]/approve` and `POST /api/leads/[id]/reject` (with optional `reason` logged for prompt/rule tuning).
- **UI**:
  - `app/src/client/components/campaigns/campaign-list/CampaignTypeList.tsx`: add card for `LINKEDIN_INTENT_SEARCH`.
  - `app/src/client/components/campaigns/campaign-creation/campaignSteps.ts` & `CampaignCreation.tsx`: add creation/config form for keywords, negative keywords, target countries, services, caps, session windows, timezone, rest days, `dry_run`, and `auto_approve`.
  - Campaign detail / review UI: lead review table (post snippet, author headline, reason, confidence, Approve/Reject, bulk actions), funnel stats bar, and `PAUSED_SAFETY` banner showing reason and resume timestamp.

---

## 9. Open Questions / Items to Confirm Before Phase 2

1. **External `li-automation` boundary**: `li-automation` is an external service (`LINKEDIN_API_URL`). Can you share or confirm how `li-automation` attaches to Chrome (CDP vs fresh launch), what language/repo it is in, and whether `POST /v1/prospects/:id/add` can accept a pre-generated `connect_note` / `message` per prospect (or if `ENGAGE_POST` + connect should invoke `li-automation` vs run via the attached CDP browser in `queue-service`)?
2. **GetProspect plan**: Does your GetProspect plan include API access (`GETPROSPECT_API_KEY`), or should Phase 4 prioritize the Chrome extension DOM fallback?
3. **LinkedIn account & initial campaign defaults**: Which `linkedin_accounts` record will run first, its account age/activity level (for week-one 50% warm-up caps), initial keyword list, target countries, and TechSonance portfolio proof points per service (`app`, `web`, `ai`, `automation`)?
4. **Notification channel**: For `PAUSED_SAFETY` kill-switch alerts, should we reuse the existing Mailgun campaign notification email (`sendCampaignPausedNotification` in `app/src/server/services/notifications/campaign-notifications.ts`), or also post to Slack/alert-service?

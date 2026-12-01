# li-automation Endpoint Contracts for `LINKEDIN_INTENT_SEARCH`

Date: 2026-11-26
Status: Phase 1 Design Contract

## 1. Boundary & Responsibilities

- **`queue-service`** owns:
  - Scheduling inside `session_windows` and skipping `rest_days`.
  - Pre-flight rate-limit and per-account lock checks against `linkedin_action_log` + `linkedin_accounts`.
  - Calling `li-automation` over HTTP (`LINKED_IN_SERVICE_API_URL`, header `x-api-key: LINKED_IN_SERVICE_API_KEY`).
  - Rule filtering, Gemini classification, lead creation, personalization, delayed email scheduling, and kill-switch campaign pausing (`status = 'Paused'`, `pause_reason`, `safety_paused_until`, `sendCampaignPausedNotification`).
- **`li-automation`** owns:
  - Attaching to the already-open Chrome session over CDP (`http://localhost:9222`, dedicated `--user-data-dir`, NEVER launching a fresh browser).
  - Returning structured `BROWSER_NOT_AVAILABLE` or `SAFETY_CHALLENGE` errors immediately if CDP attach fails or if captcha/checkpoint/login wall/unusual activity text appears.
  - Executing human-like delays (3-15s), uneven scrolling, variable typing, curved mouse moves, and single working tab discipline.
  - Writing an entry to `public.linkedin_action_log` for **every** LinkedIn action performed (`SEARCH`, `PROFILE_VIEW`, `LIKE`, `COMMENT`, `CONNECT`, `MESSAGE`), keyed by `idempotency_key`.

---

## 2. Shared Request & Error Conventions

All requests from `queue-service` include:
- Header: `x-api-key: <LINKED_IN_SERVICE_API_KEY>`
- Header: `Content-Type: application/json`

### Standard Error Payloads

**1) Browser Attach Failure (`503 Service Unavailable`)**
```json
{
  "error_code": "BROWSER_NOT_AVAILABLE",
  "message": "Failed to connect to Chrome CDP at http://localhost:9222",
  "account_id": "uuid",
  "retryable": false
}
```

**2) Safety Challenge / Kill-Switch Trigger (`423 Locked` or `403 Forbidden`)**
Triggered on captcha, checkpoint, `/checkpoint/`, login wall, or "unusual activity" / account restriction text.
```json
{
  "error_code": "SAFETY_CHALLENGE",
  "challenge_type": "captcha | checkpoint | login_wall | unusual_activity | restricted",
  "message": "Detected LinkedIn security checkpoint on page",
  "account_id": "uuid",
  "detected_url": "https://www.linkedin.com/checkpoint/...",
  "pause_hours": 48
}
```
On receiving `SAFETY_CHALLENGE`, `queue-service` sets `campaigns.status = 'Paused'`, `campaigns.pause_reason = 'SAFETY_CHALLENGE: ...'`, `campaigns.safety_paused_until = now() + 48..72h`, pauses all active jobs for that `account_id`, logs `BLOCKED_SAFETY` in `linkedin_action_log`, and calls `sendCampaignPausedNotification`.

**3) Idempotent Replay (`200 OK`)**
If `idempotency_key` already exists in `linkedin_action_log` with `status = 'SUCCESS'`, `li-automation` MUST NOT repeat the browser action and should return `{ "idempotent_replay": true, ... }` with the stored result.

---

## 3. New Endpoints on `li-automation`

### 3.1 `POST /v1/intent/search-posts`
Searches LinkedIn posts from the last 24 hours for a single keyword using the attached CDP browser.

**Request:**
```json
{
  "account_id": "uuid",
  "campaign_id": "uuid",
  "keyword": "looking for app developer",
  "scroll_count": 3,
  "idempotency_key": "intent-search:<campaign_id>:<keyword_hash>:<window_bucket>",
  "dry_run": false
}
```

**Behavior in `li-automation`:**
1. Attach to Chrome via `chromium.connectOverCDP("http://localhost:9222")`; fail with `BROWSER_NOT_AVAILABLE` if unreachable (no browser launch fallback).
2. Navigate to `https://www.linkedin.com/search/results/content/?keywords=<encoded>&datePosted=%22past-24h%22&sortBy=%22date_posted%22`.
3. Check for captcha/checkpoint/login wall; abort with `SAFETY_CHALLENGE` if detected.
4. Scroll 2 to 4 times with uneven pauses, expand `"see more"` buttons, and extract post fields using centralized `linkedin-selectors`.
5. Insert row into `linkedin_action_log` (`action_type = 'SEARCH'`, `target_url = search_url`, `status = 'SUCCESS' | 'FAILED' | 'DRY_RUN'`, `idempotency_key`).

**Response (`200 OK`):**
```json
{
  "account_id": "uuid",
  "keyword": "looking for app developer",
  "search_url": "https://www.linkedin.com/search/results/content/...",
  "posts": [
    {
      "post_url": "https://www.linkedin.com/feed/update/urn:li:activity:123456/",
      "post_urn": "urn:li:activity:123456",
      "post_text": "Full expanded post content...",
      "posted_at_raw": "3h",
      "author_url": "https://www.linkedin.com/in/founder-handle/",
      "author_name": "Jane Doe",
      "author_headline": "Founder at Stealth AI"
    }
  ]
}
```

---

### 3.2 `POST /v1/intent/getprospect-email`
Reads lead email from the GetProspect Chrome extension panel on the prospect's LinkedIn profile (called only when GetProspect API returns no email and `dry_run === false`).

**Request:**
```json
{
  "account_id": "uuid",
  "campaign_id": "uuid",
  "author_url": "https://www.linkedin.com/in/founder-handle/",
  "idempotency_key": "intent-profile:<campaign_id>:<contact_id>"
}
```

**Behavior in `li-automation`:**
1. Attach over CDP and check for safety challenges.
2. Open `author_url` with human-like delay and read email from the GetProspect extension DOM module (isolated in one selector module).
3. Insert row into `linkedin_action_log` (`action_type = 'PROFILE_VIEW'`, `target_url = author_url`, `status`, `idempotency_key`).

**Response (`200 OK`):**
```json
{
  "author_url": "https://www.linkedin.com/in/founder-handle/",
  "email": "jane@startup.io",
  "email_status": "FOUND"
}
```
(`email` is `null` and `email_status` is `"NOT_FOUND"` if unavailable; never treats missing email as an error.)

---

### 3.3 `POST /v1/intent/engage-post`
Performs post-level engagement (`LIKE` and optional `COMMENT`) prior to the delayed connection request.

**Request:**
```json
{
  "account_id": "uuid",
  "campaign_id": "uuid",
  "post_url": "https://www.linkedin.com/feed/update/urn:li:activity:123456/",
  "do_like": true,
  "comment_text": "One or two genuine sentences referencing the post.",
  "idempotency_key_like": "intent-like:<campaign_id>:<post_id>",
  "idempotency_key_comment": "intent-comment:<campaign_id>:<post_id>"
}
```

**Behavior in `li-automation`:**
1. Attach over CDP, navigate to `post_url`, check for safety challenges.
2. If `do_like`, click Like with human-like mouse movement and delay; log `LIKE` in `linkedin_action_log`.
3. If `comment_text` is non-empty, type with variable speed and rare corrections, submit comment; log `COMMENT` in `linkedin_action_log`.

**Response (`200 OK`):**
```json
{
  "post_url": "https://www.linkedin.com/feed/update/urn:li:activity:123456/",
  "liked": true,
  "commented": true
}
```

---

## 4. Existing Endpoint Extension for Handoff

### `POST /v1/prospects/:linkedInCampaignId/add` (Existing)
Used by `queue-service` (`addContactsToLinkedInCampaign`) to push `APPROVED` / `ENGAGED` leads into the existing connect, message, reply-check, and follow-up flow.

**Proposed Optional Extension per Prospect:**
```json
{
  "prospects": [
    {
      "linkedInUrl": "https://www.linkedin.com/in/founder-handle/",
      "prospectName": "Jane Doe",
      "prospectFirstName": "Jane",
      "prospectLastName": "Doe",
      "company": "Stealth AI",
      "location": "US",
      "title": "Founder",
      "customFields": {
        "source": "linkedin_intent",
        "connect_note": "Personalized <300 char note referencing the post",
        "source_post_url": "https://www.linkedin.com/feed/update/urn:li:activity:123456/"
      }
    }
  ]
}
```
When `li-automation` executes `CONNECT` or `MESSAGE` for any prospect, it must also insert a row into `public.linkedin_action_log` (`action_type = 'CONNECT' | 'MESSAGE'`, `account_id`, `target_url`, `status`, `idempotency_key`) so the central rate limiter remains accurate across all LinkedIn flows.

import { describe, expect, it } from "vitest";
import {
    campaignStatus,
    campaignType,
    contactEmailStatus,
    contactInsert,
    intentClassificationInsert,
    intentConfigSchema,
    intentEmailStatus,
    intentLeadStatus,
    intentPostInsert,
    intentPostStatus,
    isIntentCampaign,
    isLinkedInCampaignType,
    linkedinActionLogInsert,
    linkedinActionStatus,
    linkedinActionType,
} from "@reachpilot-ai/db";

describe("Phase 1: LINKEDIN_INTENT_SEARCH foundation", () => {
    it("registers LINKEDIN_INTENT_SEARCH separately from LINKEDIN_CAMPAIGN_TYPES", () => {
        expect(campaignType.Values.LINKEDIN_INTENT_SEARCH).toBe(
            "LINKEDIN_INTENT_SEARCH",
        );
        expect(isIntentCampaign(campaignType.Values.LINKEDIN_INTENT_SEARCH)).toBe(
            true,
        );
        expect(
            isLinkedInCampaignType(campaignType.Values.LINKEDIN_INTENT_SEARCH),
        ).toBe(false);

        expect(isIntentCampaign(campaignType.Values.LinkedIn)).toBe(false);
        expect(isLinkedInCampaignType(campaignType.Values.LinkedIn)).toBe(true);
        expect(
            isLinkedInCampaignType(
                campaignType.Values["LinkedIn Basic Search"],
            ),
        ).toBe(true);
    });

    it("does not add PAUSED_SAFETY to campaignStatus enum", () => {
        expect(campaignStatus.options).not.toContain("PAUSED_SAFETY");
        expect(campaignStatus.Values.Paused).toBe("Paused");
    });

    it("keeps contactEmailStatus unchanged and separates intentEmailStatus", () => {
        expect(contactEmailStatus.options).toEqual([
            "verified",
            "guessed",
            "unavailable",
            "bounced",
            "pending_manual_fulfillment",
            "extrapolated",
        ]);
        expect(intentEmailStatus.options).toEqual([
            "FOUND",
            "NOT_FOUND",
            "ERROR",
        ]);
        expect(intentLeadStatus.options).toEqual([
            "FOUND",
            "QUALIFIED",
            "APPROVED",
            "ENRICHED",
            "ENGAGED",
        ]);
    });

    it("applies safe defaults and validates intentConfigSchema", () => {
        const parsed = intentConfigSchema.parse({
            keywords: ["looking for app developer", "need MVP developer"],
        });

        expect(parsed.max_post_age_hours).toBe(24);
        expect(parsed.negative_keywords).toEqual([
            "hiring",
            "we are hiring",
            "vacancy",
        ]);
        expect(parsed.target_countries).toEqual(["US", "UK", "DE", "AE"]);
        expect(parsed.services).toEqual(["app", "web", "ai", "automation"]);
        expect(parsed.allowed_stages).toEqual(["idea", "pre-dev", "mvp"]);
        expect(parsed.min_confidence).toBe(75);
        expect(parsed.daily_search_cap).toBe(10);
        expect(parsed.daily_profile_view_cap).toBe(20);
        expect(parsed.daily_connect_cap).toBe(15);
        expect(parsed.daily_comment_cap).toBe(10);
        expect(parsed.daily_like_cap).toBe(20);
        expect(parsed.session_windows).toEqual([
            "10:00-11:00",
            "15:00-16:00",
        ]);
        expect(parsed.timezone).toBe("Asia/Kolkata");
        expect(parsed.rest_days).toEqual(["SUN"]);
        expect(parsed.auto_approve).toBe(false);
        expect(parsed.email_enabled).toBe(true);
        expect(parsed.email_delay_hours).toEqual([24, 48]);
        expect(parsed.engage_probability).toBe(0.3);
        expect(parsed.dry_run).toBe(true);
    });

    it("rejects invalid intentConfigSchema inputs", () => {
        expect(
            intentConfigSchema.safeParse({ keywords: [] }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                max_post_age_hours: 48,
            }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                session_windows: ["15:00-10:00"],
            }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                session_windows: ["invalid"],
            }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                email_delay_hours: [48, 24],
            }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                engage_probability: 1.5,
            }).success,
        ).toBe(false);

        expect(
            intentConfigSchema.safeParse({
                keywords: ["mvp"],
                rest_days: ["MON", "TUE", "WED", "THU", "FRI", "SAT", "SUN"],
            }).success,
        ).toBe(false);
    });

    it("validates intent_posts, intent_classifications, linkedin_action_log, and contact intent fields", () => {
        const post = intentPostInsert.parse({
            campaign_id: "11111111-1111-4111-8111-111111111111",
            post_url: "https://www.linkedin.com/feed/update/urn:li:activity:1/",
            post_text: "Looking for an AI MVP agency",
            posted_at_raw: "3h",
            posted_at_est: new Date().toISOString(),
            author_url: "https://www.linkedin.com/in/founder-1/",
            found_by_keyword: "MVP agency",
            status: intentPostStatus.Values.NEW,
        });
        expect(post.status).toBe("NEW");

        const classification = intentClassificationInsert.parse({
            post_id: "22222222-2222-4222-8222-222222222222",
            is_buyer: true,
            is_hiring_employee: false,
            is_vendor_or_bde: false,
            stage: "mvp",
            service_needed: "ai",
            decision_maker: true,
            country: "US",
            confidence: 88,
            reason: "Founder seeking external AI MVP agency",
            model: "gemini-2.5-flash",
            prompt_version: "v1",
        });
        expect(classification.confidence).toBe(88);

        const action = linkedinActionLogInsert.parse({
            account_id: "33333333-3333-4333-8333-333333333333",
            campaign_id: "11111111-1111-4111-8111-111111111111",
            action_type: linkedinActionType.Values.SEARCH,
            target_url: "https://www.linkedin.com/search/results/content/",
            status: linkedinActionStatus.Values.DRY_RUN,
            idempotency_key: "intent-search:1:kw:window",
        });
        expect(action.status).toBe("DRY_RUN");

        const lead = contactInsert.parse({
            linkedin_url: "https://www.linkedin.com/in/founder-1/",
            source: "linkedin_intent",
            source_post_id: "22222222-2222-4222-8222-222222222222",
            source_post_url:
                "https://www.linkedin.com/feed/update/urn:li:activity:1/",
            intent_reason: "Founder seeking external AI MVP agency",
            intent_email_status: intentEmailStatus.Values.NOT_FOUND,
            intent_status: intentLeadStatus.Values.QUALIFIED,
        });
        expect(lead.intent_status).toBe("QUALIFIED");
    });
});

import { describe, expect, it, vi } from "vitest";
import type { ScraperRawItemRow } from "@reachpilot-ai/db";

vi.mock("@/config", () => ({
    default: {
        db: { URL: "postgres://localhost:5432/test" },
        winston: { LOG_LEVEL: "info" },
        supabase: {
            URL: "https://example.supabase.co",
            SERVICE_ROLE_KEY: "test",
        },
        env: { PROD: false, DEV: true, NODE_ENV: "test" },
        gemini: { MODEL: "gemini-2.5-flash" },
        millionVerifier: { API_KEY: "" },
        scraper: {
            enabled: false,
            workspaceId: "",
            maxRawPerRun: 100,
            productHuntToken: "",
            reacherApiUrl: "",
            reacherApiKey: "",
            reacherProxy: null,
            emailVerifierProvider: "reacher",
            crons: {
                techCrunch: "15 */6 * * *",
                hnFreelancerEarly: "0 1,13 1-7 * *",
                hnFreelancerLate: "0 13 8-31 * *",
                hnHiringEarly: "10 1,13 1-7 * *",
                hnHiringLate: "10 13 8-31 * *",
                hnShow: "30 */6 * * *",
                productHuntDaily: "0 14 * * *",
                productHuntWeekly: "0 15 * * 0",
                pipeline: "45 */6 * * *",
            },
        },
    },
}));

import { normalizeProductHuntPosts } from "../collectors/productHunt.collector";
import { isEligibleTechCrunchRssItem } from "../collectors/techCrunch.collector";
import {
    isEligibleWhoIsHiringComment,
    isSeekingFreelancerComment,
} from "../collectors/hackerNews.collector";
import {
    extractApexDomain,
    isBlockedScrapeUrl,
    isUsableCompanyDomain,
} from "../lib/domain";
import { extractPageSignals, parseRssXml } from "../lib/html";
import { buildDedupeKey } from "../pipeline/dedupe";
import { generateEmailPatterns } from "../pipeline/findEmail";
import {
    clearReverseEnrichCache,
    md5Email,
    reverseEnrichEmail,
} from "../pipeline/reverseEnrichEmail";
import { scoreLead } from "../pipeline/score";
import { verifyBestEmail } from "../pipeline/verifyEmail";
import type { ClassifiedItem } from "../pipeline/classify";
import type { ResolvedCompany } from "../pipeline/resolveCompany";
import { buildScraperCronItems } from "../../workers/scraperCrons";

function makeRawItem(
    overrides: Partial<ScraperRawItemRow> = {},
): ScraperRawItemRow {
    return {
        id: "11111111-1111-1111-1111-111111111111",
        workspace_id: "22222222-2222-2222-2222-222222222222",
        source: "hacker_news",
        source_url: "https://news.ycombinator.com/item?id=123",
        external_id: "hn_seeking_freelancer_123",
        title: "SEEKING FREELANCER - Build AI workflow MVP",
        text: "We just raised pre-seed and need a contractor to build our web app.",
        meta: {},
        posted_at: new Date().toISOString(),
        processed: false,
        processing_error: null,
        prompt_version: null,
        created_at: new Date().toISOString(),
        ...overrides,
    };
}

function makeClassified(
    overrides: Partial<ClassifiedItem> = {},
): ClassifiedItem {
    return {
        external_id: "hn_seeking_freelancer_123",
        is_buyer: true,
        reject_reason: null,
        company_name: "Acme AI",
        company_domain_hint: "acme.ai",
        founder_names: ["Jane Doe"],
        buying_signals: ["small_company_concrete_need"],
        need_summary: "Needs an engineer to ship an AI workflow MVP.",
        reason: "Noticed your Hacker News post looking for MVP build help.",
        service_match: "MVP",
        funding_round: null,
        funding_amount: null,
        funding_amount_usd: null,
        country: "US",
        confidence: 0.9,
        ...overrides,
    };
}

function makeCompany(
    overrides: Partial<ResolvedCompany> = {},
): ResolvedCompany {
    return {
        domain: "acme.ai",
        websiteUrl: "https://acme.ai",
        hasMx: true,
        publicEmails: [],
        linkedinUrls: [],
        githubUrls: [],
        teamPageText: "",
        hiringSignalsFound: false,
        largeTeamLikely: false,
        ...overrides,
    };
}

describe("Buying-Signal Lead Scraper", () => {
    it("builds env-configurable Graphile Worker cron schedules", () => {
        const items = buildScraperCronItems({
            techCrunch: "0 */12 * * *",
            hnFreelancerEarly: "0 2 1-5 * *",
            hnFreelancerLate: "0 2 6-31 * *",
            hnHiringEarly: "15 2 1-5 * *",
            hnHiringLate: "15 2 6-31 * *",
            hnShow: "30 */8 * * *",
            productHuntDaily: "0 15 * * *",
            productHuntWeekly: "0 16 * * 1",
            pipeline: "0 */4 * * *",
        });

        expect(items).toHaveLength(9);
        expect(
            items.find((i) => i.identifier === "scraper_techcrunch")?.match,
        ).toBe("0 */12 * * *");
        expect(
            items.find((i) => i.identifier === "scraper_hn_freelancer_early")
                ?.match,
        ).toBe("0 2 1-5 * *");
        expect(
            items.find((i) => i.identifier === "scraper_product_hunt_weekly")
                ?.payload,
        ).toMatchObject({ source: "product_hunt", windowDays: 30 });
        expect(
            items.find((i) => i.identifier === "scraper_pipeline_sweep")?.match,
        ).toBe("0 */4 * * *");
    });

    it("refuses LinkedIn URLs and filters free/platform domains", () => {
        expect(isBlockedScrapeUrl("https://www.linkedin.com/in/someone")).toBe(
            true,
        );
        expect(isBlockedScrapeUrl("https://acme.ai/about")).toBe(false);
        expect(extractApexDomain("https://blog.acme.co.uk/team")).toBe(
            "acme.co.uk",
        );
        expect(isUsableCompanyDomain("https://github.com/acme")).toBe(false);
        expect(isUsableCompanyDomain("https://acme.ai")).toBe(true);
    });

    it("parses RSS XML and extracts page emails and links", () => {
        const rss = `
        <rss><channel>
            <item>
                <title>Acme AI raises $2.5M seed round</title>
                <link>https://techcrunch.com/2026/01/acme-seed/</link>
                <guid>tc-1</guid>
                <pubDate>Mon, 01 Dec 2026 08:00:00 GMT</pubDate>
                <description><![CDATA[<p>Acme raised $2.5M led by Seed Fund.</p>]]></description>
            </item>
        </channel></rss>`;

        const parsed = parseRssXml(rss);
        expect(parsed).toHaveLength(1);
        expect(isEligibleTechCrunchRssItem(parsed[0])).toBe(true);

        const signals = extractPageSignals(
            `<html><head><title>Acme</title></head><body>
             <a href="mailto:founders@acme.ai">Email</a>
             <a href="/about">About</a>
             <a href="https://linkedin.com/company/acme-ai">LI</a>
             </body></html>`,
            "https://acme.ai",
        );
        expect(signals.emails).toContain("founders@acme.ai");
        expect(signals.internalLinks).toContain("https://acme.ai/about");
        expect(signals.linkedinUrls).toContain(
            "https://linkedin.com/company/acme-ai",
        );
    });

    it("filters HN comments correctly and normalizes Product Hunt posts", () => {
        expect(
            isSeekingFreelancerComment(
                "SEEKING FREELANCER - Remote US startup building AI MVP",
            ),
        ).toBe(true);
        expect(
            isSeekingFreelancerComment(
                "SEEKING WORK | Full-stack React/Node dev available immediately",
            ),
        ).toBe(false);
        expect(
            isEligibleWhoIsHiringComment(
                "Small seed startup looking for a founding engineer on contract for AI agent MVP",
            ),
        ).toBe(true);

        const ph = normalizeProductHuntPosts([
            {
                id: "10",
                slug: "acme-agent",
                name: "Acme Agent",
                tagline: "AI ops automation",
                url: "https://www.producthunt.com/posts/acme-agent",
                website: "https://acme.ai",
                votesCount: 120,
                createdAt: "2026-12-01T00:00:00Z",
                topics: { edges: [{ node: { name: "AI" } }] },
                makers: [{ name: "Jane Doe", username: "janedoe" }],
            },
            {
                id: "11",
                slug: "bigco",
                name: "BigCo",
                tagline: "Enterprise tool",
                url: "https://www.producthunt.com/posts/bigco",
                website: "https://microsoft.com",
                votesCount: 500,
                createdAt: "2026-12-01T00:00:00Z",
                topics: { edges: [{ node: { name: "AI" } }] },
                makers: [],
            },
        ]);
        expect(ph).toHaveLength(1);
        expect(ph[0].external_id).toBe("ph_10");
    });

    it("scores buying signals, penalties, and tiers accurately", () => {
        const tierA = scoreLead({
            rawItem: makeRawItem({
                meta: { thread_type: "seeking_freelancer" },
            }),
            classified: makeClassified({
                buying_signals: [
                    "explicit_freelancer_need",
                    "small_company_concrete_need",
                    "non_tech_solo_founder",
                ],
                confidence: 0.92,
            }),
            company: makeCompany(),
            emailStatus: "valid",
        });

        expect(tierA.score).toBe(75);
        expect(tierA.tier).toBe("A");

        const penalized = scoreLead({
            rawItem: makeRawItem({
                source: "techcrunch",
                posted_at: new Date(
                    Date.now() - 45 * 24 * 60 * 60 * 1000,
                ).toISOString(),
            }),
            classified: makeClassified({
                buying_signals: ["large_team", "unclear_need"],
                confidence: 0.66,
            }),
            company: makeCompany({ largeTeamLikely: true }),
            emailStatus: "none",
        });

        expect(penalized.score).toBe(0);
        expect(penalized.tier).toBe("C");
    });

    it("generates domain email patterns and stable dedupe keys", () => {
        const patterns = generateEmailPatterns("Jane", "Doe", "acme.ai");
        expect(patterns).toEqual([
            "jane@acme.ai",
            "jane.doe@acme.ai",
            "jdoe@acme.ai",
            "janed@acme.ai",
            "founders@acme.ai",
            "hello@acme.ai",
        ]);

        expect(
            buildDedupeKey({
                domain: "Acme.ai",
                email: "Jane@Acme.AI",
                lastName: "Doe",
            }),
        ).toBe("de:acme.ai:jane@acme.ai");
        expect(
            buildDedupeKey({
                domain: "Acme.ai",
                email: null,
                lastName: "Doe",
            }),
        ).toBe("dl:acme.ai:doe");
    });

    it("falls back safely when no verifier is configured", async () => {
        const axios = (await import("axios")).default;
        const getSpy = vi.spyOn(axios, "get").mockResolvedValue({
            status: 404,
            data: {},
        } as never);
        clearReverseEnrichCache();

        const directResult = await verifyBestEmail([
            { email: "founders@acme.ai", source: "public_page" },
            { email: "jane@acme.ai", source: "pattern" },
        ]);
        expect(directResult).toEqual({
            email: "founders@acme.ai",
            emailStatus: "risky",
        });

        const patternOnlyResult = await verifyBestEmail([
            { email: "jane@acme.ai", source: "pattern" },
        ]);
        expect(patternOnlyResult).toEqual({
            email: null,
            emailStatus: "none",
        });

        getSpy.mockRestore();
    });

    it("enriches profile details and confirms email patterns via Gravatar reverse lookup", async () => {
        const axios = (await import("axios")).default;
        clearReverseEnrichCache();
        const trimmedHash = md5Email(" Jane@Acme.AI ");
        expect(trimmedHash).toBe(md5Email("jane@acme.ai"));
        expect(trimmedHash).toHaveLength(32);

        const getSpy = vi.spyOn(axios, "get").mockImplementation(async (url) => {
            if (String(url).includes("gravatar.com")) {
                return {
                    status: 200,
                    data: {
                        entry: [
                            {
                                displayName: "Jane Doe",
                                name: { formatted: "Jane Doe" },
                                aboutMe: "Founder at Acme AI",
                                profileUrl: "https://gravatar.com/janedoe",
                            },
                        ],
                    },
                } as never;
            }
            return { status: 404, data: {} } as never;
        });

        const enriched = await reverseEnrichEmail("jane@acme.ai");
        expect(enriched).toEqual({
            matched: true,
            source: "gravatar",
            fullName: "Jane Doe",
            bio: "Founder at Acme AI",
            profileUrl: "https://gravatar.com/janedoe",
        });

        const verified = await verifyBestEmail([
            { email: "jane@acme.ai", source: "pattern" },
        ]);
        expect(verified).toEqual({
            email: "jane@acme.ai",
            emailStatus: "risky",
        });

        getSpy.mockRestore();
    });
});

import type { ScraperRawItemRow } from "@reachpilot-ai/db";
import {
    domainFromEmail,
    extractApexDomain,
    extractCandidateUrls,
    hasMxRecords,
    isFreeEmailDomain,
    isUsableCompanyDomain,
} from "../lib/domain";
import { extractPageSignals } from "../lib/html";
import { fetchPoliteText } from "../lib/http";
import type { ClassifiedItem } from "./classify";

export interface ResolvedCompany {
    domain: string | null;
    websiteUrl: string | null;
    hasMx: boolean;
    publicEmails: string[];
    linkedinUrls: string[];
    githubUrls: string[];
    teamPageText: string;
    hiringSignalsFound: boolean;
    largeTeamLikely: boolean;
}

const TEAM_OR_ABOUT_PATHS = ["/about", "/team", "/company", "/careers", "/jobs", "/contact"];

function pickCandidateUrls(
    rawItem: ScraperRawItemRow,
    classified: ClassifiedItem,
): string[] {
    const candidates: string[] = [];
    const meta = (rawItem.meta || {}) as Record<string, unknown>;

    if (classified.company_domain_hint) {
        const hint = classified.company_domain_hint.startsWith("http")
            ? classified.company_domain_hint
            : `https://${classified.company_domain_hint}`;
        candidates.push(hint);
    }

    if (typeof meta.website === "string" && meta.website) {
        candidates.push(meta.website);
    }
    if (typeof meta.project_url === "string" && meta.project_url) {
        candidates.push(meta.project_url);
    }

    if (Array.isArray(meta.makers)) {
        for (const maker of meta.makers) {
            if (
                maker &&
                typeof maker === "object" &&
                typeof (maker as { websiteUrl?: unknown }).websiteUrl === "string"
            ) {
                candidates.push((maker as { websiteUrl: string }).websiteUrl);
            }
        }
    }

    for (const url of extractCandidateUrls(rawItem.text)) {
        candidates.push(url);
    }

    return candidates;
}

export async function resolveCompany(
    rawItem: ScraperRawItemRow,
    classified: ClassifiedItem,
): Promise<ResolvedCompany> {
    const emailMatches =
        rawItem.text.match(/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/g) || [];
    const directEmails = emailMatches.map((e) => e.toLowerCase());

    let resolvedDomain: string | null = null;
    let resolvedWebsiteUrl: string | null = null;

    for (const candidateUrl of pickCandidateUrls(rawItem, classified)) {
        const apex = extractApexDomain(candidateUrl);
        if (apex && isUsableCompanyDomain(apex)) {
            resolvedDomain = apex;
            resolvedWebsiteUrl = `https://${apex}`;
            break;
        }
    }

    if (!resolvedDomain) {
        for (const email of directEmails) {
            const emailDomain = domainFromEmail(email);
            if (
                emailDomain &&
                !isFreeEmailDomain(emailDomain) &&
                isUsableCompanyDomain(emailDomain)
            ) {
                resolvedDomain = emailDomain;
                resolvedWebsiteUrl = `https://${emailDomain}`;
                break;
            }
        }
    }

    if (!resolvedDomain || !resolvedWebsiteUrl) {
        return {
            domain: null,
            websiteUrl: null,
            hasMx: false,
            publicEmails: directEmails,
            linkedinUrls: [],
            githubUrls: [],
            teamPageText: "",
            hiringSignalsFound: false,
            largeTeamLikely: false,
        };
    }

    const [hasMx, homePage] = await Promise.all([
        hasMxRecords(resolvedDomain),
        fetchPoliteText(resolvedWebsiteUrl, { useCache: true, respectRobots: true }),
    ]);

    const emailSet = new Set<string>(directEmails);
    const linkedinSet = new Set<string>();
    const githubSet = new Set<string>();
    const collectedTexts: string[] = [];

    if (homePage && homePage.status < 400 && homePage.text) {
        const signals = extractPageSignals(homePage.text, resolvedWebsiteUrl);
        signals.emails.forEach((e) => emailSet.add(e));
        signals.linkedinUrls.forEach((u) => linkedinSet.add(u));
        signals.githubUrls.forEach((u) => githubSet.add(u));
        collectedTexts.push(signals.text);

        // Crawl up to 2 relevant internal pages (/about, /team, /careers, /contact)
        const followUpUrls = new Set<string>();
        for (const link of signals.internalLinks) {
            try {
                const pathname = new URL(link).pathname.toLowerCase();
                if (TEAM_OR_ABOUT_PATHS.some((p) => pathname.includes(p))) {
                    followUpUrls.add(link);
                }
            } catch {
                // Skip invalid link
            }
            if (followUpUrls.size >= 2) {break;}
        }

        for (const subUrl of followUpUrls) {
            const subRes = await fetchPoliteText(subUrl, {
                useCache: true,
                respectRobots: true,
            });
            if (subRes && subRes.status < 400 && subRes.text) {
                const subSignals = extractPageSignals(subRes.text, subUrl);
                subSignals.emails.forEach((e) => emailSet.add(e));
                subSignals.linkedinUrls.forEach((u) => linkedinSet.add(u));
                subSignals.githubUrls.forEach((u) => githubSet.add(u));
                collectedTexts.push(subSignals.text);
            }
        }
    }

    const combinedText = collectedTexts.join("\n\n").toLowerCase();
    const hiringSignalsFound =
        /\b(we'?re hiring|open roles|founding engineer|contract|freelance|join our team)\b/.test(
            combinedText,
        );
    const largeTeamLikely =
        /\b(500\+ employees|1,?000\+ employees|fortune 500|nyse:|nasdaq:)\b/.test(
            combinedText,
        );

    return {
        domain: resolvedDomain,
        websiteUrl: resolvedWebsiteUrl,
        hasMx,
        publicEmails: Array.from(emailSet),
        linkedinUrls: Array.from(linkedinSet),
        githubUrls: Array.from(githubSet),
        teamPageText: collectedTexts.join("\n\n").slice(0, 8000),
        hiringSignalsFound,
        largeTeamLikely,
    };
}

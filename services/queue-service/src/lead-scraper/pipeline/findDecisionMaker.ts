import type { ScraperRawItemRow } from "@reachpilot-ai/db";
import { fetchJson } from "../lib/http";
import type { ClassifiedItem } from "./classify";
import type { ResolvedCompany } from "./resolveCompany";

export interface DecisionMaker {
    firstName: string | null;
    lastName: string | null;
    fullName: string | null;
    role: string | null;
    linkedinUrl: string | null;
    linkedinSearchUrl: string;
    githubEmail: string | null;
}

export function splitFullName(fullName: string): {
    firstName: string | null;
    lastName: string | null;
} {
    const cleaned = fullName.replace(/[^a-zA-Z\s'-]/g, " ").trim();
    const parts = cleaned.split(/\s+/).filter(Boolean);
    if (parts.length === 0) {
        return { firstName: null, lastName: null };
    }
    if (parts.length === 1) {
        return { firstName: parts[0], lastName: null };
    }
    return {
        firstName: parts[0],
        lastName: parts[parts.length - 1],
    };
}

export function buildLinkedInSearchUrl(
    personOrRole: string | null,
    companyName: string,
): string {
    const query = [personOrRole || "founder", companyName]
        .filter(Boolean)
        .join(" ");
    return `https://www.linkedin.com/search/results/people/?keywords=${encodeURIComponent(query)}`;
}

function extractNameFromSiteText(text: string): {
    fullName: string;
    role: string;
} | null {
    const patterns = [
        /([A-Z][a-z]+\s+[A-Z][a-z]+)\s*(?:,|-|:|\|)\s*(Co-?Founder(?:\s*&\s*CEO|\s*&\s*CTO)?|Founder|CEO|CTO|Head of Engineering)/,
        /(Co-?Founder(?:\s*&\s*CEO|\s*&\s*CTO)?|Founder|CEO|CTO)\s*(?:,|-|:)?\s*([A-Z][a-z]+\s+[A-Z][a-z]+)/,
    ];

    for (let i = 0; i < patterns.length; i++) {
        const match = patterns[i].exec(text);
        if (!match) {continue;}
        if (i === 0) {
            return { fullName: match[1].trim(), role: match[2].trim() };
        }
        return { fullName: match[2].trim(), role: match[1].trim() };
    }

    return null;
}

async function tryGithubCommitAuthor(
    githubUrls: string[],
): Promise<{ fullName: string | null; email: string | null }> {
    for (const url of githubUrls) {
        const match = /github\.com\/([^/]+)/i.exec(url);
        const owner = match?.[1];
        if (!owner || ["features", "pricing", "topics", "orgs"].includes(owner.toLowerCase())) {
            continue;
        }
        try {
            const repos = await fetchJson<Array<{ full_name: string }>>(
                `https://api.github.com/users/${owner}/repos?sort=updated&per_page=2`,
                {
                    headers: { Accept: "application/vnd.github+json" },
                },
            );
            const repoFull = repos[0]?.full_name;
            if (!repoFull) {continue;}

            const commits = await fetchJson<
                Array<{
                    commit?: {
                        author?: { name?: string; email?: string };
                    };
                }>
            >(`https://api.github.com/repos/${repoFull}/commits?per_page=3`, {
                headers: { Accept: "application/vnd.github+json" },
            });

            for (const item of commits) {
                const author = item.commit?.author;
                const email = author?.email?.toLowerCase() || null;
                if (email && !email.endsWith("noreply.github.com")) {
                    return {
                        fullName: author?.name?.trim() || null,
                        email,
                    };
                }
            }
        } catch {
            // GitHub rate limit or non-org URL; skip quietly
        }
    }
    return { fullName: null, email: null };
}

export async function findDecisionMaker(
    rawItem: ScraperRawItemRow,
    classified: ClassifiedItem,
    company: ResolvedCompany,
    companyName: string,
): Promise<DecisionMaker> {
    let fullName: string | null = null;
    let role: string | null = null;
    let githubEmail: string | null = null;

    // 1. Product Hunt maker metadata
    const meta = (rawItem.meta || {}) as Record<string, unknown>;
    if (Array.isArray(meta.makers) && meta.makers.length > 0) {
        const firstMaker = meta.makers[0] as { name?: string };
        if (firstMaker?.name) {
            fullName = firstMaker.name.trim();
            role = "Maker / Founder";
        }
    }

    // 2. Founder names extracted by Gemini from TechCrunch / post text
    if (!fullName && classified.founder_names.length > 0) {
        fullName = classified.founder_names[0].trim();
        role = "Founder";
    }

    // 3. Company website team/about text
    if (!fullName && company.teamPageText) {
        const extracted = extractNameFromSiteText(company.teamPageText);
        if (extracted) {
            fullName = extracted.fullName;
            role = extracted.role;
        }
    }

    // 4. Public GitHub commits linked on company site
    if (company.githubUrls.length > 0 && (!fullName || company.publicEmails.length === 0)) {
        const gh = await tryGithubCommitAuthor(company.githubUrls);
        if (!fullName && gh.fullName) {
            fullName = gh.fullName;
            role = "Founder / Engineer";
        }
        githubEmail = gh.email;
    }

    const { firstName, lastName } = fullName
        ? splitFullName(fullName)
        : { firstName: null, lastName: null };

    const personLinkedin =
        company.linkedinUrls.find((u) => u.includes("/in/")) ??
        company.linkedinUrls[0] ??
        null;

    return {
        firstName,
        lastName,
        fullName,
        role,
        linkedinUrl: personLinkedin,
        linkedinSearchUrl: buildLinkedInSearchUrl(fullName, companyName),
        githubEmail,
    };
}

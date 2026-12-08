import { isFreeEmailDomain } from "../lib/domain";
import type { DecisionMaker } from "./findDecisionMaker";
import type { ResolvedCompany } from "./resolveCompany";

export interface EmailCandidate {
    email: string;
    source: "public_page" | "github" | "pattern";
}

export function generateEmailPatterns(
    firstName: string | null,
    lastName: string | null,
    domain: string,
): string[] {
    const cleanFirst = (firstName || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
    const cleanLast = (lastName || "")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");

    const candidates = new Set<string>();
    if (cleanFirst && cleanLast) {
        candidates.add(`${cleanFirst}@${domain}`);
        candidates.add(`${cleanFirst}.${cleanLast}@${domain}`);
        candidates.add(`${cleanFirst[0]}${cleanLast}@${domain}`);
        candidates.add(`${cleanFirst}${cleanLast[0]}@${domain}`);
    } else if (cleanFirst) {
        candidates.add(`${cleanFirst}@${domain}`);
    }

    candidates.add(`founders@${domain}`);
    candidates.add(`hello@${domain}`);
    return Array.from(candidates);
}

export function findEmailCandidates(
    decisionMaker: DecisionMaker,
    company: ResolvedCompany,
): EmailCandidate[] {
    const seen = new Set<string>();
    const results: EmailCandidate[] = [];

    const pushCandidate = (
        rawEmail: string | null | undefined,
        source: EmailCandidate["source"],
    ) => {
        if (!rawEmail) {return;}
        const email = rawEmail.trim().toLowerCase();
        if (!email.includes("@") || seen.has(email)) {return;}
        // Skip generic asset/example addresses
        if (
            email.startsWith("noreply") ||
            email.startsWith("no-reply") ||
            email.endsWith("@example.com")
        ) {
            return;
        }
        seen.add(email);
        results.push({ email, source });
    };

    // 1. Direct emails on HN / company pages (company domain first, then non-noreply)
    const sortedPublic = [...company.publicEmails].sort((a, b) => {
        const aDomainMatch =
            company.domain && a.endsWith(`@${company.domain}`) ? 0 : 1;
        const bDomainMatch =
            company.domain && b.endsWith(`@${company.domain}`) ? 0 : 1;
        return aDomainMatch - bDomainMatch;
    });
    for (const email of sortedPublic) {
        pushCandidate(email, "public_page");
    }

    // 2. Public GitHub commit email
    pushCandidate(decisionMaker.githubEmail, "github");

    // 3. Domain pattern generation (only when domain is non-free and MX exists)
    if (company.domain && company.hasMx && !isFreeEmailDomain(company.domain)) {
        const patterns = generateEmailPatterns(
            decisionMaker.firstName,
            decisionMaker.lastName,
            company.domain,
        );
        for (const candidate of patterns) {
            pushCandidate(candidate, "pattern");
        }
    }

    return results.slice(0, 6);
}

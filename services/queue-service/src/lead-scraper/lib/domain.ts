import dns from "node:dns/promises";
import {
    BLOCKED_SCRAPE_HOSTS,
    ENTERPRISE_DOMAIN_BLOCKLIST,
    FREE_EMAIL_DOMAINS,
    NON_COMPANY_DOMAINS,
    URL_REGEX,
} from "./constants";

const TWO_PART_PUBLIC_SUFFIXES = new Set([
    "co.uk",
    "org.uk",
    "ac.uk",
    "com.au",
    "net.au",
    "co.in",
    "in.net",
    "co.jp",
    "com.br",
    "com.sg",
    "co.za",
    "co.nz",
    "com.mx",
]);

export function normalizeHostname(input: string): string | null {
    const trimmed = input.trim().toLowerCase();
    if (!trimmed) {return null;}

    let hostname = trimmed;
    try {
        const withProtocol =
            trimmed.startsWith("http://") || trimmed.startsWith("https://")
                ? trimmed
                : `https://${trimmed}`;
        hostname = new URL(withProtocol).hostname.toLowerCase();
    } catch {
        hostname = trimmed.split("/")[0]?.split(":")[0] || "";
    }

    hostname = hostname.replace(/^www\./, "").replace(/\.$/, "");
    if (!hostname || !hostname.includes(".") || /\s/.test(hostname)) {
        return null;
    }

    return hostname;
}

export function extractApexDomain(input: string): string | null {
    const hostname = normalizeHostname(input);
    if (!hostname) {return null;}

    const parts = hostname.split(".");
    if (parts.length <= 2) {return hostname;}

    const lastTwo = `${parts[parts.length - 2]}.${parts[parts.length - 1]}`;
    if (TWO_PART_PUBLIC_SUFFIXES.has(lastTwo) && parts.length >= 3) {
        return `${parts[parts.length - 3]}.${lastTwo}`;
    }

    return lastTwo;
}

export function isFreeEmailDomain(domain: string): boolean {
    const apex = extractApexDomain(domain);
    return apex ? FREE_EMAIL_DOMAINS.has(apex) : false;
}

export function isBlockedScrapeUrl(urlOrHost: string): boolean {
    const host = normalizeHostname(urlOrHost);
    if (!host) {return true;}
    const apex = extractApexDomain(host) || host;
    return BLOCKED_SCRAPE_HOSTS.has(host) || BLOCKED_SCRAPE_HOSTS.has(apex);
}

export function isUsableCompanyDomain(domainOrUrl: string): boolean {
    const apex = extractApexDomain(domainOrUrl);
    if (!apex) {return false;}
    if (NON_COMPANY_DOMAINS.has(apex)) {return false;}
    if (ENTERPRISE_DOMAIN_BLOCKLIST.has(apex)) {return false;}
    return true;
}

export function extractCandidateUrls(text: string): string[] {
    const matches = text.match(URL_REGEX) || [];
    const cleaned = new Set<string>();

    for (const raw of matches) {
        const stripped = raw.replace(/[.,;:!?)]+$/, "");
        try {
            const parsed = new URL(stripped);
            parsed.hash = "";
            for (const key of Array.from(parsed.searchParams.keys())) {
                if (key.startsWith("utm_") || key === "ref") {
                    parsed.searchParams.delete(key);
                }
            }
            cleaned.add(parsed.toString());
        } catch {
            // Skip malformed URLs found inside unstructured comments
        }
    }

    return Array.from(cleaned);
}

export function domainFromEmail(email: string): string | null {
    const parts = email.trim().toLowerCase().split("@");
    if (parts.length !== 2 || !parts[1]) {return null;}
    return extractApexDomain(parts[1]);
}

const mxCache = new Map<string, boolean>();

export async function hasMxRecords(domain: string): Promise<boolean> {
    const normalized = normalizeHostname(domain);
    if (!normalized) {return false;}

    const cached = mxCache.get(normalized);
    if (cached !== undefined) {return cached;}

    try {
        const records = await dns.resolveMx(normalized);
        const valid = Array.isArray(records) && records.length > 0;
        mxCache.set(normalized, valid);
        return valid;
    } catch {
        mxCache.set(normalized, false);
        return false;
    }
}

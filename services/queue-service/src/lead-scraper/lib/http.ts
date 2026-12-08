import axios, { AxiosRequestConfig } from "axios";
import logger from "@/utils/log";
import { getCachedPage, setCachedPage } from "./cache";
import { isBlockedScrapeUrl, normalizeHostname } from "./domain";

const USER_AGENT =
    "ReachPilotLeadBot/1.0 (+https://reachpilot.ai; polite-rate-limited)";

const lastRequestByHost = new Map<string, number>();
const robotsDisallowCache = new Map<
    string,
    { disallowedPrefixes: string[]; fetchedAt: number }
>();

const ROBOTS_TTL_MS = 24 * 60 * 60 * 1000;
const MIN_HOST_INTERVAL_MS = 1000;

function sleep(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
}

async function waitForHostSlot(host: string): Promise<void> {
    const now = Date.now();
    const last = lastRequestByHost.get(host) ?? 0;
    const jitter = 150 + Math.floor(Math.random() * 250);
    const waitMs = Math.max(0, last + MIN_HOST_INTERVAL_MS + jitter - now);
    lastRequestByHost.set(host, now + waitMs);
    if (waitMs > 0) {
        await sleep(waitMs);
    }
}

function parseRobotsDisallow(robotsTxt: string): string[] {
    const disallows: string[] = [];
    let inWildcardSection = false;

    for (const rawLine of robotsTxt.split(/\r?\n/)) {
        const line = rawLine.split("#")[0]?.trim();
        if (!line) {continue;}

        const lower = line.toLowerCase();
        if (lower.startsWith("user-agent:")) {
            const agent = lower.slice("user-agent:".length).trim();
            inWildcardSection = agent === "*";
        } else if (inWildcardSection && lower.startsWith("disallow:")) {
            const path = line.slice("disallow:".length).trim();
            if (path) {
                disallows.push(path);
            }
        }
    }

    return disallows;
}

export async function isAllowedByRobots(url: string): Promise<boolean> {
    if (isBlockedScrapeUrl(url)) {return false;}

    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        return false;
    }

    const host = parsed.hostname.toLowerCase();
    const cached = robotsDisallowCache.get(host);
    let disallowedPrefixes: string[];

    if (cached && Date.now() - cached.fetchedAt < ROBOTS_TTL_MS) {
        disallowedPrefixes = cached.disallowedPrefixes;
    } else {
        disallowedPrefixes = [];
        try {
            await waitForHostSlot(host);
            const robotsUrl = `${parsed.protocol}//${parsed.host}/robots.txt`;
            const res = await axios.get<string>(robotsUrl, {
                timeout: 4000,
                maxRedirects: 2,
                responseType: "text",
                headers: { "User-Agent": USER_AGENT },
                validateStatus: (status) => status < 500,
            });
            if (res.status === 200 && typeof res.data === "string") {
                disallowedPrefixes = parseRobotsDisallow(res.data);
            }
        } catch {
            disallowedPrefixes = [];
        }
        robotsDisallowCache.set(host, {
            disallowedPrefixes,
            fetchedAt: Date.now(),
        });
    }

    const pathname = parsed.pathname || "/";
    return !disallowedPrefixes.some(
        (prefix) => prefix === "/" || pathname.startsWith(prefix),
    );
}

export interface FetchTextOptions {
    useCache?: boolean;
    respectRobots?: boolean;
    timeoutMs?: number;
    headers?: Record<string, string>;
}

export async function fetchPoliteText(
    url: string,
    options: FetchTextOptions = {},
): Promise<{ status: number; text: string } | null> {
    const {
        useCache = true,
        respectRobots = true,
        timeoutMs = 10_000,
        headers = {},
    } = options;

    if (isBlockedScrapeUrl(url)) {
        logger.debug("Refusing blocked host URL", { url });
        return null;
    }

    const host = normalizeHostname(url);
    if (!host) {return null;}

    if (useCache) {
        const cached = await getCachedPage(url);
        if (cached) {
            return {
                status: cached.statusCode,
                text: cached.contentText,
            };
        }
    }

    if (respectRobots) {
        const allowed = await isAllowedByRobots(url);
        if (!allowed) {
            logger.debug("Skipping URL disallowed by robots.txt", { url });
            return null;
        }
    }

    await waitForHostSlot(host);

    const requestConfig: AxiosRequestConfig = {
        timeout: timeoutMs,
        maxRedirects: 3,
        responseType: "text",
        headers: {
            "User-Agent": USER_AGENT,
            Accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
            ...headers,
        },
        validateStatus: (status) => status < 500,
    };

    try {
        const res = await axios.get<string>(url, requestConfig);
        const text = typeof res.data === "string" ? res.data : String(res.data ?? "");
        if (useCache && res.status >= 200 && res.status < 400) {
            await setCachedPage(url, host, res.status, text);
        }
        return { status: res.status, text };
    } catch (error) {
        logger.debug("Polite fetch failed", {
            url,
            error: error instanceof Error ? error.message : String(error),
        });
        return null;
    }
}

export async function fetchJson<T>(
    url: string,
    config: AxiosRequestConfig = {},
): Promise<T> {
    const host = normalizeHostname(url);
    if (host) {
        await waitForHostSlot(host);
    }

    const res = await axios({
        url,
        timeout: 15_000,
        maxRedirects: 3,
        ...config,
        headers: {
            "User-Agent": USER_AGENT,
            ...(config.headers || {}),
        },
    });

    return res.data as T;
}

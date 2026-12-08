import crypto from "node:crypto";
import axios from "axios";
import logger from "@/utils/log";

export interface ReverseEnrichResult {
    matched: boolean;
    source: "gravatar" | "github" | null;
    fullName: string | null;
    bio: string | null;
    profileUrl: string | null;
}

interface GravatarEntry {
    displayName?: string;
    name?: {
        formatted?: string;
        givenName?: string;
        familyName?: string;
    };
    aboutMe?: string;
    profileUrl?: string;
}

interface GravatarApiResponse {
    entry?: GravatarEntry[];
}

interface GithubUserSearchResponse {
    total_count?: number;
    items?: Array<{
        login?: string;
        html_url?: string;
    }>;
}

interface GithubUserDetailResponse {
    name?: string | null;
    bio?: string | null;
    html_url?: string | null;
}

const enrichCache = new Map<string, ReverseEnrichResult>();
let githubRateLimitedUntilMs = 0;

export function md5Email(email: string): string {
    return crypto
        .createHash("md5")
        .update(email.trim().toLowerCase())
        .digest("hex");
}

export async function lookupGravatarProfile(
    email: string,
): Promise<ReverseEnrichResult | null> {
    const hash = md5Email(email);
    const url = `https://en.gravatar.com/${hash}.json`;

    try {
        const res = await axios.get<GravatarApiResponse>(url, {
            timeout: 4_000,
            headers: {
                "User-Agent": "ReachPilotLeadBot/1.0",
                Accept: "application/json",
            },
            validateStatus: (status) => status < 500,
        });

        if (res.status !== 200 || !Array.isArray(res.data?.entry) || !res.data.entry[0]) {
            return null;
        }

        const entry = res.data.entry[0];
        const formatted =
            entry.name?.formatted?.trim() ||
            [entry.name?.givenName, entry.name?.familyName]
                .filter(Boolean)
                .join(" ")
                .trim() ||
            entry.displayName?.trim() ||
            null;

        return {
            matched: true,
            source: "gravatar",
            fullName: formatted,
            bio: entry.aboutMe?.trim() || null,
            profileUrl: entry.profileUrl?.trim() || `https://gravatar.com/${hash}`,
        };
    } catch (error) {
        logger.debug("Gravatar reverse lookup skipped", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return null;
    }
}

export async function lookupGithubUserByEmail(
    email: string,
): Promise<ReverseEnrichResult | null> {
    if (Date.now() < githubRateLimitedUntilMs) {
        return null;
    }

    const headers: Record<string, string> = {
        Accept: "application/vnd.github+json",
        "User-Agent": "ReachPilotLeadBot/1.0",
    };
    const token = process.env.GITHUB_TOKEN?.trim();
    if (token) {
        headers.Authorization = `Bearer ${token}`;
    }

    try {
        const searchRes = await axios.get<GithubUserSearchResponse>(
            `https://api.github.com/search/users?q=${encodeURIComponent(`${email} in:email`)}&per_page=1`,
            {
                timeout: 5_000,
                headers,
                validateStatus: (status) => status < 500,
            },
        );

        if (searchRes.status === 403 || searchRes.status === 429) {
            githubRateLimitedUntilMs = Date.now() + 15 * 60 * 1000;
            return null;
        }

        if (searchRes.status !== 200 || !searchRes.data?.items?.[0]?.login) {
            return null;
        }

        const userStub = searchRes.data.items[0];
        let fullName: string | null = null;
        let bio: string | null = null;

        try {
            const detailRes = await axios.get<GithubUserDetailResponse>(
                `https://api.github.com/users/${encodeURIComponent(userStub.login!)}`,
                {
                    timeout: 4_000,
                    headers,
                    validateStatus: (status) => status < 500,
                },
            );
            if (detailRes.status === 200) {
                fullName = detailRes.data?.name?.trim() || null;
                bio = detailRes.data?.bio?.trim() || null;
            }
        } catch {
            // Keep basic GitHub user match even if detail fetch fails
        }

        return {
            matched: true,
            source: "github",
            fullName: fullName || userStub.login || null,
            bio,
            profileUrl:
                userStub.html_url || `https://github.com/${userStub.login}`,
        };
    } catch (error) {
        logger.debug("GitHub email reverse lookup skipped", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return null;
    }
}

export async function reverseEnrichEmail(
    email: string,
): Promise<ReverseEnrichResult> {
    const normalized = email.trim().toLowerCase();
    if (!normalized || !normalized.includes("@")) {
        return {
            matched: false,
            source: null,
            fullName: null,
            bio: null,
            profileUrl: null,
        };
    }

    const cached = enrichCache.get(normalized);
    if (cached) {
        return cached;
    }

    const gravatar = await lookupGravatarProfile(normalized);
    if (gravatar) {
        enrichCache.set(normalized, gravatar);
        return gravatar;
    }

    const github = await lookupGithubUserByEmail(normalized);
    if (github) {
        enrichCache.set(normalized, github);
        return github;
    }

    const empty: ReverseEnrichResult = {
        matched: false,
        source: null,
        fullName: null,
        bio: null,
        profileUrl: null,
    };
    enrichCache.set(normalized, empty);
    return empty;
}

export function clearReverseEnrichCache(): void {
    enrichCache.clear();
    githubRateLimitedUntilMs = 0;
}

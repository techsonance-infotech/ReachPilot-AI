import axios from "axios";
import type { ScraperEmailStatus } from "@reachpilot-ai/db";
import config from "@/config";
import { getEmailVerifications } from "@/services/million-verifier";
import logger from "@/utils/log";
import type { EmailCandidate } from "./findEmail";
import { reverseEnrichEmail } from "./reverseEnrichEmail";

export interface VerifiedEmailResult {
    email: string | null;
    emailStatus: ScraperEmailStatus;
}

interface ReacherResponse {
    is_reachable?: "safe" | "risky" | "invalid" | "unknown";
    smtp?: {
        is_catch_all?: boolean;
        can_connect_smtp?: boolean;
    };
}

type ProbeOutcome = ScraperEmailStatus | "service_error" | "unknown";

function mapReacherOutcome(data: ReacherResponse | undefined): ProbeOutcome {
    switch (data?.is_reachable) {
        case "safe":
            return "valid";
        case "risky":
            return "risky";
        case "unknown":
            return data?.smtp?.is_catch_all ? "risky" : "unknown";
        case "invalid":
            return "invalid";
        default:
            return "unknown";
    }
}

async function verifyWithReacher(email: string): Promise<ProbeOutcome> {
    const baseUrl = config.scraper.reacherApiUrl.replace(/\/$/, "");
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (config.scraper.reacherApiKey) {
        headers["x-reacher-secret"] = config.scraper.reacherApiKey;
        headers.Authorization = `Bearer ${config.scraper.reacherApiKey}`;
    }

    const payload: Record<string, unknown> = { to_email: email };
    if (config.scraper.reacherProxy) {
        payload.proxy = config.scraper.reacherProxy;
    }

    try {
        const res = await axios.post<ReacherResponse>(
            `${baseUrl}/v0/check_email`,
            payload,
            { timeout: 15_000, headers },
        );
        return mapReacherOutcome(res.data);
    } catch (error) {
        logger.warn("Reacher verification check failed", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return "service_error";
    }
}

async function verifyWithMillionVerifier(
    email: string,
): Promise<ProbeOutcome> {
    if (!config.millionVerifier.API_KEY) {
        return "service_error";
    }
    try {
        const results = await getEmailVerifications([email]);
        const first = results[0];
        if (!first) {
            return "service_error";
        }

        if (first.result === "ok") {
            return "valid";
        }
        if (first.result === "catch_all") {
            return "risky";
        }
        if (first.result === "unknown") {
            return "unknown";
        }
        if (first.result === "invalid" || first.result === "disposable") {
            return "invalid";
        }
        return "unknown";
    } catch (error) {
        logger.warn("MillionVerifier check failed", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return "service_error";
    }
}

async function findReverseEnrichedPattern(
    candidates: EmailCandidate[],
): Promise<EmailCandidate | null> {
    const personalPatterns = candidates
        .filter(
            (c) =>
                c.source === "pattern" &&
                !c.email.startsWith("founders@") &&
                !c.email.startsWith("hello@"),
        )
        .slice(0, 3);

    for (const candidate of personalPatterns) {
        const enriched = await reverseEnrichEmail(candidate.email);
        if (enriched.matched) {
            return candidate;
        }
    }

    return null;
}

export async function verifyBestEmail(
    candidates: EmailCandidate[],
): Promise<VerifiedEmailResult> {
    if (candidates.length === 0) {
        return { email: null, emailStatus: "none" };
    }

    const useReacher =
        config.scraper.emailVerifierProvider === "reacher" &&
        Boolean(config.scraper.reacherApiUrl);
    const useMillionVerifier =
        (config.scraper.emailVerifierProvider === "million_verifier" ||
            !useReacher) &&
        Boolean(config.millionVerifier.API_KEY);

    if (!useReacher && !useMillionVerifier) {
        // No verifier configured: keep direct public/GitHub emails as risky, and confirm personal patterns via Gravatar/GitHub
        const direct = candidates.find((c) => c.source !== "pattern");
        if (direct) {
            return { email: direct.email, emailStatus: "risky" };
        }
        const matchedPattern = await findReverseEnrichedPattern(candidates);
        if (matchedPattern) {
            return { email: matchedPattern.email, emailStatus: "risky" };
        }
        return { email: null, emailStatus: "none" };
    }

    let firstRisky: string | null = null;
    let firstUnknownDirect: string | null = null;
    let sawOnlyServiceErrors = true;
    let sawInvalid = false;

    for (const candidate of candidates) {
        const outcome = useReacher
            ? await verifyWithReacher(candidate.email)
            : await verifyWithMillionVerifier(candidate.email);

        if (outcome !== "service_error") {
            sawOnlyServiceErrors = false;
        }

        if (outcome === "valid") {
            return { email: candidate.email, emailStatus: "valid" };
        }
        if (outcome === "risky" && !firstRisky) {
            firstRisky = candidate.email;
            // Avoid probing further pattern guesses on catch-all domains
            if (candidate.source === "pattern") {
                break;
            }
        } else if (outcome === "unknown" && candidate.source !== "pattern") {
            firstUnknownDirect = firstUnknownDirect ?? candidate.email;
        } else if (outcome === "invalid") {
            sawInvalid = true;
        }
    }

    if (firstRisky) {
        return { email: firstRisky, emailStatus: "risky" };
    }

    // Keep direct public/GitHub emails as risky if SMTP port 25 was blocked or verifier was unreachable
    const directFallback = candidates.find((c) => c.source !== "pattern");
    if (firstUnknownDirect) {
        return { email: firstUnknownDirect, emailStatus: "risky" };
    }
    if (sawOnlyServiceErrors && directFallback) {
        return { email: directFallback.email, emailStatus: "risky" };
    }

    // If SMTP could not confirm (e.g. port 25 blocked), check Gravatar/GitHub over HTTPS for real person proof
    const matchedPattern = await findReverseEnrichedPattern(candidates);
    if (matchedPattern) {
        return { email: matchedPattern.email, emailStatus: "risky" };
    }

    if (sawInvalid) {
        return { email: null, emailStatus: "invalid" };
    }

    return { email: null, emailStatus: "none" };
}

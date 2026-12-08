import axios from "axios";
import type { ScraperEmailStatus } from "@instasdr/db";
import config from "@/config";
import { getEmailVerifications } from "@/services/million-verifier";
import logger from "@/utils/log";
import type { EmailCandidate } from "./findEmail";

export interface VerifiedEmailResult {
    email: string | null;
    emailStatus: ScraperEmailStatus;
}

interface ReacherResponse {
    is_reachable?: "safe" | "risky" | "invalid" | "unknown";
}

function mapReacherStatus(
    isReachable: ReacherResponse["is_reachable"],
): ScraperEmailStatus {
    switch (isReachable) {
        case "safe":
            return "valid";
        case "risky":
        case "unknown":
            return "risky";
        case "invalid":
            return "invalid";
        default:
            return "none";
    }
}

async function verifyWithReacher(email: string): Promise<ScraperEmailStatus> {
    const baseUrl = config.scraper.reacherApiUrl.replace(/\/$/, "");
    const headers: Record<string, string> = {
        "Content-Type": "application/json",
    };
    if (config.scraper.reacherApiKey) {
        headers["x-reacher-secret"] = config.scraper.reacherApiKey;
        headers.Authorization = `Bearer ${config.scraper.reacherApiKey}`;
    }

    try {
        const res = await axios.post<ReacherResponse>(
            `${baseUrl}/v0/check_email`,
            { to_email: email },
            { timeout: 15_000, headers },
        );
        return mapReacherStatus(res.data?.is_reachable);
    } catch (error) {
        logger.warn("Reacher verification check failed", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return "none";
    }
}

async function verifyWithMillionVerifier(
    email: string,
): Promise<ScraperEmailStatus> {
    if (!config.millionVerifier.API_KEY) {
        return "none";
    }
    try {
        const results = await getEmailVerifications([email]);
        const first = results[0];
        if (!first) {return "none";}

        if (first.result === "ok") {return "valid";}
        if (first.result === "catch_all" || first.result === "unknown") {
            return "risky";
        }
        if (first.result === "invalid" || first.result === "disposable") {
            return "invalid";
        }
        return "none";
    } catch (error) {
        logger.warn("MillionVerifier check failed", {
            email,
            error: error instanceof Error ? error.message : String(error),
        });
        return "none";
    }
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
        // No verifier configured: keep direct public/GitHub emails as risky, skip guessed patterns
        const direct = candidates.find((c) => c.source !== "pattern");
        if (direct) {
            return { email: direct.email, emailStatus: "risky" };
        }
        return { email: null, emailStatus: "none" };
    }

    let firstRisky: string | null = null;

    for (const candidate of candidates) {
        const status = useReacher
            ? await verifyWithReacher(candidate.email)
            : await verifyWithMillionVerifier(candidate.email);

        if (status === "valid") {
            return { email: candidate.email, emailStatus: "valid" };
        }
        if (status === "risky" && !firstRisky) {
            firstRisky = candidate.email;
            // Avoid probing further pattern guesses on catch-all domains
            if (candidate.source === "pattern") {
                break;
            }
        }
    }

    if (firstRisky) {
        return { email: firstRisky, emailStatus: "risky" };
    }

    return { email: null, emailStatus: "invalid" };
}

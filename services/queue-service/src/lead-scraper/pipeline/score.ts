import type {
    ScraperBuyingSignalItem,
    ScraperEmailStatus,
    ScraperRawItemRow,
    ScraperTier,
} from "@reachpilot-ai/db";
import { SCORING_POINTS, TIER_CUTOFFS } from "../lib/constants";
import type { ClassifiedItem } from "./classify";
import type { ResolvedCompany } from "./resolveCompany";

export interface ScoreResult {
    score: number;
    tier: ScraperTier;
    signals: ScraperBuyingSignalItem[];
}

export function scoreLead(params: {
    rawItem: ScraperRawItemRow;
    classified: ClassifiedItem;
    company: ResolvedCompany;
    emailStatus: ScraperEmailStatus;
}): ScoreResult {
    const { rawItem, classified, company, emailStatus } = params;
    const signals: ScraperBuyingSignalItem[] = [];
    const seenCodes = new Set<string>();
    const meta = (rawItem.meta || {}) as Record<string, unknown>;
    const classifierSignals = new Set(classified.buying_signals);

    const addSignal = (code: string, label: string, points: number) => {
        if (seenCodes.has(code)) {return;}
        seenCodes.add(code);
        signals.push({ code, label, points });
    };

    if (
        meta.thread_type === "seeking_freelancer" ||
        classifierSignals.has("explicit_freelancer_need")
    ) {
        addSignal(
            "explicit_freelancer_need",
            "Explicit request for external developer/agency",
            SCORING_POINTS.EXPLICIT_FREELANCER_NEED,
        );
    }

    const roundLower = (classified.funding_round || "").toLowerCase();
    const isEarlyRound =
        classifierSignals.has("recent_early_funding") ||
        roundLower.includes("seed") ||
        roundLower.includes("series a");

    const postedAtMs = new Date(rawItem.posted_at).getTime();
    const ageDays = Number.isNaN(postedAtMs)
        ? 0
        : (Date.now() - postedAtMs) / (1000 * 60 * 60 * 24);

    if (isEarlyRound && ageDays <= 30) {
        addSignal(
            "recent_early_funding",
            "Raised pre-seed, seed, or Series A in last 30 days",
            SCORING_POINTS.RECENT_EARLY_FUNDING,
        );
    }

    if (
        classified.funding_amount_usd !== null &&
        classified.funding_amount_usd >= 500_000 &&
        classified.funding_amount_usd <= 15_000_000
    ) {
        addSignal(
            "funding_sweet_spot",
            "Funding amount $500k to $15M sweet spot",
            SCORING_POINTS.FUNDING_SWEET_SPOT,
        );
    }

    const makerCount =
        typeof meta.maker_count === "number" ? meta.maker_count : null;
    if (
        (rawItem.source === "product_hunt" &&
            (makerCount === null || makerCount <= 3)) ||
        meta.thread_type === "show_hn" ||
        classifierSignals.has("new_product_small_team")
    ) {
        addSignal(
            "new_product_small_team",
            "New product launch with small team",
            SCORING_POINTS.NEW_PRODUCT_SMALL_TEAM,
        );
    }

    if (
        meta.thread_type === "who_is_hiring" ||
        company.hiringSignalsFound ||
        classifierSignals.has("hiring_first_engineer")
    ) {
        addSignal(
            "hiring_first_engineer",
            "Active hiring or engineering capacity need",
            SCORING_POINTS.HIRING_FIRST_ENGINEER,
        );
    }

    if (classifierSignals.has("small_company_concrete_need")) {
        addSignal(
            "small_company_concrete_need",
            "Small startup with concrete product need",
            SCORING_POINTS.SMALL_COMPANY_CONCRETE_NEED,
        );
    }

    if (emailStatus === "valid") {
        addSignal(
            "verified_email",
            "Verified decision-maker email",
            SCORING_POINTS.VERIFIED_EMAIL,
        );
    }

    if (classifierSignals.has("non_tech_solo_founder")) {
        addSignal(
            "non_tech_solo_founder",
            "Solo or product-led founder needing build capacity",
            SCORING_POINTS.NON_TECH_SOLO_FOUNDER,
        );
    }

    // Penalties
    if (company.largeTeamLikely || classifierSignals.has("large_team")) {
        addSignal(
            "penalty_large_team",
            "Team likely >50 people or enterprise",
            SCORING_POINTS.PENALTY_LARGE_TEAM,
        );
    }

    if (classifierSignals.has("unclear_need") || classified.confidence < 0.72) {
        addSignal(
            "penalty_unclear_need",
            "Need signal is general or lower confidence",
            SCORING_POINTS.PENALTY_UNCLEAR_NEED,
        );
    }

    if (ageDays > 30) {
        addSignal(
            "penalty_stale_signal",
            "Signal older than 30 days",
            SCORING_POINTS.PENALTY_STALE_SIGNAL,
        );
    }

    const rawScore = signals.reduce((sum, s) => sum + s.points, 0);
    const score = Math.max(0, Math.min(100, rawScore));

    const tier: ScraperTier =
        score >= TIER_CUTOFFS.TIER_A_MIN
            ? "A"
            : score >= TIER_CUTOFFS.TIER_B_MIN
              ? "B"
              : "C";

    return { score, tier, signals };
}

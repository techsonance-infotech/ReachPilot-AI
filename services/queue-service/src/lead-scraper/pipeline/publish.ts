import {
    knex as dbTypes,
    type ScraperBuyingSignalItem,
    type ScraperEmailStatus,
    type ScraperLeadStatus,
    type ScraperRawItemRow,
    type ScraperTier,
} from "@reachpilot-ai/db";
import pg from "@/services/db";
import type { ClassifiedItem } from "./classify";
import type { DecisionMaker } from "./findDecisionMaker";
import type { ResolvedCompany } from "./resolveCompany";
import { buildDedupeKey } from "./dedupe";

export interface PublishLeadInput {
    workspaceId: string;
    rawItem: ScraperRawItemRow;
    classified: ClassifiedItem;
    promptVersion: string;
    company: ResolvedCompany;
    companyName: string;
    decisionMaker: DecisionMaker;
    email: string | null;
    emailStatus: ScraperEmailStatus;
    score: number;
    tier: ScraperTier;
    signals: ScraperBuyingSignalItem[];
}

export async function publishScraperLead(
    input: PublishLeadInput,
): Promise<{ id: string } | null> {
    const {
        workspaceId,
        rawItem,
        classified,
        promptVersion,
        company,
        companyName,
        decisionMaker,
        email,
        emailStatus,
        score,
        tier,
        signals,
    } = input;

    const status: ScraperLeadStatus =
        tier === "A" && (emailStatus === "valid" || emailStatus === "risky")
            ? "ready"
            : tier === "C"
              ? "skip"
              : "new";

    const dedupeKey = buildDedupeKey({
        domain: company.domain,
        email,
        lastName: decisionMaker.lastName,
    });

    const isFunded =
        Boolean(classified.funding_round) ||
        Boolean(classified.funding_amount) ||
        rawItem.source === "techcrunch";

    const [inserted] = await pg<dbTypes.ScraperLeads>(
        dbTypes.Table.ScraperLeads,
    )
        .insert({
            workspace_id: workspaceId,
            raw_item_id: rawItem.id,
            first_name: decisionMaker.firstName,
            last_name: decisionMaker.lastName,
            role: decisionMaker.role,
            company_name: companyName,
            domain: company.domain,
            country: classified.country,
            linkedin_url: decisionMaker.linkedinUrl,
            linkedin_search_url: decisionMaker.linkedinSearchUrl,
            email,
            email_status: emailStatus,
            funded: isFunded,
            funding_round: classified.funding_round,
            funding_amount: classified.funding_amount,
            funding_amount_usd: classified.funding_amount_usd
                ? Math.round(classified.funding_amount_usd)
                : null,
            funding_date: isFunded ? new Date(rawItem.posted_at) : null,
            need_summary: classified.need_summary,
            buying_signals: JSON.stringify(signals),
            reason: classified.reason,
            service_match: classified.service_match,
            confidence: classified.confidence,
            prompt_version: promptVersion,
            score,
            tier,
            source: rawItem.source,
            source_url: rawItem.source_url,
            signal_date: new Date(rawItem.posted_at),
            status,
            dedupe_key: dedupeKey,
        })
        .returning("id");

    return inserted ? { id: String(inserted.id ?? inserted) } : null;
}

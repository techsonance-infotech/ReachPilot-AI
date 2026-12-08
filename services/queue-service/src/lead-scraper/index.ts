import {
    knex as dbTypes,
    type ScraperRawItemRow,
    type ScraperRunTriggerType,
    type ScraperSource,
} from "@reachpilot-ai/db";
import pg from "@/services/db";
import logger from "@/utils/log";
import { collectHackerNews } from "./collectors/hackerNews.collector";
import { collectProductHunt } from "./collectors/productHunt.collector";
import { collectTechCrunch } from "./collectors/techCrunch.collector";
import type { CollectOptions, RawItem } from "./collectors/types";
import { TIER_CUTOFFS } from "./lib/constants";
import { classifyRawItemsBatch } from "./pipeline/classify";
import { isDuplicateOrRecentlyContacted } from "./pipeline/dedupe";
import {
    buildLinkedInSearchUrl,
    findDecisionMaker,
    splitFullName,
} from "./pipeline/findDecisionMaker";
import { findEmailCandidates } from "./pipeline/findEmail";
import { publishScraperLead } from "./pipeline/publish";
import { resolveCompany } from "./pipeline/resolveCompany";
import { reverseEnrichEmail } from "./pipeline/reverseEnrichEmail";
import { scoreLead } from "./pipeline/score";
import { verifyBestEmail } from "./pipeline/verifyEmail";

export interface CollectorRunParams {
    workspaceId: string;
    source: ScraperSource;
    triggerType?: ScraperRunTriggerType;
    options?: CollectOptions;
}

export interface CollectorRunSummary {
    runId: string;
    source: ScraperSource;
    itemsFetched: number;
    itemsNew: number;
    errors: string[];
}

export interface PipelineRunSummary {
    runId: string;
    itemsClassified: number;
    leadsCreated: number;
    leadsSkippedDedupe: number;
    errors: string[];
}

async function insertRawItems(
    workspaceId: string,
    items: RawItem[],
): Promise<number> {
    if (items.length === 0) {return 0;}

    let insertedCount = 0;
    for (const item of items) {
        const inserted = await pg<dbTypes.ScraperRawItems>(
            dbTypes.Table.ScraperRawItems,
        )
            .insert({
                workspace_id: workspaceId,
                source: item.source,
                source_url: item.source_url,
                external_id: item.external_id,
                title: item.title,
                text: item.text,
                meta: JSON.stringify(item.meta || {}),
                posted_at: new Date(item.posted_at),
                processed: false,
            })
            .onConflict(["workspace_id", "source", "external_id"])
            .ignore()
            .returning("id");

        if (inserted.length > 0) {
            insertedCount += 1;
        }
    }

    return insertedCount;
}

export async function runCollectorForWorkspace(
    params: CollectorRunParams,
): Promise<CollectorRunSummary> {
    const {
        workspaceId,
        source,
        triggerType = "cron",
        options = {},
    } = params;

    const [runRecord] = await pg<dbTypes.ScraperRuns>(
        dbTypes.Table.ScraperRuns,
    )
        .insert({
            workspace_id: workspaceId,
            job_type: source,
            trigger_type: triggerType,
            status: "running",
        })
        .returning("id");

    const runId = String(runRecord.id ?? runRecord);
    const errors: string[] = [];

    try {
        let items: RawItem[];
        if (source === "product_hunt") {
            items = await collectProductHunt(options);
        } else if (source === "techcrunch") {
            items = await collectTechCrunch(options);
        } else {
            items = await collectHackerNews(options);
        }

        const itemsNew = await insertRawItems(workspaceId, items);

        await pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
            .where("id", runId)
            .update({
                status: "completed",
                finished_at: new Date(),
                items_fetched: items.length,
                items_new: itemsNew,
                errors: JSON.stringify(errors),
            });

        logger.info("Lead scraper collector completed", {
            runId,
            workspaceId,
            source,
            triggerType,
            itemsFetched: items.length,
            itemsNew,
        });

        return {
            runId,
            source,
            itemsFetched: items.length,
            itemsNew,
            errors,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        errors.push(message);

        await pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
            .where("id", runId)
            .update({
                status: "failed",
                finished_at: new Date(),
                errors: JSON.stringify(errors),
            });

        logger.error("Lead scraper collector failed", {
            runId,
            workspaceId,
            source,
            error: message,
        });

        throw error;
    }
}

export async function runPipelineForWorkspace(params: {
    workspaceId: string;
    batchSize?: number;
    maxBatches?: number;
    triggerType?: ScraperRunTriggerType;
}): Promise<PipelineRunSummary> {
    const {
        workspaceId,
        batchSize = 5,
        maxBatches = 5,
        triggerType = "cron",
    } = params;

    const pendingCountRow = await pg<dbTypes.ScraperRawItems>(
        dbTypes.Table.ScraperRawItems,
    )
        .where("workspace_id", workspaceId)
        .andWhere("processed", false)
        .count<{ count: string }>("* as count")
        .first();

    const pendingCount = Number(pendingCountRow?.count || 0);
    if (pendingCount === 0) {
        logger.debug("Lead scraper pipeline skipped: no unprocessed raw items", {
            workspaceId,
        });
        return {
            runId: "",
            itemsClassified: 0,
            leadsCreated: 0,
            leadsSkippedDedupe: 0,
            errors: [],
        };
    }

    const [runRecord] = await pg<dbTypes.ScraperRuns>(
        dbTypes.Table.ScraperRuns,
    )
        .insert({
            workspace_id: workspaceId,
            job_type: "pipeline",
            trigger_type: triggerType,
            status: "running",
        })
        .returning("id");

    const runId = String(runRecord.id ?? runRecord);
    const errors: string[] = [];
    let itemsClassified = 0;
    let leadsCreated = 0;
    let leadsSkippedDedupe = 0;

    try {
        for (let batchIdx = 0; batchIdx < maxBatches; batchIdx++) {
            const rawRows = await pg<dbTypes.ScraperRawItems>(
                dbTypes.Table.ScraperRawItems,
            )
                .where("workspace_id", workspaceId)
                .andWhere("processed", false)
                .orderBy("posted_at", "desc")
                .limit(batchSize);

            if (rawRows.length === 0) {break;}

            const normalizedRows: ScraperRawItemRow[] = rawRows.map((row) => ({
                id: row.id,
                workspace_id: row.workspace_id,
                source: row.source as ScraperSource,
                source_url: row.source_url,
                external_id: row.external_id,
                title: row.title,
                text: row.text,
                meta: (row.meta || {}) as ScraperRawItemRow["meta"],
                posted_at: new Date(row.posted_at).toISOString(),
                processed: row.processed,
                processing_error: row.processing_error,
                prompt_version: row.prompt_version,
                created_at: new Date(row.created_at).toISOString(),
            }));

            const { promptVersion, results } =
                await classifyRawItemsBatch(normalizedRows);

            for (const rawItem of normalizedRows) {
                itemsClassified += 1;
                const classified = results.get(rawItem.external_id);

                if (!classified) {
                    await pg<dbTypes.ScraperRawItems>(
                        dbTypes.Table.ScraperRawItems,
                    )
                        .where("id", rawItem.id)
                        .update({
                            processed: true,
                            prompt_version: promptVersion,
                            processing_error: "Missing classifier output item",
                        });
                    continue;
                }

                try {
                    if (!classified.is_buyer || classified.confidence < 0.65) {
                        await pg<dbTypes.ScraperRawItems>(
                            dbTypes.Table.ScraperRawItems,
                        )
                            .where("id", rawItem.id)
                            .update({
                                processed: true,
                                prompt_version: promptVersion,
                            });
                        continue;
                    }

                    const companyName =
                        classified.company_name?.trim() ||
                        rawItem.title.split("-")[0]?.trim() ||
                        "Unknown Startup";

                    const company = await resolveCompany(rawItem, classified);
                    const decisionMaker = await findDecisionMaker(
                        rawItem,
                        classified,
                        company,
                        companyName,
                    );

                    const emailCandidates = findEmailCandidates(
                        decisionMaker,
                        company,
                    );
                    const verified = await verifyBestEmail(emailCandidates);

                    // Backfill missing contact name via free Gravatar/GitHub reverse email lookup
                    if (verified.email && !decisionMaker.firstName) {
                        const enriched = await reverseEnrichEmail(
                            verified.email,
                        );
                        if (enriched.matched && enriched.fullName) {
                            const split = splitFullName(enriched.fullName);
                            decisionMaker.firstName = split.firstName;
                            decisionMaker.lastName = split.lastName;
                            decisionMaker.fullName = enriched.fullName;
                            decisionMaker.linkedinSearchUrl =
                                buildLinkedInSearchUrl(
                                    enriched.fullName,
                                    companyName,
                                );
                        }
                    }

                    const scored = scoreLead({
                        rawItem,
                        classified,
                        company,
                        emailStatus: verified.emailStatus,
                    });

                    if (scored.score < TIER_CUTOFFS.MIN_PERSIST_SCORE) {
                        await pg<dbTypes.ScraperRawItems>(
                            dbTypes.Table.ScraperRawItems,
                        )
                            .where("id", rawItem.id)
                            .update({
                                processed: true,
                                prompt_version: promptVersion,
                            });
                        continue;
                    }

                    const dedupe = await isDuplicateOrRecentlyContacted({
                        workspaceId,
                        domain: company.domain,
                        email: verified.email,
                        lastName: decisionMaker.lastName,
                    });

                    if (dedupe.skip) {
                        leadsSkippedDedupe += 1;
                        await pg<dbTypes.ScraperRawItems>(
                            dbTypes.Table.ScraperRawItems,
                        )
                            .where("id", rawItem.id)
                            .update({
                                processed: true,
                                prompt_version: promptVersion,
                            });
                        continue;
                    }

                    await publishScraperLead({
                        workspaceId,
                        rawItem,
                        classified,
                        promptVersion,
                        company,
                        companyName,
                        decisionMaker,
                        email: verified.email,
                        emailStatus: verified.emailStatus,
                        score: scored.score,
                        tier: scored.tier,
                        signals: scored.signals,
                    });

                    leadsCreated += 1;
                    await pg<dbTypes.ScraperRawItems>(
                        dbTypes.Table.ScraperRawItems,
                    )
                        .where("id", rawItem.id)
                        .update({
                            processed: true,
                            prompt_version: promptVersion,
                        });
                } catch (itemError) {
                    const msg =
                        itemError instanceof Error
                            ? itemError.message
                            : String(itemError);
                    errors.push(`${rawItem.external_id}: ${msg}`);
                    await pg<dbTypes.ScraperRawItems>(
                        dbTypes.Table.ScraperRawItems,
                    )
                        .where("id", rawItem.id)
                        .update({
                            processed: true,
                            prompt_version: promptVersion,
                            processing_error: msg,
                        });
                }
            }
        }

        await pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
            .where("id", runId)
            .update({
                status: "completed",
                finished_at: new Date(),
                items_classified: itemsClassified,
                leads_created: leadsCreated,
                leads_skipped_dedupe: leadsSkippedDedupe,
                errors: JSON.stringify(errors),
            });

        return {
            runId,
            itemsClassified,
            leadsCreated,
            leadsSkippedDedupe,
            errors,
        };
    } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        errors.push(message);

        await pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
            .where("id", runId)
            .update({
                status: "failed",
                finished_at: new Date(),
                items_classified: itemsClassified,
                leads_created: leadsCreated,
                leads_skipped_dedupe: leadsSkippedDedupe,
                errors: JSON.stringify(errors),
            });

        throw error;
    }
}

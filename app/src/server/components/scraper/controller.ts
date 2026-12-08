import {
    campaignRow,
    knex as dbTypes,
} from "@reachpilot-ai/db";
import pg from "@/server/services/db";
import { ApiError } from "@/common/models/api/ApiError";

export interface ListScraperLeadsParams {
    tier?: "A" | "B" | "C";
    source?: "product_hunt" | "techcrunch" | "hacker_news";
    status?:
        | "active"
        | "new"
        | "ready"
        | "queued"
        | "sent"
        | "replied"
        | "skip";
    funded?: boolean;
    hasEmail?: boolean;
    minScore?: number;
    search?: string;
    page?: number;
    limit?: number;
}

export async function listScraperLeads(
    workspaceId: string,
    params: ListScraperLeadsParams,
) {
    const page = Math.max(1, params.page ?? 1);
    const limit = Math.min(100, Math.max(10, params.limit ?? 25));
    const offset = (page - 1) * limit;

    const applyFilters = (qb: ReturnType<typeof pg>) => {
        qb.where("workspace_id", workspaceId);
        if (params.tier) {qb.andWhere("tier", params.tier);}
        if (params.source) {qb.andWhere("source", params.source);}
        if (params.status === "active") {
            qb.whereIn("status", ["new", "ready"]);
        } else if (params.status) {
            qb.andWhere("status", params.status);
        }
        if (params.funded === true) {qb.andWhere("funded", true);}
        if (params.hasEmail === true) {qb.whereNotNull("email");}
        if (typeof params.minScore === "number") {
            qb.andWhere("score", ">=", params.minScore);
        }
        if (params.search && params.search.trim()) {
            const term = `%${params.search.trim()}%`;
            qb.andWhere((sub) => {
                sub.whereILike("company_name", term)
                    .orWhereILike("domain", term)
                    .orWhereILike("first_name", term)
                    .orWhereILike("last_name", term)
                    .orWhereILike("need_summary", term)
                    .orWhereILike("email", term);
            });
        }
        return qb;
    };

    const [leads, countRow, campaigns] = await Promise.all([
        applyFilters(pg(dbTypes.Table.ScraperLeads))
            .orderBy("score", "desc")
            .orderBy("signal_date", "desc")
            .limit(limit)
            .offset(offset),
        applyFilters(pg(dbTypes.Table.ScraperLeads))
            .count<{ count: string }>("* as count")
            .first(),
        pg(dbTypes.Table.Campaigns)
            .where("workspace_id", workspaceId)
            .select("id", "name", "type", "status", "offer")
            .orderBy("created_at", "desc")
            .limit(50),
    ]);

    return {
        leads,
        totalCount: Number(countRow?.count || 0),
        page,
        limit,
        campaigns: campaigns.map((c) => {
            const parsedOffer = campaignRow.shape.offer.safeParse(c.offer);
            const firstPersona =
                parsedOffer.success && parsedOffer.data[0]?.buyer_personas?.[0]
                    ? parsedOffer.data[0].buyer_personas[0].persona_name
                    : null;
            return {
                id: c.id as string,
                name: c.name as string,
                type: c.type as string,
                status: c.status as string,
                defaultBuyerPersonaName: firstPersona,
            };
        }),
    };
}

export async function updateScraperLead(
    workspaceId: string,
    leadId: string,
    patch: {
        status?: "new" | "ready" | "queued" | "sent" | "replied" | "skip";
        email?: string | null;
        email_status?: "valid" | "risky" | "invalid" | "none";
        first_name?: string | null;
        last_name?: string | null;
        role?: string | null;
        linkedin_url?: string | null;
        need_summary?: string;
        reason?: string;
    },
) {
    const existing = await pg<dbTypes.ScraperLeads>(dbTypes.Table.ScraperLeads)
        .where({ id: leadId, workspace_id: workspaceId })
        .first();

    if (!existing) {
        throw new ApiError({
            status: 404,
            message: "Scraper lead not found",
        });
    }

    const updateFields: Record<string, unknown> = {
        updated_at: new Date(),
    };
    if (patch.status !== undefined) {updateFields.status = patch.status;}
    if (patch.email !== undefined) {
        updateFields.email = patch.email ? patch.email.trim().toLowerCase() : null;
        if (patch.email && patch.email_status === undefined && existing.email_status === "none") {
            updateFields.email_status = "risky";
        }
    }
    if (patch.email_status !== undefined) {
        updateFields.email_status = patch.email_status;
    }
    if (patch.first_name !== undefined) {updateFields.first_name = patch.first_name;}
    if (patch.last_name !== undefined) {updateFields.last_name = patch.last_name;}
    if (patch.role !== undefined) {updateFields.role = patch.role;}
    if (patch.linkedin_url !== undefined) {updateFields.linkedin_url = patch.linkedin_url;}
    if (patch.need_summary !== undefined) {updateFields.need_summary = patch.need_summary;}
    if (patch.reason !== undefined) {updateFields.reason = patch.reason;}

    const [updated] = await pg<dbTypes.ScraperLeads>(dbTypes.Table.ScraperLeads)
        .where({ id: leadId, workspace_id: workspaceId })
        .update(updateFields)
        .returning("*");

    return updated;
}

export async function getScraperRunsAndQueueStatus(workspaceId: string) {
    // Expire orphaned runs left in "running" state after a worker crash/restart
    await pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
        .where({ workspace_id: workspaceId, status: "running" })
        .andWhere("started_at", "<", pg.raw("NOW() - INTERVAL '5 minutes'"))
        .update({
            status: "failed",
            finished_at: new Date(),
            errors: JSON.stringify(["Run interrupted or worker stopped"]),
        });

    const [runs, pendingRawRow, queuedJobsResult, statsRow] = await Promise.all([
        pg<dbTypes.ScraperRuns>(dbTypes.Table.ScraperRuns)
            .where("workspace_id", workspaceId)
            .orderBy("started_at", "desc")
            .limit(20),
        pg<dbTypes.ScraperRawItems>(dbTypes.Table.ScraperRawItems)
            .where({ workspace_id: workspaceId, processed: false })
            .count<{ count: string }>("* as count")
            .first(),
        pg.raw(
            `
            SELECT
                j.id::text,
                t.identifier AS task_name,
                j.payload,
                j.locked_at,
                j.attempts,
                j.max_attempts,
                j.last_error,
                j.run_at
            FROM graphile_worker._private_jobs j
            JOIN graphile_worker._private_tasks t ON j.task_id = t.id
            WHERE t.identifier IN ('runLeadScraperCollector', 'runLeadScraperPipeline')
              AND (
                (j.locked_at IS NOT NULL AND j.locked_at > NOW() - INTERVAL '5 minutes')
                OR (
                  j.attempts < j.max_attempts
                  AND j.last_error IS NULL
                  AND j.run_at <= NOW() + INTERVAL '1 minute'
                  AND j.created_at > NOW() - INTERVAL '5 minutes'
                )
              )
            ORDER BY j.created_at DESC
            LIMIT 10
            `,
        ),
        pg(dbTypes.Table.ScraperLeads)
            .where("workspace_id", workspaceId)
            .select(
                pg.raw("COUNT(*)::int AS total"),
                pg.raw("COUNT(*) FILTER (WHERE tier = 'A')::int AS tier_a"),
                pg.raw("COUNT(*) FILTER (WHERE tier = 'B')::int AS tier_b"),
                pg.raw("COUNT(*) FILTER (WHERE status = 'ready')::int AS ready_count"),
                pg.raw(
                    "COUNT(*) FILTER (WHERE created_at > NOW() - INTERVAL '24 hours')::int AS created_24h",
                ),
            )
            .first(),
    ]);

    const queuedJobs =
        (queuedJobsResult?.rows as Array<Record<string, unknown>> | undefined) ??
        [];
    const statsObj = (statsRow ?? {}) as unknown as Record<string, unknown>;

    return {
        runs,
        pendingRawCount: Number(pendingRawRow?.count || 0),
        queuedJobs,
        summary: {
            totalLeads: Number(statsObj.total || 0),
            tierA: Number(statsObj.tier_a || 0),
            tierB: Number(statsObj.tier_b || 0),
            readyCount: Number(statsObj.ready_count || 0),
            created24h: Number(statsObj.created_24h || 0),
        },
    };
}

export async function triggerInstantScrape(
    workspaceId: string,
    input: {
        mode?: "collect_and_process" | "pipeline_only";
        source?: "all" | "product_hunt" | "techcrunch" | "hacker_news";
        streams?: Array<"seeking_freelancer" | "who_is_hiring" | "show_hn">;
        windowDays?: number;
        maxItems?: number;
        runPipelineNow?: boolean;
    },
) {
    const mode = input.mode ?? "collect_and_process";

    if (mode === "pipeline_only") {
        const payload = {
            workspaceId,
            triggerType: "manual",
            batchSize: 5,
            maxBatches: 10,
        };
        const jobKey = `instant-pipeline-${workspaceId}-${Date.now()}`;
        await pg.raw(
            `SELECT graphile_worker.add_job('runLeadScraperPipeline', ?::json, max_attempts => 1, job_key => ?::text, job_key_mode => 'replace')`,
            [JSON.stringify(payload), jobKey],
        );
        return {
            queued: true,
            task: "runLeadScraperPipeline",
            jobKey,
        };
    }

    const payload = {
        source: input.source ?? "all",
        workspaceId,
        triggerType: "manual",
        streams: input.streams,
        windowDays: input.windowDays,
        maxItems: input.maxItems ?? 30,
        runPipelineNow: input.runPipelineNow ?? true,
    };
    const jobKey = `instant-scrape-${workspaceId}-${payload.source}-${Date.now()}`;

    await pg.raw(
        `SELECT graphile_worker.add_job('runLeadScraperCollector', ?::json, max_attempts => 1, job_key => ?::text, job_key_mode => 'replace')`,
        [JSON.stringify(payload), jobKey],
    );

    return {
        queued: true,
        task: "runLeadScraperCollector",
        jobKey,
        payload,
    };
}

export async function pushScraperLeadsToCampaign(
    workspaceId: string,
    input: {
        leadIds: string[];
        campaignId: string;
        buyerPersonaName?: string;
    },
) {
    const campaign = await pg(dbTypes.Table.Campaigns)
        .where({ id: input.campaignId, workspace_id: workspaceId })
        .first();

    if (!campaign) {
        throw new ApiError({
            status: 404,
            message: "Target campaign not found",
        });
    }

    const parsedOffer = campaignRow.shape.offer.safeParse(campaign.offer);
    const personas =
        parsedOffer.success && parsedOffer.data[0]?.buyer_personas
            ? parsedOffer.data[0].buyer_personas
            : [];

    const selectedPersona =
        (input.buyerPersonaName
            ? personas.find((p) => p.persona_name === input.buyerPersonaName)
            : personas[0]) ?? personas[0] ?? null;

    if (!selectedPersona) {
        throw new ApiError({
            status: 400,
            message:
                "Selected campaign does not have a configured buyer persona yet",
        });
    }

    const leads = await pg<dbTypes.ScraperLeads>(dbTypes.Table.ScraperLeads)
        .where("workspace_id", workspaceId)
        .whereIn("id", input.leadIds);

    let pushed = 0;
    let newlyAddedToCampaign = 0;
    let skippedNoEmail = 0;

    for (const lead of leads) {
        if (!lead.email || lead.email_status === "invalid") {
            skippedNoEmail += 1;
            continue;
        }

        const normalizedEmail = lead.email.trim().toLowerCase();
        const mappedEmailStatus =
            lead.email_status === "valid"
                ? dbTypes.ContactEmailStatus.Verified
                : lead.email_status === "risky"
                  ? dbTypes.ContactEmailStatus.Guessed
                  : dbTypes.ContactEmailStatus.Unavailable;

        // 1. Reuse existing contact by email or create new scraper contact
        let contact = await pg<dbTypes.Contacts>(dbTypes.Table.Contacts)
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .first();

        if (!contact) {
            const fullName =
                [lead.first_name, lead.last_name].filter(Boolean).join(" ") ||
                null;
            const [insertedContact] = await pg<dbTypes.Contacts>(
                dbTypes.Table.Contacts,
            )
                .insert({
                    first_name: lead.first_name,
                    last_name: lead.last_name,
                    name: fullName,
                    email: normalizedEmail,
                    email_status: mappedEmailStatus,
                    company_name: lead.company_name,
                    country: lead.country,
                    title: lead.role,
                    linkedin_url: lead.linkedin_url,
                    website_url: lead.domain ? `https://${lead.domain}` : null,
                    source: "scraper",
                    source_id: lead.id,
                    source_post_url: lead.source_url,
                    intent_reason: lead.reason,
                })
                .returning("*");
            contact = insertedContact;
        }

        // 2. Sync CRM lead
        let crmLead = await pg<dbTypes.CrmLeads>(dbTypes.Table.CrmLeads)
            .where({ workspace_id: workspaceId })
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .first();

        if (!crmLead) {
            const [insertedCrm] = await pg<dbTypes.CrmLeads>(
                dbTypes.Table.CrmLeads,
            )
                .insert({
                    workspace_id: workspaceId,
                    email: normalizedEmail,
                    first_name: lead.first_name,
                    last_name: lead.last_name,
                    job_title: lead.role,
                    linkedin_url: lead.linkedin_url,
                    country: lead.country,
                    lead_status: "qualified",
                    lead_score: lead.score,
                    lead_source: `scraper:${lead.source}`,
                    qualification_notes: `${lead.need_summary} | ${lead.reason}`,
                    source_tables: ["scraper_leads"],
                    custom_fields: JSON.stringify({
                        source: lead.source,
                        source_url: lead.source_url,
                        need_summary: lead.need_summary,
                        reason: lead.reason,
                        service_match: lead.service_match,
                        tier: lead.tier,
                        score: lead.score,
                        funding_round: lead.funding_round,
                        funding_amount: lead.funding_amount,
                        buying_signals: lead.buying_signals,
                    }),
                })
                .returning("*");
            crmLead = insertedCrm;
        }

        // 3. Add to campaign_contacts (idempotent)
        const insertedCampaignContacts = await pg<dbTypes.CampaignContacts>(
            dbTypes.Table.CampaignContacts,
        )
            .insert({
                campaign_id: input.campaignId,
                contact_id: contact.id,
                workspace_id: workspaceId,
                buyer_persona: selectedPersona as unknown as dbTypes.CampaignContacts["buyer_persona"],
                next_action_status: dbTypes.ContactNextAction.SendEmail1,
                next_action_at: new Date(),
            })
            .onConflict(["campaign_id", "contact_id"])
            .ignore()
            .returning("contact_id");

        if (insertedCampaignContacts.length > 0) {
            newlyAddedToCampaign += 1;
        }

        // 4. Mark scraper_lead queued
        await pg<dbTypes.ScraperLeads>(dbTypes.Table.ScraperLeads)
            .where({ id: lead.id, workspace_id: workspaceId })
            .update({
                status: "queued",
                campaign_id: input.campaignId,
                contact_id: contact.id,
                crm_lead_id: crmLead.id,
                updated_at: new Date(),
            });

        pushed += 1;
    }

    // Update campaign lead_count and enqueue email generation if running
    const campaignContactCountRow = await pg<dbTypes.CampaignContacts>(
        dbTypes.Table.CampaignContacts,
    )
        .where({ campaign_id: input.campaignId })
        .count<{ count: string }>("* as count")
        .first();
    const actualCampaignContactCount = Number(
        campaignContactCountRow?.count || 0,
    );
    const updatedLeadCount = Math.max(
        Number(campaign.lead_count || 0) + newlyAddedToCampaign,
        actualCampaignContactCount,
    );

    if (updatedLeadCount !== Number(campaign.lead_count || 0)) {
        await pg<dbTypes.Campaigns>(dbTypes.Table.Campaigns)
            .where({ id: input.campaignId, workspace_id: workspaceId })
            .update({
                lead_count: updatedLeadCount,
                updated_at: new Date(),
            });
    }

    if (
        pushed > 0 &&
        (campaign.status === "Running" ||
            campaign.status === "Waiting for mailboxes" ||
            campaign.type === "Existing leads")
    ) {
        await pg.raw(
            `SELECT graphile_worker.add_job('generateCampaignEmails', json_build_object('campaignId', ?::text), job_key => 'generateCampaignEmails-' || ?::text, job_key_mode => 'unsafe_dedupe')`,
            [input.campaignId, input.campaignId],
        );
    }

    return {
        pushed,
        newlyAddedToCampaign,
        updatedLeadCount,
        skippedNoEmail,
    };
}

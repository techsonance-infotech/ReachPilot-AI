import pg from "@/server/services/db";

export type JobStatusFilter = "all" | "running" | "pending" | "scheduled" | "failed";

export interface RawGraphileJobRow {
    id: string;
    task_name: string;
    queue_name: string | null;
    key: string | null;
    priority: number;
    run_at: string;
    attempts: number;
    max_attempts: number;
    last_error: string | null;
    locked_at: string | null;
    locked_by: string | null;
    is_available: boolean;
    payload: unknown;
    created_at?: string;
    updated_at?: string;
}

export interface GraphileJobStats {
    totalJobs: number;
    runningJobs: number;
    pendingJobs: number;
    scheduledJobs: number;
    failedJobs: number;
}

/**
 * Fetch overview counters for Graphile Worker jobs
 */
export async function getGraphileJobStats(): Promise<GraphileJobStats> {
    const result = await pg.raw(`
        SELECT 
            COUNT(*)::int AS total,
            COUNT(CASE WHEN j.locked_at IS NOT NULL THEN 1 END)::int AS running,
            COUNT(CASE WHEN (j.last_error IS NOT NULL OR j.attempts >= j.max_attempts) THEN 1 END)::int AS failed,
            COUNT(CASE WHEN j.locked_at IS NULL AND j.run_at > NOW() AND (j.last_error IS NULL AND j.attempts < j.max_attempts) THEN 1 END)::int AS scheduled,
            COUNT(CASE WHEN j.locked_at IS NULL AND j.run_at <= NOW() AND (j.last_error IS NULL AND j.attempts < j.max_attempts) THEN 1 END)::int AS pending
        FROM graphile_worker._private_jobs j
    `);

    const rows = result?.rows || result || [];
    const row = rows[0] || {};
    return {
        totalJobs: row.total || 0,
        runningJobs: row.running || 0,
        pendingJobs: row.pending || 0,
        scheduledJobs: row.scheduled || 0,
        failedJobs: row.failed || 0,
    };
}

/**
 * Fetch Graphile Worker jobs with filters, pagination, and search
 */
export async function getGraphileJobs(params: {
    status?: JobStatusFilter;
    taskName?: string;
    search?: string;
    limit?: number;
    offset?: number;
}): Promise<{ jobs: RawGraphileJobRow[]; totalCount: number }> {
    const { status = "all", taskName, search, limit = 50, offset = 0 } = params;

    const whereClauses: string[] = [];
    const bindings: (string | number)[] = [];

    if (status === "running") {
        whereClauses.push("j.locked_at IS NOT NULL");
    } else if (status === "failed") {
        whereClauses.push("(j.last_error IS NOT NULL OR j.attempts >= j.max_attempts)");
    } else if (status === "scheduled") {
        whereClauses.push("j.locked_at IS NULL AND j.run_at > NOW() AND (j.last_error IS NULL AND j.attempts < j.max_attempts)");
    } else if (status === "pending") {
        whereClauses.push("j.locked_at IS NULL AND j.run_at <= NOW() AND (j.last_error IS NULL AND j.attempts < j.max_attempts)");
    }

    if (taskName) {
        bindings.push(taskName);
        whereClauses.push("t.identifier = ?");
    }

    if (search && search.trim()) {
        const searchTerm = `%${search.trim()}%`;
        bindings.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
        whereClauses.push(`(
            j.id::text ILIKE ?
            OR j.key ILIKE ?
            OR t.identifier ILIKE ?
            OR j.payload::text ILIKE ?
            OR j.last_error ILIKE ?
        )`);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(" AND ")}` : "";

    // Count query
    const countSql = `
        SELECT COUNT(*)::int AS count
        FROM graphile_worker._private_jobs j
        JOIN graphile_worker._private_tasks t ON j.task_id = t.id
        LEFT JOIN graphile_worker._private_job_queues q ON j.job_queue_id = q.id
        ${whereSql}
    `;
    const countResult = bindings.length > 0 ? await pg.raw(countSql, bindings) : await pg.raw(countSql);
    const countRows = countResult?.rows || countResult || [];
    const totalCount = countRows[0]?.count || 0;

    // Jobs query
    const dataBindings = [...bindings, limit, offset];
    const dataSql = `
        SELECT 
            j.id, 
            t.identifier AS task_name, 
            j.payload, 
            j.priority,
            j.run_at,
            j.attempts,
            j.max_attempts,
            j.last_error,
            j.key,
            q.queue_name,
            j.locked_at,
            j.locked_by,
            j.is_available,
            j.created_at,
            j.updated_at
        FROM graphile_worker._private_jobs j
        JOIN graphile_worker._private_tasks t ON j.task_id = t.id
        LEFT JOIN graphile_worker._private_job_queues q ON j.job_queue_id = q.id
        ${whereSql}
        ORDER BY 
            CASE WHEN j.locked_at IS NOT NULL THEN 0 ELSE 1 END,
            CASE WHEN (j.last_error IS NOT NULL OR j.attempts >= j.max_attempts) THEN 0 ELSE 1 END,
            j.run_at ASC
        LIMIT ? OFFSET ?
    `;

    const dataResult = await pg.raw(dataSql, dataBindings);
    const jobs = dataResult?.rows || dataResult || [];

    return {
        jobs,
        totalCount,
    };
}

/**
 * Reschedule / Retry a specific job
 */
export async function retryGraphileJob(jobId: string): Promise<boolean> {
    const result = await pg.raw(
        `SELECT * FROM graphile_worker.reschedule_jobs(ARRAY[?::bigint], run_at := NOW(), attempts := 0);`,
        [jobId],
    );
    const rows = result?.rows || result || [];
    return rows.length > 0;
}

/**
 * Delete / Cancel a specific job
 */
export async function deleteGraphileJob(jobId: string): Promise<boolean> {
    const result = await pg.raw(
        `DELETE FROM graphile_worker._private_jobs WHERE id = ?::bigint RETURNING id;`,
        [jobId],
    );
    const rows = result?.rows || result || [];
    return rows.length > 0;
}

export interface ScheduledCampaignEmailRow {
    id: string;
    campaignId: string;
    campaignName: string;
    toEmail: string[];
    fromEmail: string;
    sendAt: string;
    subject: string;
    sequenceNumber: number;
    mailboxEmail: string;
}

interface RawScheduledEmailQueryResult {
    id: string | number;
    campaign_id: string;
    campaign_name: string;
    to_email: string[] | string;
    from_email: string;
    send_at: string;
    subject: string | null;
    sequence_number: number | null;
    mailbox_email: string | null;
}

/**
 * Fetch upcoming scheduled emails from the emails pipeline table
 */
export async function getScheduledCampaignEmails(workspaceId?: string): Promise<{
    emails: ScheduledCampaignEmailRow[];
    totalCount: number;
}> {
    const whereClauses: string[] = ["e.status = 'Scheduled'"];
    const bindings: (string | number)[] = [];

    if (workspaceId) {
        whereClauses.push("c.workspace_id = ?");
        bindings.push(workspaceId);
    }

    const whereSql = `WHERE ${whereClauses.join(" AND ")}`;

    const countSql = `
        SELECT COUNT(*)::int AS count
        FROM emails e
        JOIN campaigns c ON e.campaign_id = c.id
        ${whereSql}
    `;
    const countResult = bindings.length > 0 ? await pg.raw(countSql, bindings) : await pg.raw(countSql);
    const totalCount = (countResult?.rows || countResult || [])[0]?.count || 0;

    const dataSql = `
        SELECT 
            e.id,
            e.campaign_id,
            c.name AS campaign_name,
            e.to_email,
            e.from_email,
            e.send_at,
            e.subject,
            e.sequence_number,
            m.email AS mailbox_email
        FROM emails e
        JOIN campaigns c ON e.campaign_id = c.id
        LEFT JOIN mailboxes m ON e.mailbox_id = m.id
        ${whereSql}
        ORDER BY 
            CASE WHEN e.send_at >= NOW() - INTERVAL '1 day' THEN 0 ELSE 1 END,
            e.send_at ASC
        LIMIT 50
    `;
    const dataResult = bindings.length > 0 ? await pg.raw(dataSql, bindings) : await pg.raw(dataSql);
    const rows = (dataResult?.rows || dataResult || []) as RawScheduledEmailQueryResult[];

    const emails: ScheduledCampaignEmailRow[] = rows.map((r) => ({
        id: String(r.id),
        campaignId: r.campaign_id,
        campaignName: r.campaign_name,
        toEmail: Array.isArray(r.to_email) ? r.to_email : [r.to_email],
        fromEmail: r.from_email,
        sendAt: r.send_at,
        subject: r.subject || "No subject",
        sequenceNumber: r.sequence_number || 1,
        mailboxEmail: r.mailbox_email || r.from_email,
    }));

    return { emails, totalCount };
}

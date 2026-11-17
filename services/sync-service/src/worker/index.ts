import { run, parseCronItems, makeWorkerUtils } from "graphile-worker";
import config from "@/config";
import { forceShutdownPlugin } from "@/worker/plugins";
import { syncHubspotTask } from "@/tasks/syncHubspot/task";
import { scheduleSyncHubspotTask } from "@/tasks/scheduleSyncHubspot/task";
import { scheduleSyncSalesforceTask } from "@/tasks/scheduleSyncSalesforce/task";
import { syncSalesforceTask } from "@/tasks/syncSalesforce/task";
import { Pool } from "pg";
import log from "@/utils/log";

export enum JobTypes {
    SyncHubspot = "syncHubspot",
    ScheduleSyncHubspot = "scheduleSyncHubspot",
    SyncSalesforce = "syncSalesforce",
    ScheduleSyncSalesforce = "scheduleSyncSalesforce",
}

let workerUtilsPromise: ReturnType<typeof makeWorkerUtils> | null = null;

const pgPool = new Pool({
    connectionString: config.db.URL,
    min: 0,
    max: 2,
});

pgPool.on("error", (err) => {
    log.error("PG pool error", { err });
    process.kill(0, "SIGKILL");
});

export async function startGraphileWorker() {
    const runner = await run({
        preset: { plugins: [forceShutdownPlugin] },
        pgPool,
        concurrency: 13,
        noHandleSignals: false,
        pollInterval: 1_000,
        noPreparedStatements: true,
        parsedCronItems: parseCronItems([
            {
                task: JobTypes.ScheduleSyncHubspot,
                match: config.cron.HUBSPOT_SYNC_SCHEDULE,
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.ScheduleSyncHubspot,
                },
            },
            {
                task: JobTypes.ScheduleSyncSalesforce,
                match: config.cron.SALESFORCE_SYNC_SCHEDULE,
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.ScheduleSyncSalesforce,
                },
            },
        ]),
        taskList: {
            [JobTypes.ScheduleSyncHubspot]: scheduleSyncHubspotTask,
            [JobTypes.SyncHubspot]: syncHubspotTask,
            [JobTypes.ScheduleSyncSalesforce]: scheduleSyncSalesforceTask,
            [JobTypes.SyncSalesforce]: syncSalesforceTask,
        },
    });

    await runner.promise;
}

export function createWorkerUtils() {
    if (!workerUtilsPromise) {
        workerUtilsPromise = makeWorkerUtils({
            pgPool,
        });
    }
    return workerUtilsPromise;
}

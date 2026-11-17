import {
    run,
    parseCronItems,
    makeWorkerUtils,
    TaskSpec,
} from "graphile-worker";
import config from "@/config";
import { forceShutdownPlugin } from "@/workers/plugins";
import { scheduleCampaignVideoProcessingTask } from "@/tasks/scheduleCampaignVideoProcessing/task";
import { processCampaignVideoTask } from "@/tasks/processCampaignVideo/task";
import { Pool } from "pg";
import log from "@/services/log";

export enum JobTypes {
    ScheduleCampaignVideoProcessing = "scheduleCampaignVideoProcessing",
    ProcessCampaignVideo = "processCampaignVideo",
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
        concurrency: 1,
        noHandleSignals: false,
        pollInterval: 1_000,
        noPreparedStatements: true,
        parsedCronItems: parseCronItems([
            {
                task: JobTypes.ScheduleCampaignVideoProcessing,
                match: "* * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.ScheduleCampaignVideoProcessing,
                },
            },
        ]),
        taskList: {
            [JobTypes.ScheduleCampaignVideoProcessing]:
                scheduleCampaignVideoProcessingTask,
            [JobTypes.ProcessCampaignVideo]: processCampaignVideoTask,
        },
    });

    await runner.promise;

    log.info("Graphile worker stopped");
}

export function createWorkerUtils() {
    if (!workerUtilsPromise) {
        workerUtilsPromise = makeWorkerUtils({
            pgPool,
        });
    }
    return workerUtilsPromise;
}

export async function addJob<T>(
    identifier: string,
    payload: T & { campaignId?: string },
    options?: TaskSpec,
) {
    const worker = await createWorkerUtils();

    return worker.addJob(identifier, payload, options);
}

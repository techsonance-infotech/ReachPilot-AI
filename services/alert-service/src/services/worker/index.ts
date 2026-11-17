import { run, parseCronItems, makeWorkerUtils } from "graphile-worker";
import config from "@/config";
import { forceShutdownPlugin } from "@/services/worker/plugins";
import { dailyPingTask } from "@/tasks/dailyPing/task";
import { alertForLateCampaignsTask } from "@/tasks/alertForLateCampaigns/task";
import { alertForInactiveCampaignsTask } from "@/tasks/alertForInactiveCampaigns/task";
import { alertForUnsentEmailsTask } from "@/tasks/alertForUnsentEmails/task";
import { sendApolloUsageReportTask } from "@/tasks/sendApolloUsageReport/task";
import { sendMailboxConnectionStatusesReportTask } from "@/tasks/sendMailboxConnectionStatusesReport/task";
import { Pool } from "pg";
import log from "@/utils/log";

let workerUtilsPromise: ReturnType<typeof makeWorkerUtils> | null = null;

export enum JobTypes {
    DailyPing = "DailyPing",
    AlertForLateCampaigns = "AlertForLateCampaigns",
    AlertForInactiveCampaigns = "AlertForInactiveCampaigns",
    AlertForUnsentEmails = "AlertForUnsentEmails",
    SendApolloUsageReport = "SendApolloUsageReport",
    SendMailboxConnectionStatusesReport = "SendMailboxConnectionStatusesReport",
}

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
        concurrency: 2,
        noHandleSignals: false,
        pollInterval: 1_000,
        noPreparedStatements: true,
        parsedCronItems: parseCronItems([
            {
                task: JobTypes.DailyPing,
                match: "0 0 * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.DailyPing,
                },
            },

            {
                task: JobTypes.AlertForLateCampaigns,
                match: "0 8 * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.AlertForLateCampaigns,
                },
            },
            {
                task: JobTypes.AlertForInactiveCampaigns,
                match: "* * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.AlertForInactiveCampaigns,
                },
            },
            {
                task: JobTypes.AlertForUnsentEmails,
                match: "*/5 * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.AlertForUnsentEmails,
                },
            },
            {
                task: JobTypes.SendApolloUsageReport,
                match: "0 0 * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.SendApolloUsageReport,
                },
            },
            {
                task: JobTypes.SendMailboxConnectionStatusesReport,
                match: "0 0 1 * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.SendMailboxConnectionStatusesReport,
                },
            },
        ]),
        taskList: {
            [JobTypes.DailyPing]: dailyPingTask,
            [JobTypes.AlertForLateCampaigns]: alertForLateCampaignsTask,
            [JobTypes.AlertForInactiveCampaigns]: alertForInactiveCampaignsTask,
            [JobTypes.AlertForUnsentEmails]: alertForUnsentEmailsTask,
            [JobTypes.SendApolloUsageReport]: sendApolloUsageReportTask,
            [JobTypes.SendMailboxConnectionStatusesReport]:
                sendMailboxConnectionStatusesReportTask,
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

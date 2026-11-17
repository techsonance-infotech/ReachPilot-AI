import { makeWorkerUtils, parseCronItems, run } from "graphile-worker";
import { sendEmailsTask } from "@/tasks/sendEmails/task";
import config from "@/config";
import { GraphileTasks } from "@/services/graphile/tasks";
import { syncEmailsTask } from "@/tasks/syncEmails/task";
import log from "@/utils/log";
import { scheduleEmailSendTask } from "@/tasks/scheduleEmailSend/task";
import { scheduleEmailSyncTask } from "@/tasks/scheduleEmailSync/task";
import { sendSystemEmailsTask } from "@/tasks/sendSystemEmails/task";
import { createEmailProxyTask } from "@/tasks/createEmailProxy/task";
import { scheduleEmailProxyTasks } from "@/tasks/scheduleEmailProxyTasks/task";
import { stopUnusedEmailProxiesTask } from "@/tasks/stopEmailProxy/task";
import { startStoppedEmailProxiesTask } from "@/tasks/startEmailProxy/task";
import { forceShutdownPlugin } from "@/services/graphile/plugins";
import { Pool } from "pg";
import { rotateEmailProxyTask } from "@/tasks/rotateEmailProxy/task";

let workerUtilsPromise: ReturnType<typeof makeWorkerUtils> | null = null;

const pgPool = new Pool({
    connectionString: config.db.URL,
    min: 0,
    max: 20,
});
pgPool.on("error", (err) => {
    log.error("PG pool error", { err });
    process.kill(0, "SIGKILL");
});

export function createWorkerUtils() {
    if (!workerUtilsPromise) {
        workerUtilsPromise = makeWorkerUtils({
            pgPool,
        });
    }
    return workerUtilsPromise;
}

export async function start() {
    const runner = await run({
        preset: { plugins: [forceShutdownPlugin] },
        pgPool,
        concurrency: 10,
        pollInterval: 1_000,
        noPreparedStatements: true,
        parsedCronItems: parseCronItems(
            [
                config.emailProxy.DISABLED
                    ? undefined
                    : {
                          task: GraphileTasks.ScheduleEmailProxyTasks,
                          match: config.cron
                              .SCHEDULE_EMAIL_PROXY_TASKS_SCHEDULE,
                          options: {
                              backfillPeriod: 0,
                              maxAttempts: 1,
                              jobKey: GraphileTasks.ScheduleEmailProxyTasks,
                          },
                      },
                config.app.DISABLE_SYNC
                    ? undefined
                    : {
                          task: GraphileTasks.ScheduleEmailSync,
                          match: config.cron.SYNC_SCHEDULE,
                          options: {
                              backfillPeriod: 0,
                              maxAttempts: 1,
                              jobKey: GraphileTasks.ScheduleEmailSync,
                          },
                      },
                config.app.DISABLE_SEND
                    ? undefined
                    : {
                          task: GraphileTasks.ScheduleEmailSend,
                          match: config.cron.SEND_SCHEDULE,
                          options: {
                              backfillPeriod: 0,
                              maxAttempts: 1,
                              jobKey: GraphileTasks.ScheduleEmailSend,
                          },
                      },
                {
                    task: GraphileTasks.SendSystemEmails,
                    match: config.cron.SEND_SYSTEM_SCHEDULE,
                    options: {
                        backfillPeriod: 0,
                        maxAttempts: 1,
                        jobKey: GraphileTasks.SendSystemEmails,
                    },
                },
            ].filter((item) => item !== undefined),
        ),
        taskList: {
            [GraphileTasks.ScheduleEmailSend]: config.app.DISABLE_SEND
                ? undefined
                : scheduleEmailSendTask,
            [GraphileTasks.ScheduleEmailSync]: config.app.DISABLE_SYNC
                ? undefined
                : scheduleEmailSyncTask,
            [GraphileTasks.SyncEmails]: config.app.DISABLE_SYNC
                ? undefined
                : syncEmailsTask,
            [GraphileTasks.SendEmails]: config.app.DISABLE_SEND
                ? undefined
                : sendEmailsTask,
            [GraphileTasks.ScheduleEmailProxyTasks]: config.emailProxy.DISABLED
                ? undefined
                : scheduleEmailProxyTasks,
            [GraphileTasks.SendSystemEmails]: sendSystemEmailsTask,
            [GraphileTasks.CreateEmailProxy]: createEmailProxyTask,
            [GraphileTasks.StopEmailProxy]: stopUnusedEmailProxiesTask,
            [GraphileTasks.StartEmailProxy]: startStoppedEmailProxiesTask,
            [GraphileTasks.RotateEmailProxy]: rotateEmailProxyTask,
        },
    });

    await runner.promise;

    log.info("Graphile worker stopped");
}

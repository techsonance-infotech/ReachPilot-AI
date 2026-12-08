import {
    run,
    parseCronItems,
    makeWorkerUtils,
    TaskSpec,
} from "graphile-worker";
import config from "@/config";
import { updateCampaignStatus } from "@/tasks/updateCampaignStatus/task";
import { generateCampaignLeadsTask } from "@/tasks/generateCampaignLeads/task";
import { enrichLeadsTask } from "@/tasks/enrichLeads/task";
import { generateEmailsTask } from "@/tasks/generateEmails/task";
import { submitVideoBatchTask } from "@/tasks/submitVideoBatch/task";
import { JobTypes } from "@/models/jobs";
import { getWorkspaceByCampaignId } from "@/tasks/scheduleCampaignProcessing/database";
import { scheduleCampaignProcessingTask } from "@/tasks/scheduleCampaignProcessing/task";
import { forceShutdownPlugin } from "@/workers/plugins";
import { sendTestEmailsTask } from "@/tasks/sendTestEmails/task";
import { addLeadsToExistingCampaignTask } from "@/tasks/addLeadsToExistingCampaign/task";
import {
    addContactToTriggerCampaignTask,
    addContactToCampaignTask,
} from "@/tasks/addContactToTriggerCampaign/task";
import { processWorkflowTask } from "@/tasks/processWorkflow/task";
import { scanCompletedContactsTask } from "@/tasks/scanCompletedContacts/task";
import { processVisitorListWorkflowTask } from "@/tasks/processVisitorListWorkflow/task";
import { rotateMailboxEmailsTask } from "@/tasks/rotateMailboxEmails/task";
import {
    launchCampaignTask,
    linkEmailReplyTask,
    followEmailReplyTask,
} from "@/tasks/queueBridge/task";
import { runLeadScraperCollectorTask } from "@/tasks/runLeadScraperCollector/task";
import { runLeadScraperPipelineTask } from "@/tasks/runLeadScraperPipeline/task";
import { buildScraperCronItems } from "@/workers/scraperCrons";
import { Pool } from "pg";
import log from "@/utils/log";

let workerUtilsPromise: ReturnType<typeof makeWorkerUtils> | null = null;

const pgPool = new Pool({
    connectionString: config.db.URL,
    min: 0,
    max: 5,
});

pgPool.on("error", (err) => {
    log.error("PG pool error", { err });
    process.kill(process.pid, "SIGKILL");
});

export async function startGraphileWorker() {
    const runner = await run({
        preset: { plugins: [forceShutdownPlugin] },
        pgPool,
        concurrency: 7,
        noHandleSignals: false,
        pollInterval: 1_000,
        noPreparedStatements: true,
        parsedCronItems: parseCronItems([
            {
                task: JobTypes.ScheduleCampaignProcessing,
                match: config.campaigns.cronScheduleProcessCampaignSequence,
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.ScheduleCampaignProcessing,
                },
            },
            {
                task: JobTypes.UpdateCampaignStatus,
                match: "*/3 * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.UpdateCampaignStatus,
                },
            },
            {
                task: JobTypes.SendTestEmails,
                match: "*/1 * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.SendTestEmails,
                },
            },
            {
                task: JobTypes.ScanCompletedContacts,
                match: "*/5 * * * *",
                options: {
                    backfillPeriod: 0,
                    maxAttempts: 1,
                    jobKey: JobTypes.ScanCompletedContacts,
                },
            },
            ...buildScraperCronItems(),
        ]),
        taskList: {
            [JobTypes.ScheduleCampaignProcessing]:
                scheduleCampaignProcessingTask,
            [JobTypes.GenerateCampaignLeads]: generateCampaignLeadsTask,
            [JobTypes.EnrichCampaignLeads]: enrichLeadsTask,
            [JobTypes.GenerateCampaignEmails]: generateEmailsTask,
            [JobTypes.UpdateCampaignStatus]: updateCampaignStatus,
            [JobTypes.SubmitVideoBatchJob]: submitVideoBatchTask,
            [JobTypes.SendTestEmails]: sendTestEmailsTask,
            [JobTypes.AddLeadsToExistingCampaign]:
                addLeadsToExistingCampaignTask,
            [JobTypes.AddContactToTriggerCampaign]:
                addContactToTriggerCampaignTask,
            [JobTypes.AddContactToCampaign]: addContactToCampaignTask,
            [JobTypes.ProcessWorkflow]: processWorkflowTask,
            [JobTypes.ScanCompletedContacts]: scanCompletedContactsTask,
            [JobTypes.ProcessVisitorListWorkflow]:
                processVisitorListWorkflowTask,
            [JobTypes.RotateMailboxEmails]: rotateMailboxEmailsTask,
            [JobTypes.LaunchCampaign]: launchCampaignTask,
            [JobTypes.LinkEmailReply]: linkEmailReplyTask,
            [JobTypes.FollowEmailReply]: followEmailReplyTask,
            [JobTypes.RunLeadScraperCollector]: runLeadScraperCollectorTask,
            [JobTypes.RunLeadScraperPipeline]: runLeadScraperPipelineTask,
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

// This is a helper job to ensure that only one job of a type is run per campaign
// For generating emails make sure it's run one at a time on a workspace level
export async function addJob<T>(
    identifier: string,
    payload: T & { campaignId?: string },
    options?: TaskSpec,
) {
    const worker = await createWorkerUtils();

    if (
        payload.campaignId &&
        (identifier === JobTypes.GenerateCampaignLeads ||
            identifier === JobTypes.EnrichCampaignLeads ||
            identifier === JobTypes.GenerateCampaignEmails)
    ) {
        switch (identifier) {
            case JobTypes.GenerateCampaignLeads:
            case JobTypes.EnrichCampaignLeads:
                // Run one of this job at a time across the whole app
                options = {
                    ...options,
                    queueName: identifier,
                    jobKey: `${identifier}-${payload.campaignId}`,
                };
                break;
            // Run one of this job at a time per workspace
            case JobTypes.GenerateCampaignEmails: {
                const workspace = await getWorkspaceByCampaignId(
                    payload.campaignId,
                );

                options = {
                    ...options,
                    queueName: `${JobTypes.GenerateCampaignEmails}-${workspace.workspace_id}`,
                    jobKey: `${JobTypes.GenerateCampaignEmails}-${workspace.workspace_id}`,
                };
            }
        }
    }

    return worker.addJob(identifier, payload, options);
}

import { addJob } from "./src/workers";
import { JobTypes } from "./src/models/jobs";
import log from "./src/utils/log";
import { createWorkerUtils } from "./src/workers";

async function run(): Promise<void> {
    // First parameter is now task type, second is payload (usually campaign ID)
    const taskType = process.argv[2];
    const payloadParam = process.argv[3];

    if (!taskType) {
        printUsage();
        process.exit(1);
    }

    // Verify task type is valid
    if (!Object.values(JobTypes).includes(taskType as JobTypes)) {
        log.error(`Invalid task type: ${taskType}`);
        log.info("Available task types:");
        Object.values(JobTypes).forEach((type) => log.info(`- ${type}`));
        process.exit(1);
    }

    // Create appropriate payload based on task type
    let payload: Record<string, unknown> = {};
    let jobKey: string | undefined;

    // Determine which tasks require a campaign ID
    const requiresCampaignId = [
        JobTypes.GenerateCampaignLeads,
        JobTypes.EnrichCampaignLeads,
        JobTypes.GenerateCampaignEmails,
        JobTypes.SubmitVideoBatchJob,
    ];

    const requiresMailboxId = [JobTypes.RotateMailboxEmails];

    if (requiresCampaignId.includes(taskType as JobTypes) && !payloadParam) {
        log.error(`Task type '${taskType}' requires a campaign ID parameter`);
        process.exit(1);
    }

    if (requiresMailboxId.includes(taskType as JobTypes) && !payloadParam) {
        log.error(`Task type '${taskType}' requires a mailbox ID parameter`);
        process.exit(1);
    }

    // Create the appropriate payload based on task type
    switch (taskType) {
        // Tasks that require campaign ID
        case JobTypes.GenerateCampaignLeads:
        case JobTypes.EnrichCampaignLeads:
        case JobTypes.GenerateCampaignEmails:
        case JobTypes.SubmitVideoBatchJob:
            payload = { campaignId: payloadParam };
            jobKey = `${taskType}-${payloadParam}`;
            break;

        case JobTypes.RotateMailboxEmails:
            payload = { mailboxId: payloadParam };
            jobKey = `${taskType}-${payloadParam}`;
            break;

        // Tasks that don't typically need additional parameters
        case JobTypes.ScheduleCampaignProcessing:
        case JobTypes.SendTestEmails:
            payload = payloadParam ? { data: payloadParam } : {};
            jobKey = `${taskType}-${Date.now()}`;
            break;

        // Default case for any new task types that might be added in the future
        default:
            payload = payloadParam ? { data: payloadParam } : {};
            jobKey = `${taskType}-${Date.now()}`;
    }

    log.info(`Adding job: ${taskType}`, { payload, jobKey });

    try {
        const result = await addJob(taskType as JobTypes, payload, {
            priority: 10,
            jobKey,
        });

        log.info("Job added successfully:", { result });

        // Verify job was really added to the queue
        log.info("Verifying job in queue...");
        const workerUtils = await createWorkerUtils();

        // Query the database to find the job by key
        const jobs = await workerUtils.withPgClient(async (client) => {
            const jobsByKey = await client.query(
                `SELECT * FROM graphile_worker.jobs 
                WHERE key = $1 OR id = $2
                ORDER BY created_at DESC 
                LIMIT 1`,
                [jobKey, result.id],
            );

            return jobsByKey.rows;
        });

        if (jobs && jobs.length > 0) {
            log.info(`✅ Verified job exists in queue:`, {
                id: jobs[0].id,
                key: jobs[0].key,
                task_identifier: jobs[0].task_identifier,
                is_available: jobs[0].is_available,
                run_at: jobs[0].run_at,
                locked_at: jobs[0].locked_at,
                locked_by: jobs[0].locked_by,
                attempts: jobs[0].attempts,
            });
        } else {
            log.error(
                `❌ Job not found in queue! It might have been processed immediately or there's an issue.`,
            );

            // Check if there are any jobs for this task type
            const allJobsForType = await workerUtils.withPgClient(
                async (client) => {
                    const query = await client.query(
                        `SELECT * FROM graphile_worker.jobs 
                    WHERE task_identifier = $1
                    ORDER BY created_at DESC 
                    LIMIT 5`,
                        [taskType],
                    );

                    return query.rows;
                },
            );

            if (allJobsForType && allJobsForType.length > 0) {
                log.info(
                    `Found ${allJobsForType.length} other jobs for task type '${taskType}':`,
                    allJobsForType.map((job) => ({
                        id: job.id,
                        key: job.key,
                        is_available: job.is_available,
                        locked_at: job.locked_at,
                        attempts: job.attempts,
                    })),
                );
            } else {
                log.info(`No jobs found for task type '${taskType}'`);
            }

            // Check for completed jobs
            const completedJobs = await workerUtils.withPgClient(
                async (client) => {
                    const query = await client.query(
                        `SELECT * FROM graphile_worker.jobs_completed 
                    WHERE task_identifier = $1 AND key = $2
                    ORDER BY completed_at DESC 
                    LIMIT 5`,
                        [taskType, jobKey],
                    );

                    return query.rows;
                },
            );

            if (completedJobs && completedJobs.length > 0) {
                log.info(`⚠️ Job was completed immediately!`, {
                    completedJobs: completedJobs.map((job) => ({
                        id: job.id,
                        key: job.key,
                        completed_at: job.completed_at,
                        success: job.success,
                    })),
                });
            }
        }

        // Wait a moment for logs to flush before exiting
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    } catch (error) {
        log.error("Failed to add job:", { error, taskType, payload });
        process.exit(1);
    }
}

function printUsage() {
    log.info(`
Usage: npx tsx trigger-task.ts <taskType> [payload]

Arguments:
  taskType    The type of task to trigger (required)
              Available task types: ${Object.values(JobTypes).join(", ")}
              
  payload     Task-specific payload parameter (often a campaign ID)

Tasks requiring campaign ID:
  - ${JobTypes.GenerateCampaignLeads}
  - ${JobTypes.EnrichCampaignLeads}
  - ${JobTypes.GenerateCampaignEmails}
  - ${JobTypes.SubmitVideoBatchJob}

Tasks requiring mailbox ID:
  - ${JobTypes.RotateMailboxEmails}

Tasks that don't require parameters:
  - ${JobTypes.ScheduleCampaignProcessing}
  - ${JobTypes.SendTestEmails}

Examples:
  npx tsx trigger-task.ts ${JobTypes.GenerateCampaignLeads} 7fd7cfe0-a022-4610-8a32-faa4ccbb15dd
  npx tsx trigger-task.ts ${JobTypes.GenerateCampaignEmails} 7fd7cfe0-a022-4610-8a32-faa4ccbb15dd
  npx tsx trigger-task.ts ${JobTypes.SubmitVideoBatchJob} 7fd7cfe0-a022-4610-8a32-faa4ccbb15dd
  npx tsx trigger-task.ts ${JobTypes.RotateMailboxEmails} 550e8400-e29b-41d4-a716-446655440000
  npx tsx trigger-task.ts ${JobTypes.SendTestEmails}
  npx tsx trigger-task.ts ${JobTypes.ScheduleCampaignProcessing}
  `);
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    log.error("Unhandled Rejection at:", {
        promise,
        reason,
    });
    process.exit(1);
});

// Check if help flag is provided
if (process.argv.includes("--help") || process.argv.includes("-h")) {
    printUsage();
    process.exit(0);
}

run();

/**
 * Script to check for a specific job
 * Usage: npx tsx check-job.ts <job-key>
 */
import { createWorkerUtils } from "./src/workers";
import log from "./src/utils/log";

async function checkJob(): Promise<void> {
    try {
        const jobKey = process.argv[2];

        if (!jobKey) {
            log.info("Usage: npx tsx check-job.ts <job-key>");
            process.exit(1);
        }

        log.info(`Checking for job with key: ${jobKey}`);

        // Get a reference to the worker utils
        const workerUtils = await createWorkerUtils();

        // Check active jobs
        const result = await workerUtils.withPgClient(async (pgClient) => {
            // Get jobs with specific key
            const jobs = await pgClient.query(
                `
                SELECT 
                    j.id, 
                    t.identifier as task_name, 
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
                    j.is_available
                FROM 
                    graphile_worker._private_jobs j
                JOIN 
                    graphile_worker._private_tasks t ON j.task_id = t.id
                JOIN 
                    graphile_worker._private_job_queues q ON j.job_queue_id = q.id
                WHERE 
                    j.key = $1
            `,
                [jobKey],
            );

            return jobs.rows;
        });

        if (result.length === 0) {
            log.info(`No active jobs found with key: ${jobKey}`);

            // Check completed jobs - first check which table exists
            const completedTable = await workerUtils.withPgClient(
                async (pgClient) => {
                    try {
                        // First try the _private_jobs_completed table
                        const result = await pgClient.query(`
                        SELECT to_regclass('graphile_worker._private_jobs_completed') as table_name
                    `);

                        if (result.rows[0].table_name) {
                            return "graphile_worker._private_jobs_completed";
                        }

                        // Then try jobs_completed
                        const result2 = await pgClient.query(`
                        SELECT to_regclass('graphile_worker.jobs_completed') as table_name
                    `);

                        if (result2.rows[0].table_name) {
                            return "graphile_worker.jobs_completed";
                        }

                        return null;
                    } catch (error) {
                        log.error("Error checking completed jobs table:", {
                            error: error,
                        });
                        return null;
                    }
                },
            );

            if (!completedTable) {
                log.info(
                    "Could not find completed jobs table. Your Graphile Worker may not track completed jobs.",
                );
                log.info(
                    "Job may have been processed but not recorded in a completed table.",
                );
                return;
            }

            const completedResult = await workerUtils.withPgClient(
                async (pgClient) => {
                    const result = await pgClient.query(
                        `
                    SELECT *
                    FROM ${completedTable}
                    WHERE key = $1
                    ORDER BY completed_at DESC
                    LIMIT 5
                `,
                        [jobKey],
                    );

                    return result.rows;
                },
            );

            if (completedResult.length > 0) {
                log.info(
                    `Found ${completedResult.length} completed jobs with key: ${jobKey}`,
                );
                completedResult.forEach((job) => {
                    log.info(
                        `Job ${job.id} completed at ${job.completed_at}, success: ${job.success}`,
                        {
                            error: job.error,
                            duration: job.duration_ms,
                            attempts: job.attempts,
                        },
                    );
                });
            } else {
                log.info(
                    `No completed jobs found with key: ${jobKey} in ${completedTable}`,
                );

                // Also check if the job ID exists in the task
                const taskIdResult = await workerUtils.withPgClient(
                    async (pgClient) => {
                        const result = await pgClient.query(
                            `
                        SELECT id
                        FROM graphile_worker._private_tasks
                        WHERE identifier = $1
                    `,
                            [jobKey.split("-")[0]],
                        );

                        return result.rows;
                    },
                );

                if (taskIdResult.length > 0) {
                    log.info(
                        `Task type '${jobKey.split("-")[0]}' exists in the database with ID ${taskIdResult[0].id}`,
                    );
                } else {
                    log.info(
                        `Warning: Task type '${jobKey.split("-")[0]}' does not exist in the database!`,
                    );
                    log.info(
                        "This could indicate the job was never properly registered.",
                    );
                }
            }
        } else {
            log.info(`Found ${result.length} active jobs with key: ${jobKey}:`);

            result.forEach((job) => {
                const status = job.locked_at
                    ? `RUNNING (locked by ${job.locked_by} since ${job.locked_at})`
                    : job.is_available
                      ? "PENDING"
                      : "UNAVAILABLE";

                log.info(`[${job.id}] ${job.task_name} - Status: ${status}`, {
                    queue: job.queue_name,
                    payload: job.payload,
                    priority: job.priority,
                    runAt: job.run_at,
                    attempts: `${job.attempts}/${job.max_attempts}`,
                    error: job.last_error,
                });
            });
        }

        // Wait a moment for logs to flush before exiting
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    } catch (error) {
        log.error("Failed to check job:", { error });
        process.exit(1);
    }
}

// Run the function
checkJob();

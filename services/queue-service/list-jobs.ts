import { createWorkerUtils } from "./src/workers";
import log from "./src/utils/log";

async function listJobs(): Promise<void> {
    try {
        // Get a reference to the worker utils
        const workerUtils = await createWorkerUtils();

        // Use withPgClient to run custom queries
        const result = await workerUtils.withPgClient(async (pgClient) => {
            // Get pending jobs
            const pendingJobs = await pgClient.query(`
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
          j.is_available = true
        ORDER BY 
          j.priority DESC, j.run_at ASC
        LIMIT 50
      `);

            return pendingJobs.rows;
        });

        // Display the results
        log.info(`Found ${result.length} pending jobs:`);

        result.forEach((job) => {
            log.info(
                `[${job.id}] ${job.task_name} (queue: ${job.queue_name}, key: ${job.key || "none"})`,
                {
                    payload: job.payload,
                    priority: job.priority,
                    runAt: job.run_at,
                    attempts: `${job.attempts}/${job.max_attempts}`,
                },
            );
        });

        // Also list locked jobs
        const lockedJobs = await workerUtils.withPgClient(async (pgClient) => {
            return pgClient.query(`
        SELECT 
          j.id, 
          t.identifier as task_name, 
          j.locked_at,
          j.locked_by,
          j.attempts,
          j.max_attempts,
          j.last_error,
          q.queue_name
        FROM 
          graphile_worker._private_jobs j
        JOIN 
          graphile_worker._private_tasks t ON j.task_id = t.id
        JOIN 
          graphile_worker._private_job_queues q ON j.job_queue_id = q.id
        WHERE 
          j.locked_at IS NOT NULL
        ORDER BY 
          j.locked_at DESC
        LIMIT 20
      `);
        });

        if (lockedJobs.rows.length > 0) {
            log.info(`Found ${lockedJobs.rows.length} locked jobs:`);
            lockedJobs.rows.forEach((job) => {
                log.info(
                    `[${job.id}] ${job.task_name} locked by ${job.locked_by} since ${job.locked_at}`,
                    {
                        queue: job.queue_name,
                        attempts: `${job.attempts}/${job.max_attempts}`,
                        error: job.last_error,
                    },
                );
            });
        }

        // Wait a moment for logs to flush before exiting
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    } catch (error) {
        log.error("Failed to list jobs:", { error });
        process.exit(1);
    }
}

// Run the function
listJobs();

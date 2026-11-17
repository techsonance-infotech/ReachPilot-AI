import { createWorkerUtils } from "./src/workers";
import log from "./src/utils/log";

async function unlockJobs(): Promise<void> {
    try {
        // Get a reference to the worker utils
        const workerUtils = await createWorkerUtils();

        // First, identify locked workers
        const lockedWorkers = await workerUtils.withPgClient(
            async (pgClient) => {
                return pgClient.query(`
        SELECT DISTINCT locked_by 
        FROM graphile_worker._private_jobs 
        WHERE locked_at IS NOT NULL
        UNION
        SELECT DISTINCT locked_by 
        FROM graphile_worker._private_job_queues 
        WHERE locked_at IS NOT NULL
      `);
            },
        );

        if (lockedWorkers.rows.length > 0) {
            const workerIds = lockedWorkers.rows
                .map((row) => row.locked_by)
                .filter(Boolean);

            log.info(
                `Found ${workerIds.length} locked workers: ${workerIds.join(", ")}`,
            );

            // Force unlock the workers
            if (workerIds.length > 0) {
                await workerUtils.forceUnlockWorkers(workerIds);
                log.info(
                    `Successfully force-unlocked ${workerIds.length} workers`,
                );
            }
        } else {
            log.info("No locked workers found");
        }

        // Next, unlock any locked jobs directly in the database
        const unlockedJobs = await workerUtils.withPgClient(
            async (pgClient) => {
                return pgClient.query(`
        UPDATE graphile_worker._private_jobs
        SET locked_at = NULL, locked_by = NULL
        WHERE locked_at IS NOT NULL
        RETURNING id, task_id
      `);
            },
        );

        log.info(`Unlocked ${unlockedJobs.rowCount} jobs`);

        // Finally, unlock any locked queues
        const unlockedQueues = await workerUtils.withPgClient(
            async (pgClient) => {
                return pgClient.query(`
        UPDATE graphile_worker._private_job_queues
        SET locked_at = NULL, locked_by = NULL
        WHERE locked_at IS NOT NULL
        RETURNING id, queue_name
      `);
            },
        );

        log.info(
            `Unlocked ${unlockedQueues.rowCount} queues: ${unlockedQueues.rows.map((r) => r.queue_name).join(", ")}`,
        );

        // Optional: reschedule jobs that had errors to try again
        const rescheduledJobs = await workerUtils.withPgClient(
            async (pgClient) => {
                return pgClient.query(`
        WITH jobs_to_reschedule AS (
          SELECT id 
          FROM graphile_worker._private_jobs 
          WHERE attempts > 0 
          AND attempts < max_attempts 
          AND last_error IS NOT NULL
        )
        SELECT graphile_worker.reschedule_jobs(
          ARRAY(SELECT id FROM jobs_to_reschedule),
          run_at := NOW(),
          attempts := 0
        ) as count
      `);
            },
        );

        if (rescheduledJobs.rows[0]?.count > 0) {
            log.info(
                `Rescheduled ${rescheduledJobs.rows[0].count} failed jobs to try again`,
            );
        }

        // Wait a moment for logs to flush before exiting
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    } catch (error) {
        log.error("Failed to unlock jobs:", { error });
        process.exit(1);
    }
}

// Run the function
unlockJobs();

/**
 * This script cleans up any stuck workers in the database
 * Run with: npx tsx cleanup-workers.ts
 */
import { createWorkerUtils } from "./src/workers";
import log from "./src/utils/log";

async function cleanupWorkers() {
    try {
        log.info("Starting worker cleanup process...");
        const workerUtils = await createWorkerUtils();

        // Get locked jobs
        log.info("Finding locked jobs...");
        const lockedJobs = await workerUtils.withPgClient(async (client) => {
            const result = await client.query(`
                SELECT * FROM graphile_worker.jobs 
                WHERE locked_at IS NOT NULL
                ORDER BY created_at DESC
            `);
            return result.rows;
        });

        log.info(`Found ${lockedJobs.length} locked jobs`);

        if (lockedJobs.length > 0) {
            // Get worker IDs
            const workerIds = [
                ...new Set(lockedJobs.map((job) => job.locked_by)),
            ].filter(Boolean);

            if (workerIds.length > 0) {
                log.info(
                    `Unlocking ${workerIds.length} workers: ${workerIds.join(", ")}`,
                );
                await workerUtils.forceUnlockWorkers(workerIds);

                // Reschedule jobs
                const jobIds = lockedJobs.map((job) => job.id);
                log.info(`Rescheduling ${jobIds.length} jobs...`);

                await workerUtils.withPgClient(async (client) => {
                    return client.query(`
                        SELECT * FROM graphile_worker.reschedule_jobs(
                            ARRAY[${jobIds.join(",")}], 
                            run_at := NOW(), 
                            attempts := 0
                        );
                    `);
                });

                log.info("Jobs rescheduled successfully");
            }
        }

        // Count pending jobs
        log.info("Checking pending jobs...");
        const pendingJobs = await workerUtils.withPgClient(async (client) => {
            const result = await client.query(`
                SELECT COUNT(*) FROM graphile_worker.jobs 
                WHERE locked_at IS NULL
            `);
            return result.rows[0].count;
        });

        log.info(`Found ${pendingJobs} pending jobs waiting to be processed`);
        log.info("Cleanup completed successfully");
    } catch (error) {
        log.error("Error cleaning up workers:", error);
        process.exit(1);
    }
}

// Run the cleanup
cleanupWorkers()
    .then(() => {
        log.info("Worker cleanup script completed");
        process.exit(0);
    })
    .catch((error) => {
        log.error("Unhandled error in cleanup script:", error);
        process.exit(1);
    });

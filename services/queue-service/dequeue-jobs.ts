import { createWorkerUtils } from "./src/workers";
import log from "./src/utils/log";

async function dequeueJobs(): Promise<void> {
    try {
        // Parse command line arguments
        const taskIdentifier = process.argv[2]; // Optional - specific task type to delete

        // Get a reference to the worker utils
        const workerUtils = await createWorkerUtils();

        // Use withPgClient to run custom queries
        const result = await workerUtils.withPgClient(async (pgClient) => {
            // Build the query based on arguments
            let query = `
        DELETE FROM graphile_worker._private_jobs
        WHERE is_available = true
      `;

            const queryParams: string[] = [];

            // Add task filter if specified
            if (taskIdentifier) {
                query += ` AND task_id IN (
          SELECT id FROM graphile_worker._private_tasks 
          WHERE identifier = $1
        )`;
                queryParams.push(taskIdentifier);
            }

            query += ` RETURNING id, task_id`;

            // Execute the query
            return pgClient.query(query, queryParams);
        });

        if (result.rowCount === 0) {
            log.info("No jobs found to dequeue");
        } else {
            log.info(`Successfully dequeued ${result.rowCount} jobs`, {
                taskType: taskIdentifier || "all tasks",
            });
        }

        // Also show counts of remaining jobs by type
        const remainingJobs = await workerUtils.withPgClient(
            async (pgClient) => {
                return pgClient.query(`
        SELECT t.identifier as task_name, COUNT(*) as job_count
        FROM graphile_worker._private_jobs j
        JOIN graphile_worker._private_tasks t ON j.task_id = t.id
        GROUP BY t.identifier
        ORDER BY job_count DESC
      `);
            },
        );

        if (remainingJobs.rows.length > 0) {
            log.info("Remaining jobs by type:");
            remainingJobs.rows.forEach((row) => {
                log.info(`${row.task_name}: ${row.job_count}`);
            });
        } else {
            log.info("No jobs remaining in the queue");
        }

        // Wait a moment for logs to flush before exiting
        setTimeout(() => {
            process.exit(0);
        }, 1000);
    } catch (error) {
        log.error("Failed to dequeue jobs:", { error });
        process.exit(1);
    }
}

// Print usage information
function printUsage() {
    log.info(`
Usage:
  npx tsx dequeue-jobs.ts [taskIdentifier]

Parameters:
  taskIdentifier  Optional - specific task type to delete (e.g., "generateCampaignLeads")
                  If not provided, all available jobs will be dequeued
                  
Examples:
  npx tsx dequeue-jobs.ts                    # Dequeue all jobs
  npx tsx dequeue-jobs.ts generateCampaignLeads  # Dequeue only generateCampaignLeads jobs
`);
}

// Check if help flag is provided
if (process.argv.includes("--help") || process.argv.includes("-h")) {
    printUsage();
    process.exit(0);
}

// Run the function
dequeueJobs();

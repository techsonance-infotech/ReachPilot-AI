import { createWorkerUtils } from "@/services/worker";
import { Job } from "graphile-worker";

export const forceShutdownPlugin: GraphileConfig.Plugin = {
    name: "ForceShutdownPlugin",
    version: "v1",
    worker: {
        hooks: {
            async init({ events, logger }) {
                events.on("pool:gracefulShutdown", async ({ workerPool }) => {
                    logger.info("Force shutting down graphile workers");
                    const workerUtils = await createWorkerUtils();

                    const workers = workerPool._workers;
                    const workerIds = workers.map((worker) => worker.workerId);
                    const jobs = workers
                        .map((worker) => worker.getActiveJob())
                        .filter((job): job is Job => !!job);
                    const jobIds = jobs.map((job) => job.id);

                    if (jobIds.length === 0) {
                        logger.info("No running graphile worker jobs");
                        return;
                    }

                    logger.info("Force unlocking workers", { workerIds });
                    await workerUtils.forceUnlockWorkers(workerIds);

                    logger.info("Rescheduling jobs", { jobIds });
                    await workerUtils.withPgClient((pgClient) => {
                        return pgClient.query(
                            `SELECT * FROM graphile_worker.reschedule_jobs(ARRAY[${jobIds.join(",")}], run_at := NOW(), attempts := 0);`,
                        );
                    });

                    logger.info("Releasing workers", { workerIds });
                    await Promise.allSettled(
                        workers.map((worker) => worker.release(true)),
                    );
                });
            },
        },
    },
};

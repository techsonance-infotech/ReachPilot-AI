import { Job } from "graphile-worker";
import { createWorkerUtils } from "@/services/graphile";

export const forceShutdownPlugin: GraphileConfig.Plugin = {
    name: "ForceShutdownPlugin",
    version: "v1",
    worker: {
        hooks: {
            async init({ events, logger }) {
                events.on("pool:gracefulShutdown", async ({ workerPool }) => {
                    const workerUtils = await createWorkerUtils();
                    type WorkerLike = {
                        workerId: string | number;
                        getActiveJob(): Job | null;
                        release(force: boolean): Promise<void>;
                    };
                    const workers = (
                        workerPool as unknown as {
                            _workers: WorkerLike[];
                        }
                    )._workers;
                    const workerIds = workers.map((w) => String(w.workerId));
                    const jobs = workers
                        .map((w) => w.getActiveJob())
                        .filter((j): j is Job => !!j);
                    const jobIds = jobs.map((j) => j.id);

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
                        workers.map((w) => w.release(true)),
                    );
                });
            },
        },
    },
};

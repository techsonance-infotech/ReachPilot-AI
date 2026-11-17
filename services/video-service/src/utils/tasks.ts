import log from "@/services/log";
import { JobHelpers, Task } from "graphile-worker";
import { Logger } from "winston";
import { z } from "zod";

export type TaskOptions<T extends z.AnyZodObject> = { body?: T };

export function task<T extends z.AnyZodObject>(
    { body }: TaskOptions<T>,
    callback: (
        payload: z.infer<T>,
        helpers: { jobHelpers: JobHelpers; logger: Logger },
    ) => void,
): Task {
    return async function (payload, helpers) {
        const taskLog = log.child({
            taskName: helpers.job.task_identifier,
            taskId: helpers.job.id,
        });

        taskLog.debug("Received payload", {
            payload,
        });

        let payloadBody: z.infer<T> = {};
        if (body) {
            const { data, error } = body.safeParse(payload);

            if (error) {
                taskLog.error("Failed to parse Zod body", {
                    error,
                });
                throw new Error("Failed to parse Zod body");
            }

            payloadBody = data;
        }

        try {
            taskLog.debug("Handling task", {
                payload,
            });
            await callback(payloadBody, {
                jobHelpers: helpers,
                logger: taskLog,
            });
        } catch (error) {
            taskLog.error("Error in task", {
                payload,
                error,
            });

            throw error;
        }
    };
}

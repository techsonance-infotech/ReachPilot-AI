import { task } from "@/utils/tasks";
import { startStoppedEmailProxy } from "./controller";
import { z } from "zod";

const startStoppedEmailProxiesTaskPayload = z.object({
    proxyId: z.string(),
});

export const startStoppedEmailProxiesTask = task(
    { body: startStoppedEmailProxiesTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            proxyId: payload.proxyId,
        });

        await startStoppedEmailProxy(payload.proxyId, log);
    },
);

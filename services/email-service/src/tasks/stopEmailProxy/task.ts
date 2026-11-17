import { task } from "@/utils/tasks";
import { stopEmailProxy } from "./controller";
import { z } from "zod";

const stopUnusedEmailProxiesTaskPayload = z.object({
    proxyId: z.string(),
});

export const stopUnusedEmailProxiesTask = task(
    { body: stopUnusedEmailProxiesTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            proxyId: payload.proxyId,
        });

        await stopEmailProxy(payload.proxyId, log);
    },
);

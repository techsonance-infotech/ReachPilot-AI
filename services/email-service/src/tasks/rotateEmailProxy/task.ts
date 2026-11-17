import { task } from "@/utils/tasks";
import { rotateEmailProxy } from "./controller";
import { z } from "zod";

const rotateEmailProxyTaskPayload = z.object({
    proxyId: z.string(),
});

export const rotateEmailProxyTask = task(
    { body: rotateEmailProxyTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            proxyId: payload.proxyId,
        });

        await rotateEmailProxy(payload.proxyId, log);
    },
);

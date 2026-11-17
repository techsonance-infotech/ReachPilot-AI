import { task } from "@/utils/tasks";
import { getEmailProxyById } from "@/tasks/createEmailProxy/database";
import { createEmailProxy } from "@/tasks/createEmailProxy/controller";
import { z } from "zod";

const createEmailProxyTaskPayload = z.object({
    proxyId: z.string(),
});

export const createEmailProxyTask = task(
    { body: createEmailProxyTaskPayload },
    async function (payload, { logger }) {
        const log = logger.child({
            proxyId: payload.proxyId,
        });

        const emailProxy = await getEmailProxyById(payload.proxyId);

        if (!emailProxy) {
            log.warn("Email proxy not found");
            return;
        }

        await createEmailProxy(emailProxy, log);
    },
);

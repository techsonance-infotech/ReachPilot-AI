import { getHubspotAuth } from "@/tasks/syncHubspot/database";
import { syncHubspot } from "@/tasks/syncHubspot/controller";
import { task } from "@/utils/tasks";
import { z } from "zod";

export const syncHubspotTaskPayload = z.object({
    hubspotAuthId: z.string(),
});

export const syncHubspotTask = task(
    {
        body: syncHubspotTaskPayload,
    },
    async function (payload, { logger }) {
        let log = logger.child({
            hubspotAuthId: payload.hubspotAuthId,
        });

        const hubspotAuth = await getHubspotAuth(payload.hubspotAuthId, log);

        if (!hubspotAuth) {
            log.error("Hubspot auth not found");
            return;
        }

        log = log.child({
            workspaceId: hubspotAuth.workspace_id,
        });

        await syncHubspot(hubspotAuth, log);
    },
);

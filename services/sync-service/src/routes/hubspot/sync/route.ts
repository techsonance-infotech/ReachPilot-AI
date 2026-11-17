import { getHubspotAuth } from "@/tasks/syncHubspot/database";
import logger from "@/utils/log";
import { route } from "@/utils/routes";
import { ApiError } from "@/utils/routes/ApiError";
import { createWorkerUtils, JobTypes } from "@/worker";

// TODO: Potentially remove the whole express router and instead add the job
// to the DB directly from other services
const router = route<never, "hubspotAuthId">(
    {
        path: "/hubspot/:hubspotAuthId/sync",
    },
    async function ({ params }) {
        const { hubspotAuthId } = params;

        const log = logger.child({
            hubspotAuthId,
        });

        const hubspotAuth = await getHubspotAuth(hubspotAuthId, log);

        if (!hubspotAuth) {
            throw new ApiError({
                status: 404,
                message: "Hubspot not configured or not found",
            });
        }

        const graphileWorkerUtils = await createWorkerUtils();

        await graphileWorkerUtils.addJob(JobTypes.SyncHubspot, {
            hubspotAuthId: hubspotAuth.id,
        });
    },
);

export default router;

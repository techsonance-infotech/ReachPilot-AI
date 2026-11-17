import { getSalesforceAuth } from "@/tasks/syncSalesforce/database";
import logger from "@/utils/log";
import { route } from "@/utils/routes";
import { ApiError } from "@/utils/routes/ApiError";
import { createWorkerUtils, JobTypes } from "@/worker";

// TODO: Potentially remove the whole express router and instead add the job
// to the DB directly from other services
const router = route<never, "salesforceAuthId">(
    {
        path: "/salesforce/:salesforceAuthId/sync",
    },
    async function ({ params }) {
        const { salesforceAuthId } = params;

        const log = logger.child({
            salesforceAuthId,
        });

        const salesforceAuth = await getSalesforceAuth(salesforceAuthId, log);

        if (!salesforceAuth) {
            throw new ApiError({
                status: 404,
                message: "Salesforce not configured or not found",
            });
        }

        const graphileWorkerUtils = await createWorkerUtils();

        await graphileWorkerUtils.addJob(JobTypes.SyncSalesforce, {
            salesforceAuthId: salesforceAuth.id,
        });
    },
);

export default router;

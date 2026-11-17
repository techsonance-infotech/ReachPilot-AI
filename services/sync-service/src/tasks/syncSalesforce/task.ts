import { getSalesforceAuth } from "@/tasks/syncSalesforce/database";
import { syncSalesforce } from "@/tasks/syncSalesforce/controller";
import { task } from "@/utils/tasks";
import { z } from "zod";

export const syncSalesforceTaskPayload = z.object({
    salesforceAuthId: z.string(),
});

export const syncSalesforceTask = task(
    {
        body: syncSalesforceTaskPayload,
    },
    async function (payload, { logger }) {
        let log = logger.child({
            salesforceAuthId: payload.salesforceAuthId,
        });

        const salesforceAuth = await getSalesforceAuth(
            payload.salesforceAuthId,
        );

        if (!salesforceAuth) {
            log.error("Salesforce auth not found");
            return;
        }

        log = log.child({
            workspaceId: salesforceAuth.workspace_id,
        });

        await syncSalesforce(salesforceAuth, log);
    },
);

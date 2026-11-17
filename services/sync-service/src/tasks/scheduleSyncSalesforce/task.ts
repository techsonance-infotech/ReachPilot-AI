import { getAllSalesforceAuths } from "@/tasks/scheduleSyncSalesforce/database";
import { task } from "@/utils/tasks";
import { JobTypes } from "@/worker";

export const scheduleSyncSalesforceTask = task(
    {},
    async (_, { jobHelpers }) => {
        const salesforceAuths = await getAllSalesforceAuths();

        await Promise.all(
            salesforceAuths.map((salesforceAuth) =>
                jobHelpers.addJob(JobTypes.SyncSalesforce, {
                    salesforceAuthId: salesforceAuth.id,
                }),
            ),
        );
    },
);

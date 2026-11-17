import { getAllHubspotAuths } from "@/tasks/scheduleSyncHubspot/database";
import { task } from "@/utils/tasks";
import { JobTypes } from "@/worker";

export const scheduleSyncHubspotTask = task({}, async (_, { jobHelpers }) => {
    const hubspotAuths = await getAllHubspotAuths();

    await Promise.all(
        hubspotAuths.map((hubspotAuth) =>
            jobHelpers.addJob(JobTypes.SyncHubspot, {
                hubspotAuthId: hubspotAuth.id,
            }),
        ),
    );
});

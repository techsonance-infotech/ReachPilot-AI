import {
    scheduleNonLinkedInCampaignJobForOldestAvailableCampaignInWorkspace,
    scheduleGenerateLeadsForAllAvailableLinkedInCampaigns,
    scheduleEnrichAndEmailsForAllAvailableTriggerBasedCampaigns,
} from "@/tasks/scheduleCampaignProcessing/controller";
import { getWorkspacesWithRunningNonLinkedInCampaigns } from "@/tasks/scheduleCampaignProcessing/database";
import { task } from "@/utils/tasks";

export const scheduleCampaignProcessingTask = task(
    {},
    async (_, { logger }) => {
        const workspaces =
            await getWorkspacesWithRunningNonLinkedInCampaigns(logger);

        await Promise.all([
            Promise.all(
                workspaces.map((workspace) => {
                    const log = logger.child({
                        workspaceId: workspace.id,
                    });
                    return scheduleNonLinkedInCampaignJobForOldestAvailableCampaignInWorkspace(
                        workspace.id,
                        log,
                    );
                }),
            ),
            scheduleGenerateLeadsForAllAvailableLinkedInCampaigns(logger),
            scheduleEnrichAndEmailsForAllAvailableTriggerBasedCampaigns(logger),
        ]);
    },
);

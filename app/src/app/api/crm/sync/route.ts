import { route } from "@/server/utils/routes";
import { crmSyncService } from "@/server/services/crm-sync";
import { z } from "zod";
import logger from "@/server/utils/log";

const syncAllSchema = z.object({
    source: z
        .enum(["csv", "hubspot", "salesforce", "contacts", "campaign", "all"])
        .optional(),
    listId: z.string().optional(),
    campaignId: z.string().optional(),
});

export const POST = route<typeof syncAllSchema>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: syncAllSchema,
    },
    async function ({ workspace, body }) {
        const { source = "all", listId, campaignId } = body;

        logger.info("Manual CRM sync initiated", {
            workspaceId: workspace.id,
            source,
            listId,
            campaignId,
        });

        try {
            if (source === "all") {
                // Sync all import sources
                const results = await crmSyncService.syncAllImportsToCrm(
                    workspace.id,
                );

                const totalAccounts = results.reduce(
                    (sum, r) => sum + r.accounts_synced,
                    0,
                );
                const totalLeads = results.reduce(
                    (sum, r) => sum + r.leads_synced,
                    0,
                );

                logger.info("Manual comprehensive CRM sync completed", {
                    workspaceId: workspace.id,
                    results,
                    totalAccounts,
                    totalLeads,
                });

                return {
                    success: true,
                    message: `Successfully synced ${totalAccounts} accounts and ${totalLeads} leads from all sources`,
                    results,
                    summary: {
                        totalAccounts,
                        totalLeads,
                    },
                };
            } else {
                // Sync specific source
                const result = await crmSyncService.autoSyncAfterImport({
                    workspaceId: workspace.id,
                    source,
                    listId,
                    campaignId,
                });

                logger.info("Manual specific CRM sync completed", {
                    workspaceId: workspace.id,
                    source,
                    result,
                });

                return {
                    success: true,
                    message: `Successfully synced ${result.accounts_synced} accounts and ${result.leads_synced} leads from ${source}`,
                    result,
                };
            }
        } catch (error) {
            logger.error("Manual CRM sync failed", {
                error,
                workspaceId: workspace.id,
                source,
                listId,
                campaignId,
            });

            return {
                success: false,
                message: "CRM sync failed. Please try again.",
                error: error instanceof Error ? error.message : "Unknown error",
            };
        }
    },
);

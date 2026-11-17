import { crmSyncService } from "./crm-sync";
import logger from "@/server/utils/log";

/**
 * Example: Integrate CRM sync with HubSpot contact sync
 * Add this to your HubSpot sync controller after successful sync
 */
export async function integrateHubspotSyncWithCrm(
    workspaceId: string,
    hubspotListId?: number,
    contactsSynced: number = 0,
) {
    if (contactsSynced > 0) {
        try {
            logger.info("Starting CRM sync after HubSpot contact sync", {
                workspaceId,
                hubspotListId,
                contactsSynced,
            });

            const crmSyncResult = await crmSyncService.autoSyncAfterImport({
                workspaceId,
                source: "hubspot",
                listId: hubspotListId?.toString(),
            });

            logger.info("CRM sync completed after HubSpot sync", {
                workspaceId,
                hubspotListId,
                crmSyncResult,
            });

            return crmSyncResult;
        } catch (error) {
            logger.error("CRM sync failed after HubSpot sync", {
                error,
                workspaceId,
                hubspotListId,
            });
            // Don't throw - HubSpot sync was successful
            return { accounts_synced: 0, leads_synced: 0 };
        }
    }
}

/**
 * Example: Integrate CRM sync with Salesforce campaign sync
 * Add this to your Salesforce sync controller after successful sync
 */
export async function integrateSalesforceSyncWithCrm(
    workspaceId: string,
    salesforceCampaignId?: string,
    membersSynced: number = 0,
) {
    if (membersSynced > 0) {
        try {
            logger.info("Starting CRM sync after Salesforce sync", {
                workspaceId,
                salesforceCampaignId,
                membersSynced,
            });

            const crmSyncResult = await crmSyncService.autoSyncAfterImport({
                workspaceId,
                source: "salesforce",
                campaignId: salesforceCampaignId,
            });

            logger.info("CRM sync completed after Salesforce sync", {
                workspaceId,
                salesforceCampaignId,
                crmSyncResult,
            });

            return crmSyncResult;
        } catch (error) {
            logger.error("CRM sync failed after Salesforce sync", {
                error,
                workspaceId,
                salesforceCampaignId,
            });
            // Don't throw - Salesforce sync was successful
            return { accounts_synced: 0, leads_synced: 0 };
        }
    }
}

/**
 * Example: Integrate CRM sync with campaign contact enrichment
 * Add this to your campaign contact enrichment after successful enrichment
 */
export async function integrateContactEnrichmentWithCrm(
    workspaceId: string,
    campaignId: string,
    contactsEnriched: number = 0,
) {
    if (contactsEnriched > 0) {
        try {
            logger.info("Starting CRM sync after contact enrichment", {
                workspaceId,
                campaignId,
                contactsEnriched,
            });

            const crmSyncResult = await crmSyncService.autoSyncAfterImport({
                workspaceId,
                source: "contacts",
                campaignId,
            });

            logger.info("CRM sync completed after contact enrichment", {
                workspaceId,
                campaignId,
                crmSyncResult,
            });

            return crmSyncResult;
        } catch (error) {
            logger.error("CRM sync failed after contact enrichment", {
                error,
                workspaceId,
                campaignId,
            });
            // Don't throw - enrichment was successful
            return { accounts_synced: 0, leads_synced: 0 };
        }
    }
}

/**
 * Example: Integrate CRM sync with campaign contact generation
 * Add this to your campaign generation after inserting campaign contacts
 */
export async function integrateCampaignContactsWithCrm(
    workspaceId: string,
    campaignId: string,
    contactsGenerated: number = 0,
) {
    if (contactsGenerated > 0) {
        try {
            logger.info("Starting CRM sync after campaign contact generation", {
                workspaceId,
                campaignId,
                contactsGenerated,
            });

            const crmSyncResult = await crmSyncService.autoSyncAfterImport({
                workspaceId,
                source: "campaign",
                campaignId,
            });

            logger.info(
                "CRM sync completed after campaign contact generation",
                {
                    workspaceId,
                    campaignId,
                    crmSyncResult,
                },
            );

            return crmSyncResult;
        } catch (error) {
            logger.error("CRM sync failed after campaign contact generation", {
                error,
                workspaceId,
                campaignId,
            });
            // Don't throw - campaign generation was successful
            return { accounts_synced: 0, leads_synced: 0 };
        }
    }
}

/**
 * Example: Batch sync all import sources for a workspace
 * Useful for data cleanup or initial CRM setup
 */
export async function batchSyncAllSourcesToCrm(workspaceId: string) {
    try {
        logger.info("Starting batch sync of all sources to CRM", {
            workspaceId,
        });

        const results = await crmSyncService.syncAllImportsToCrm(workspaceId);

        const totalAccounts = results.reduce(
            (sum, r) => sum + r.accounts_synced,
            0,
        );
        const totalLeads = results.reduce((sum, r) => sum + r.leads_synced, 0);

        logger.info("Batch sync completed", {
            workspaceId,
            results,
            totalAccounts,
            totalLeads,
        });

        return {
            success: true,
            results,
            summary: {
                totalAccounts,
                totalLeads,
                sources: results.map((r) => r.source),
            },
        };
    } catch (error) {
        logger.error("Batch sync failed", { error, workspaceId });
        throw error;
    }
}

/**
 * Example: Scheduled CRM sync job
 * Run this periodically to keep CRM data in sync
 */
export async function scheduledCrmSync(workspaceIds: string[]) {
    const results = [];

    for (const workspaceId of workspaceIds) {
        try {
            logger.info("Running scheduled CRM sync", { workspaceId });

            const syncResults =
                await crmSyncService.syncAllImportsToCrm(workspaceId);

            results.push({
                workspaceId,
                success: true,
                syncResults,
            });

            logger.info("Scheduled CRM sync completed", {
                workspaceId,
                syncResults,
            });
        } catch (error) {
            logger.error("Scheduled CRM sync failed", { error, workspaceId });

            results.push({
                workspaceId,
                success: false,
                error: error instanceof Error ? error.message : "Unknown error",
            });
        }
    }

    return results;
}

/**
 * Example: How to add CRM sync to your existing HubSpot sync task
 *
 * In services/sync-service/src/tasks/syncHubspot/controller.ts:
 *
 * import { integrateHubspotSyncWithCrm } from '@/path/to/crm-integration-examples';
 *
 * // After successful contact sync in syncHubspot function:
 * if (contactsProcessed > 0) {
 *     await integrateHubspotSyncWithCrm(hubspotAuth.workspace_id, listId, contactsProcessed);
 * }
 */

/**
 * Example: How to add CRM sync to your existing Salesforce sync task
 *
 * In services/sync-service/src/tasks/syncSalesforce/controller.ts:
 *
 * import { integrateSalesforceSyncWithCrm } from '@/path/to/crm-integration-examples';
 *
 * // After successful campaign member sync:
 * if (membersProcessed > 0) {
 *     await integrateSalesforceSyncWithCrm(workspaceId, campaignId, membersProcessed);
 * }
 */

/**
 * Example: How to add CRM sync to your campaign generation workflow
 *
 * In services/queue-service/src/tasks/generateCampaignLeads/controller.ts:
 *
 * import { integrateCampaignContactsWithCrm } from '@/path/to/crm-integration-examples';
 *
 * // After inserting campaign contacts in generateLeadsForCampaign function:
 * if (contactsToInsert.length > 0) {
 *     await insertCampaignContacts(contactsToInsert);
 *     // Auto-sync to CRM
 *     await integrateCampaignContactsWithCrm(campaign.workspace_id, campaign.id, contactsToInsert.length);
 * }
 */

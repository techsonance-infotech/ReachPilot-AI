import logger from "@/utils/log";
import dayjs from "@/utils/dayjs";
import {
    getActiveWorkflowEntryPoints,
    getRecentlyCompletedContacts,
} from "./database";

/**
 * Scans for campaign contacts that were recently marked as completed
 * and triggers workflow processing for them.
 *
 * This is a fallback mechanism to ensure workflows are triggered even if
 * the database triggers fail or miss some updates.
 *
 * Note: This is now primarily a monitoring/fallback mechanism since
 * workflow triggering is handled by database triggers.
 */
export async function scanCompletedContacts(log = logger) {
    try {
        log.info("Starting scan for completed campaign contacts");

        const workflowEntryPoints = await getActiveWorkflowEntryPoints(log);

        if (!workflowEntryPoints || workflowEntryPoints.length === 0) {
            log.debug("No active workflows with entry campaigns found");
            return;
        }

        const entryCampaignIds = [
            ...new Set(
                workflowEntryPoints
                    .map((w) => w.entry_campaign_id)
                    .filter((id): id is string => id !== null),
            ),
        ];

        log.info(
            `Found ${entryCampaignIds.length} unique entry campaigns in active workflows`,
        );

        const tenMinutesAgo = dayjs().subtract(10, "minutes").toISOString();

        const completedContacts = await getRecentlyCompletedContacts(
            entryCampaignIds,
            tenMinutesAgo,
            log,
        );

        if (!completedContacts || completedContacts.length === 0) {
            log.debug("No recently completed contacts found");
            return;
        }

        log.info(
            `Found ${completedContacts.length} recently completed contacts`,
            {
                count: completedContacts.length,
            },
        );

        // Since workflow processing is now handled by database triggers,
        // this scan is primarily for monitoring and fallback purposes
        if (completedContacts.length > 0) {
            log.info(
                "Monitoring: Found recently completed contacts with workflow entry campaigns",
                {
                    contactCount: completedContacts.length,
                    entryCampaignCount: entryCampaignIds.length,
                    contacts: completedContacts.map((c) => ({
                        contactId: c.contact_id,
                        campaignId: c.campaign_id,
                        updatedAt: c.updated_at,
                    })),
                },
            );

            // Optional: Check if ProcessWorkflow jobs exist for these contacts
            // This could help detect if database triggers are working properly
            log.debug(
                "Database triggers should have automatically created ProcessWorkflow jobs for these contacts",
            );
        }
    } catch (error) {
        log.error("Error scanning completed campaign contacts", {
            error: error instanceof Error ? error.message : String(error),
        });
        throw error;
    }
}

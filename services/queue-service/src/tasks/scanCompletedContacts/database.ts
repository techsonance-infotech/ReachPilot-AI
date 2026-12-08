import logger from "@/utils/log";
import pg from "@/services/db";
import { contactNextAction } from "@reachpilot-ai/db";

export async function getActiveWorkflowEntryPoints(log = logger) {
    try {
        return pg("campaign_workflows")
            .select("entry_campaign_id", "workspace_id")
            .where("is_active", true)
            .whereNotNull("entry_campaign_id");
    } catch (error) {
        log.error("Failed to fetch workflow entry points", { error });
        throw error;
    }
}

export async function getRecentlyCompletedContacts(
    entryCampaignIds: string[],
    tenMinutesAgo: string,
    log = logger,
) {
    try {
        return pg("campaign_contacts")
            .select("contact_id", "campaign_id", "updated_at")
            .where("next_action_status", contactNextAction.Values.completed)
            .where("updated_at", ">=", tenMinutesAgo)
            .whereIn("campaign_id", entryCampaignIds)
            .orderBy("updated_at", "desc");
    } catch (error) {
        log.error("Failed to fetch completed contacts", { error });
        throw error;
    }
}

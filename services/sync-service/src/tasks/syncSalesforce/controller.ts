import * as salesforce from "@/services/salesforce";
import { getErrorMessage } from "@/utils/error";
import logger from "@/utils/log";
import { genericStatus, SalesforceAuthRow } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import {
    convertMembersToDatabaseContacts,
    insertSalesforceSyncLog,
    updateSalesforceAuth,
    updateSalesforceSyncLog,
    upsertSalesforceCampaignMembers,
    upsertSalesforceCampaigns,
} from "@/tasks/syncSalesforce/database";
import { StandardSchema } from "jsforce";

export async function syncSalesforce(
    salesforceAuth: SalesforceAuthRow,
    log = logger,
) {
    const salesforceSyncLog = await insertSalesforceSyncLog(
        salesforceAuth.workspace_id,
        log,
    );

    try {
        const salesforceClient = await salesforce.getClient(salesforceAuth);

        await updateSalesforceAuth(
            {
                id: salesforceAuth.id,
                sync_status: genericStatus.Values.Loading,
            },
            log,
        );

        const campaigns = await salesforce.getSalesforceCampaigns(
            salesforceClient,
            salesforceAuth.id,
            log,
        );

        log.debug(`Fetched ${campaigns.length} campaigns`);

        if (!campaigns) {
            return;
        }

        await upsertSalesforceCampaigns(
            campaigns.map((campaign) => ({
                campaign_id: campaign.Id,
                workspace_id: salesforceAuth.workspace_id,
                name: campaign.Name,
                status: campaign.Status,
                is_deleted: campaign.IsDeleted,
                is_active: campaign.IsActive,
                description: campaign.Description,
            })),
            log,
        );
        const campaignMemberResults = await Promise.allSettled(
            campaigns.map((campaign) =>
                salesforce.getSalesforceCampaignMembers(
                    campaign,
                    salesforceClient,
                    salesforceAuth,
                    log,
                ),
            ),
        );

        const campaignMembers = campaignMemberResults
            .filter(
                (
                    result,
                ): result is PromiseFulfilledResult<
                    StandardSchema["SObjects"]["CampaignMember"]["Fields"][]
                > => result.status === "fulfilled",
            )
            .flatMap((result) => result.value);

        log.debug(`Fetched ${campaignMembers.length} campaign members`);

        const salesforceCampaignMembers = convertMembersToDatabaseContacts(
            campaignMembers,
            salesforceAuth.workspace_id,
            salesforceAuth.linkedin_url_field,
        );

        await upsertSalesforceCampaignMembers(salesforceCampaignMembers, log);

        await updateSalesforceSyncLog(
            {
                id: salesforceSyncLog.id,
                status: "success",
            },
            log,
        );

        await updateSalesforceAuth(
            {
                id: salesforceAuth.id,
                sync_status: genericStatus.Values.Success,
                last_synced_at: dayjs().toISOString(),
            },
            log,
        );
    } catch (error) {
        const message = getErrorMessage(error);
        log.error(message, { error });

        await updateSalesforceSyncLog(
            {
                id: salesforceSyncLog.id,
                status: "failed",
                exception_details: message,
            },
            log,
        );

        await updateSalesforceAuth(
            {
                id: salesforceAuth.id,
                sync_status: genericStatus.Values.Error,
            },
            log,
        );

        throw error;
    }
}

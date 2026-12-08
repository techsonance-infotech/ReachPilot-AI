import { getErrorMessage } from "@/utils/error";
import logger from "@/utils/log";
import { Connection, StandardSchema } from "jsforce";
import config from "@/config";
import { SalesforceAuthRow } from "@reachpilot-ai/db";
import { queueLimiter } from "@/services/rate-limiter";

export async function getSalesforceCampaigns(
    connection: Connection<StandardSchema>,
    salesforceAuthId: string,
    log = logger,
) {
    try {
        await queueLimiter.salesforce.removeTokens(1, salesforceAuthId);

        const result = await connection.query<
            StandardSchema["SObjects"]["Campaign"]["Fields"]
        >(
            "SELECT Id,Name,Status,IsDeleted,IsActive,Description,NumberOfLeads,NumberOfConvertedLeads,NumberOfContacts FROM Campaign ORDER BY Name",
        );

        return result.records;
    } catch (error) {
        const message = getErrorMessage(error);

        log.error({
            error,
            message,
        });

        throw error;
    }
}

export async function getSalesforceCampaignMembers(
    campaign: StandardSchema["SObjects"]["Campaign"]["Fields"],
    connection: Connection<StandardSchema>,
    salesforceAuth: SalesforceAuthRow,
    log = logger,
) {
    try {
        const standardFields = salesforceAuth.standard_fields ?? [];
        const customFields = salesforceAuth.custom_fields ?? [];
        const allFields = [...standardFields, ...customFields].join(",");

        await queueLimiter.salesforce.removeTokens(1, salesforceAuth.id);

        const campaignMembers = await connection.query<
            StandardSchema["SObjects"]["CampaignMember"]["Fields"]
        >(
            `SELECT ${allFields} FROM CampaignMember WHERE CampaignId='${campaign.Id}'`,
        );

        return campaignMembers.records;
    } catch (error) {
        const message = getErrorMessage(error);

        log.error(message, {
            error,
        });

        throw error;
    }
}

export async function getClient(salesforceAuth: SalesforceAuthRow) {
    const connection = new Connection<StandardSchema>({
        oauth2: {
            clientId: config.salesforce.CLIENT_ID,
            clientSecret: config.salesforce.CLIENT_SECRET,
        },
        instanceUrl: salesforceAuth.instance_url,
        accessToken: salesforceAuth.access_token,
        refreshToken: salesforceAuth.refresh_token,
    });

    return connection;
}

import {
    deleteAllSalesforceCampaignMembers,
    deleteAllSalesforceCampaigns,
    deleteAllSalesforceSyncLogs,
    deleteSalesforceAuth,
    getAllSalesforceCampaignMembers,
} from "./database";
import { WorkspaceRow } from "@reachpilot-ai/db";
import { PaginationSearchParam } from "@/common/models/common";
import { json2csv } from "json-2-csv";

export const getSalesforceCampaignMembers = async (
    workspace: WorkspaceRow,
    campaignId: string,
    pagination: PaginationSearchParam,
    search: string,
) => {
    const result = await getAllSalesforceCampaignMembers(
        workspace.id,
        campaignId,
        pagination,
        search,
    );
    if (!result) {
        throw new Error("Failed to retrieve campaign members");
    }
    return result;
};

export async function getCsvFileForSalesforceCampaignMembers(
    workspaceId: string,
    campaignId: string,
) {
    const salesforceCampaignMembers = await getAllSalesforceCampaignMembers(
        workspaceId,
        campaignId,
    );

    const salesforceCampaignMemberData =
        salesforceCampaignMembers.campaignMembers.map(
            (salesforceCampaignMember) => ({
                Name: salesforceCampaignMember.name,
                Email: salesforceCampaignMember.email,
                "LinkedIn URL": salesforceCampaignMember.linkedin_url,
                Type: salesforceCampaignMember.type,
                "Job title": salesforceCampaignMember.title,
                Status: salesforceCampaignMember.status,
                Description: salesforceCampaignMember.description,
                "Campaign name": salesforceCampaignMember.campaign_name,
            }),
        );

    const csv = json2csv(salesforceCampaignMemberData, {
        emptyFieldValue: "",
    });

    return csv;
}

export async function logoutSalesforce(workspaceId: string) {
    await Promise.all([
        deleteAllSalesforceCampaignMembers(workspaceId),
        deleteAllSalesforceCampaigns(workspaceId),
        deleteAllSalesforceSyncLogs(workspaceId),
        deleteSalesforceAuth(workspaceId),
    ]);
}

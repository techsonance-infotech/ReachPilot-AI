import { JobTypes } from "@/models/jobs";
import pg from "@/services/db";
import logger from "@/utils/log";
import {
    CampaignRow,
    campaignStatus,
    campaignType,
    WorkspaceRow,
    WorkspaceSettingInsert,
    WorkspaceSettingRow,
} from "@reachpilot-ai/db";
import { JobHelpers } from "graphile-worker";

const linkedInCampaignTypes = [
    campaignType.Values.LinkedIn,
    campaignType.Values["LinkedIn Basic Search"],
    campaignType.Values["LinkedIn Sales Navigator"],
    campaignType.Values["LinkedIn CSV Upload"],
    campaignType.Values["LinkedIn Post Engagement"],
];

const nonLinkedInCampaignTypes = [
    campaignType.Values["One click"],
    campaignType.Values["Existing leads"],
    campaignType.Values.Demo,
    campaignType.Values.Event,
    campaignType.Values.ABM,
    campaignType.Values.Product,
];

export async function getWorkspaceByCampaignId(
    campaignId: string,
): Promise<{ workspace_id: string }> {
    const workspaces = await pg("campaigns")
        .select("workspace_id")
        .where("id", campaignId)
        .limit(1);

    if (!workspaces[0]) {
        throw new Error(
            `Couldn't fetch workspace by campaign ID: ${campaignId}`,
        );
    }

    return workspaces[0];
}

export async function getIsCampaignSequenceRunning(
    campaignId: string,
    workspaceId: string,
    helpers: JobHelpers,
) {
    const result = await helpers.query(
        `SELECT *
         FROM "graphile_worker"."_private_jobs"
         WHERE
         "is_available" = false 
         AND ("key" = '${JobTypes.GenerateCampaignLeads}-${campaignId}'
         OR "key" = '${JobTypes.EnrichCampaignLeads}-${campaignId}'
         OR "key" = '${JobTypes.GenerateCampaignEmails}-${workspaceId}')
         LIMIT 1`,
    );

    return !!result.rows[0];
}

export async function getRunningCampaignsInWorkspace(
    workspaceId: string,
    log = logger,
): Promise<CampaignRow[]> {
    try {
        return pg<CampaignRow>("campaigns")
            .where("workspace_id", workspaceId)
            .where("status", campaignStatus.Values.Running)
            .whereIn("type", nonLinkedInCampaignTypes)
            .orderBy("started_at", "asc");
    } catch (error) {
        log.error("Failed to get workspace campaigns", {
            error,
            workspaceId,
        });
        throw error;
    }
}

export async function getWorkspacesWithRunningNonLinkedInCampaigns(
    log = logger,
): Promise<Pick<WorkspaceRow, "id">[]> {
    try {
        return pg("workspaces")
            .select("workspaces.id")
            .innerJoin("campaigns", "workspaces.id", "campaigns.workspace_id")
            .where("campaigns.status", campaignStatus.Values.Running)
            .whereIn("campaigns.type", nonLinkedInCampaignTypes)
            .groupBy("workspaces.id");
    } catch (error) {
        log.error(
            "Failed to get workspaces with running non-LinkedIn campaigns",
            { error },
        );
        throw error;
    }
}

export async function getRunningNonLinkedInCampaignsInWorkspace(
    workspaceId: string,
    log = logger,
): Promise<CampaignRow[]> {
    try {
        return pg<CampaignRow>("campaigns")
            .where("workspace_id", workspaceId)
            .where("status", campaignStatus.Values.Running)
            .whereIn("type", nonLinkedInCampaignTypes)
            .orderBy("started_at", "asc");
    } catch (error) {
        log.error("Failed to get non-LinkedIn workspace campaigns", {
            error,
            workspaceId,
        });
        throw error;
    }
}

export async function getRunningLinkedInCampaigns(
    log = logger,
): Promise<CampaignRow[]> {
    try {
        return pg<CampaignRow>("campaigns")
            .where("status", campaignStatus.Values.Running)
            .whereIn("type", linkedInCampaignTypes)
            .orderBy("started_at", "asc");
    } catch (error) {
        log.error("Failed to get LinkedIn campaigns", { error });
        throw error;
    }
}

export async function getRunningTriggerBasedCampaigns(
    log = logger,
): Promise<CampaignRow[]> {
    try {
        return pg<CampaignRow>("campaigns")
            .where("status", campaignStatus.Values.Running)
            .where("type", campaignType.Values["Trigger-Based"])
            .orderBy("started_at", "asc");
    } catch (error) {
        log.error("Failed to get Trigger-Based campaigns", { error });
        throw error;
    }
}

export async function getWorkspaceSetting(
    workspaceId: string,
    log = logger,
): Promise<WorkspaceSettingRow | null> {
    try {
        const workspaceSetting = await pg("workspace_settings")
            .where("workspace_id", workspaceId)
            .first();

        return workspaceSetting;
    } catch (error) {
        log.error("Failed to get workspace setting", { error, workspaceId });
        throw error;
    }
}

export async function createWorkspaceSetting(
    workspaceSetting: WorkspaceSettingInsert,
    log = logger,
): Promise<WorkspaceSettingRow> {
    try {
        const createdWorkspaceSetting = await pg<WorkspaceSettingRow>(
            "workspace_settings",
        )
            .insert(workspaceSetting)
            .returning("*");

        return createdWorkspaceSetting[0];
    } catch (error) {
        log.error("Failed to create workspace setting", {
            error,
            workspaceSetting,
        });

        throw error;
    }
}

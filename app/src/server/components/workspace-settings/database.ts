import { ApiError } from "@/common/models/api/ApiError";
import {
    WorkspaceSettingRow,
    WorkspaceSettingInsert,
    WorkspaceSettingUpdate,
} from "@reachpilot-ai/db";
import pg from "@/server/services/db";
import log from "@/server/utils/log";

export async function getWorkspaceSetting(
    workspaceId: string,
): Promise<WorkspaceSettingRow | null> {
    try {
        const data = await pg("workspace_settings")
            .where("workspace_id", workspaceId)
            .first();

        return data || null;
    } catch (error) {
        log.error("Error fetching workspace settings", {
            workspaceId,
            error,
        });
        throw new ApiError({
            status: 500,
            message: "Failed to fetch workspace settings",
        });
    }
}

export async function createWorkspaceSetting(
    settings: WorkspaceSettingInsert,
): Promise<WorkspaceSettingRow> {
    try {
        const [data] = await pg("workspace_settings")
            .insert(settings)
            .returning("*");

        return data;
    } catch (error) {
        log.error("Error creating workspace settings", {
            settings,
            error,
        });
        throw new ApiError({
            status: 500,
            message: "Failed to create workspace settings",
        });
    }
}

export async function updateWorkspaceSetting(
    workspaceId: string,
    updates: WorkspaceSettingUpdate,
): Promise<WorkspaceSettingRow> {
    try {
        const [data] = await pg("workspace_settings")
            .where("workspace_id", workspaceId)
            .update(updates)
            .returning("*");

        if (!data) {
            throw new ApiError({
                status: 404,
                message: "Workspace settings not found",
            });
        }

        return data;
    } catch (error) {
        if (error instanceof ApiError) {
            throw error;
        }

        log.error("Error updating workspace settings", {
            workspaceId,
            updates,
            error,
        });
        throw new ApiError({
            status: 500,
            message: "Failed to update workspace settings",
        });
    }
}

export async function getOrCreateWorkspaceSetting(
    workspaceId: string,
): Promise<WorkspaceSettingRow> {
    const existing = await getWorkspaceSetting(workspaceId);

    if (existing) {
        return existing;
    }

    return await createWorkspaceSetting({
        workspace_id: workspaceId,
        max_emails_per_mailbox_per_day: 30,
        max_emails_per_domain_per_day: 150,
    });
}

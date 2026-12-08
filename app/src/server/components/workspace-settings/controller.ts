import {
    getOrCreateWorkspaceSetting,
    updateWorkspaceSetting,
} from "./database";
import { WorkspaceSettingUpdate } from "@reachpilot-ai/db";
import log from "@/server/utils/log";
import { User } from "@supabase/supabase-js";

export async function getWorkspaceSettings(user: User, workspaceId: string) {
    log.debug("Getting workspace settings", {
        userId: user.id,
        workspaceId,
    });

    return getOrCreateWorkspaceSetting(workspaceId);
}

export async function updateWorkspaceSettings(
    workspaceId: string,
    updates: WorkspaceSettingUpdate,
) {
    log.debug("Updating workspace settings", {
        workspaceId,
        updates,
    });

    return updateWorkspaceSetting(workspaceId, updates);
}

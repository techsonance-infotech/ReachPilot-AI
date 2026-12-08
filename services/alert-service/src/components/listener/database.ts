import logger from "@/utils/log";
import pg from "@/services/db";
import { workspaceRole, WorkspaceRow, WorkspaceUserRow } from "@reachpilot-ai/db";

export async function getMailbox(mailboxId: string, log = logger) {
    try {
        const mailbox = await pg("mailboxes").where("id", mailboxId).first();

        return mailbox;
    } catch (error) {
        log.error("Failed to get mailbox", {
            mailboxId,
            error,
        });

        throw error;
    }
}

export async function getCampaign(campaignId: string, log = logger) {
    try {
        const campaign = await pg("campaigns").where("id", campaignId).first();
        return campaign;
    } catch (error) {
        log.error("Failed to get campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getWorkspace(workspaceId: string, log = logger) {
    try {
        const workspace = await pg<WorkspaceRow>("workspaces")
            .where("id", workspaceId)
            .first();
        return workspace;
    } catch (error) {
        log.error("Failed to get workspace", {
            workspaceId,
            error,
        });
        throw error;
    }
}
export async function getWorkspaceOwners(workspaceId: string, log = logger) {
    try {
        const workspaceOwners = await pg("workspace_users")
            .innerJoin("auth.users", "workspace_users.user_id", "auth.users.id")
            .where("workspace_id", workspaceId)
            .where("workspace_users.role", workspaceRole.Values.Owner)
            .select("workspace_users.*", "auth.users.email");

        return workspaceOwners as WorkspaceUserRow & { email: string }[];
    } catch (error) {
        log.error("Failed to get workspace users", {
            workspaceId,
            error,
        });
        throw error;
    }
}

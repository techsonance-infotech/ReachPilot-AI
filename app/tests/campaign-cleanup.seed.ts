import db from "@/server/services/db";

const E2E_EMAIL = "e2e@test.com";

export async function cleanupE2ECampaignUser() {
    // Find the user
    const user = await db("auth.users").where({ email: E2E_EMAIL }).first();
    if (!user) {
        // eslint-disable-next-line no-console
        console.log("No e2e user found to clean up.");
        return;
    }
    const userId = user.id;

    // Remove from all workspaces and delete owned workspaces and related data
    const workspaces = await db("workspaces")
        .join(
            "workspace_users",
            "workspaces.id",
            "workspace_users.workspace_id",
        )
        .where("workspace_users.user_id", userId)
        .select("workspaces.id", "workspaces.owner_id");

    for (const { id: workspaceId, owner_id } of workspaces) {
        // If user is owner, delete all workspace-related data
        if (owner_id === userId) {
            // Delete email_activity_events related to this workspace's emails
            await db("email_activity_events")
                .whereIn(
                    "email_id",
                    db("emails")
                        .where({ workspace_id: workspaceId })
                        .select("id"),
                )
                .del();
            // Delete emails
            await db("emails").where({ workspace_id: workspaceId }).del();
            // Delete campaign_contacts
            await db("campaign_contacts")
                .where({ workspace_id: workspaceId })
                .del();
            // Delete campaign_companies
            await db("campaign_companies")
                .where({ workspace_id: workspaceId })
                .del();
            // Delete campaigns
            await db("campaigns").where({ workspace_id: workspaceId }).del();
            // Delete seller_personas
            await db("seller_personas")
                .where({ workspace_id: workspaceId })
                .del();
            // Delete mailboxes
            await db("mailboxes").where({ workspace_id: workspaceId }).del();
            // Delete workspace_users
            await db("workspace_users")
                .where({ workspace_id: workspaceId })
                .del();
            // Delete workspace
            await db("workspaces").where({ id: workspaceId }).del();
        } else {
            // If not owner, just remove user from workspace_users
            await db("workspace_users")
                .where({ workspace_id: workspaceId, user_id: userId })
                .del();
        }
    }

    // Delete profile
    await db("profiles")
        .where({ id: userId })
        .orWhere({ email: E2E_EMAIL })
        .del();
    // Note: No longer need to delete user_app_access_permissions - table dependency removed
    // Delete identities
    await db("auth.identities").where({ user_id: userId }).del();
    // Finally, delete the user
    await db("auth.users").where({ id: userId }).del();

    // eslint-disable-next-line no-console
    console.log("e2e@test.com user and all related data deleted.");
}

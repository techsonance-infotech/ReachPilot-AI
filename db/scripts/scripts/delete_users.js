import pkg from "pg";
const { Pool } = pkg;

// 🔒 Security: Use environment variables for database credentials
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME || "postgres", // Supabase uses 'postgres' as the default database name
    password: process.env.DB_PASSWORD || "postgres",
    port: parseInt(process.env.DB_PORT) || 54322, // Supabase runs on port 54322 locally
});

// List of protected users that should NOT be deleted
const PROTECTED_USERS = ["test@email.com", "test1@email.com"];

async function deleteUsers() {
    try {
        const client = await pool.connect();
        try {
            console.log("Starting user deletion process...");

            // Start a transaction
            await client.query("BEGIN");

            // Get all users except protected ones
            const users = await client.query(`
                SELECT id, email FROM auth.users 
                WHERE email NOT IN (${PROTECTED_USERS.map((email) => `'${email}'`).join(",")})
            `);

            if (users.rows.length === 0) {
                console.log("No non-protected users found to delete.");
                await client.query("COMMIT");
                return;
            }

            console.log(
                `Found ${users.rows.length} non-protected users to delete.`,
            );

            // Delete each user and their associations
            for (const user of users.rows) {
                const userId = user.id;
                const email = user.email;

                console.log(`Deleting user: ${email} (${userId})`);

                // Delete workspace_users associations
                const workspaceUsers = await client.query(
                    "DELETE FROM workspace_users WHERE user_id = $1 RETURNING workspace_id",
                    [userId],
                );
                console.log(
                    `Removed from ${workspaceUsers.rowCount} workspaces`,
                );

                // Check if user is an owner of any workspace
                const ownedWorkspaces = await client.query(
                    "SELECT id FROM workspaces WHERE owner_id = $1",
                    [userId],
                );

                if (ownedWorkspaces.rows.length > 0) {
                    console.log(
                        `User is owner of ${ownedWorkspaces.rows.length} workspaces`,
                    );

                    // Delete workspace-related data for each owned workspace
                    for (const workspace of ownedWorkspaces.rows) {
                        const workspaceId = workspace.id;

                        // Delete email_activity_events related to this workspace's emails
                        await client.query(
                            `
                            DELETE FROM email_activity_events 
                            WHERE email_id IN (
                                SELECT id FROM emails WHERE workspace_id = $1
                            )
                        `,
                            [workspaceId],
                        );

                        // Delete emails
                        await client.query(
                            "DELETE FROM emails WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete campaign_contacts
                        await client.query(
                            "DELETE FROM campaign_contacts WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete campaign_companies
                        await client.query(
                            "DELETE FROM campaign_companies WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete campaigns
                        await client.query(
                            "DELETE FROM campaigns WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete seller_personas
                        await client.query(
                            "DELETE FROM seller_personas WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete mailboxes
                        await client.query(
                            "DELETE FROM mailboxes WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete workspace_users
                        await client.query(
                            "DELETE FROM workspace_users WHERE workspace_id = $1",
                            [workspaceId],
                        );

                        // Delete workspace
                        await client.query(
                            "DELETE FROM workspaces WHERE id = $1",
                            [workspaceId],
                        );

                        console.log(
                            `Deleted workspace ${workspaceId} and all related data`,
                        );
                    }
                }

                // Delete profile
                await client.query(
                    "DELETE FROM profiles WHERE id = $1 OR email = $2",
                    [userId, email],
                );

                // Delete user app access permissions
                await client.query(
                    "DELETE FROM user_app_access_permissions WHERE email = $1",
                    [email],
                );

                // Delete identities
                await client.query(
                    "DELETE FROM auth.identities WHERE user_id = $1",
                    [userId],
                );

                // Finally, delete the user
                await client.query("DELETE FROM auth.users WHERE id = $1", [
                    userId,
                ]);

                console.log(`Successfully deleted user ${email}`);
            }

            await client.query("COMMIT");
            console.log("User deletion completed successfully!");
        } finally {
            client.release();
            console.log("Client connection released");
        }
    } catch (error) {
        console.error("Error deleting users:", error);
        throw error;
    }
}

// Execute and properly close the connection pool
deleteUsers()
    .catch(console.error)
    .finally(() => {
        pool.end().then(() => {
            console.log("Database pool has been closed");
        });
    });

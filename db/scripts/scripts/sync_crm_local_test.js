#!/usr/bin/env node

import { createClient } from "@supabase/supabase-js";
import pgPkg from "pg";
const { Pool } = pgPkg;
import readline from "readline";
import { config } from "dotenv";

// Load environment variables
config();

// Configuration (with local defaults for testing)
const supabaseUrl =
    process.env.NEXT_PUBLIC_SUPABASE_URL || "http://localhost:54321";
// 🔒 Security: Require environment variable for service key instead of hardcoding
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseServiceKey) {
    console.error(
        "❌ SUPABASE_SERVICE_ROLE_KEY environment variable is required",
    );
    process.exit(1);
}

// 🔒 Security: Use environment variables for database credentials
const pool = new Pool({
    user: process.env.DB_USER || "postgres",
    host: process.env.DB_HOST || "127.0.0.1",
    database: process.env.DB_NAME || "postgres",
    password: process.env.DB_PASSWORD || "postgres",
    port: parseInt(process.env.DB_PORT) || 54322,
});

console.log("Using Supabase URL:", supabaseUrl);

// Create Supabase service client for local testing
const supabase = createClient(supabaseUrl, supabaseServiceKey);

/**
 * CRM Sync Service using Supabase service client
 */
class CrmSyncService {
    constructor() {
        this.supabase = supabase;
    }

    /**
     * Sync campaign contacts to CRM tables
     */
    async syncCampaignContactsToCrm(workspaceId, campaignId = null) {
        try {
            console.log(
                `🔄 Syncing campaign contacts for workspace: ${workspaceId}`,
            );

            const { data, error } = await this.supabase.rpc(
                "sync_campaign_contacts_to_crm",
                {
                    p_workspace_id: workspaceId,
                    p_campaign_id: campaignId,
                },
            );

            if (error) {
                console.error("❌ Campaign contacts sync failed:", error);
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            console.log(
                `✅ Campaign contacts synced: ${result.accounts_synced} accounts, ${result.leads_synced} leads`,
            );
            return result;
        } catch (error) {
            console.error("❌ Error syncing campaign contacts:", error);
            throw error;
        }
    }

    /**
     * Sync imported contacts to CRM tables
     */
    async syncImportedContactsToCrm(workspaceId, listId = null) {
        try {
            console.log(
                `🔄 Syncing imported contacts for workspace: ${workspaceId}`,
            );

            const { data, error } = await this.supabase.rpc(
                "sync_imported_contacts_to_crm",
                {
                    p_workspace_id: workspaceId,
                    p_list_id: listId,
                },
            );

            if (error) {
                console.error("❌ Imported contacts sync failed:", error);
                throw error;
            }

            const result =
                data && data.length > 0
                    ? data[0]
                    : { accounts_synced: 0, leads_synced: 0 };
            console.log(
                `✅ Imported contacts synced: ${result.accounts_synced} accounts, ${result.leads_synced} leads`,
            );
            return result;
        } catch (error) {
            console.error("❌ Error syncing imported contacts:", error);
            throw error;
        }
    }

    /**
     * Sync all contacts for a workspace
     */
    async syncAllContactsForWorkspace(workspaceId) {
        try {
            console.log(
                `🔄 Running full CRM sync for workspace: ${workspaceId}`,
            );

            const campaignResult =
                await this.syncCampaignContactsToCrm(workspaceId);
            const importedResult =
                await this.syncImportedContactsToCrm(workspaceId);

            const totalResult = {
                accounts_synced:
                    campaignResult.accounts_synced +
                    importedResult.accounts_synced,
                leads_synced:
                    campaignResult.leads_synced + importedResult.leads_synced,
                sources: ["campaigns", "imports"],
            };

            console.log(
                `✅ Full workspace sync completed: ${totalResult.accounts_synced} accounts, ${totalResult.leads_synced} leads`,
            );
            return totalResult;
        } catch (error) {
            console.error(
                "❌ Error syncing all contacts for workspace:",
                error,
            );
            throw error;
        }
    }
}

/**
 * Get all workspace IDs from the database
 */
async function getAllWorkspaceIds() {
    const client = await pool.connect();
    try {
        const result = await client.query(`
            SELECT w.id, w.name, w.owner_id, p.email as owner_email
            FROM workspaces w
            LEFT JOIN profiles p ON w.owner_id = p.id
            ORDER BY w.created_at DESC
        `);
        return result.rows;
    } finally {
        client.release();
    }
}

/**
 * Get workspace details
 */
async function getWorkspaceDetails(workspaceId) {
    const client = await pool.connect();
    try {
        const result = await client.query(
            `
            SELECT w.id, w.name, w.owner_id, p.email as owner_email,
                   COUNT(DISTINCT cc.contact_id) as campaign_contacts,
                   COUNT(DISTINCT ic.id) as imported_contacts,
                   COUNT(DISTINCT cl.id) as crm_leads,
                   COUNT(DISTINCT ca.id) as crm_accounts
            FROM workspaces w
            LEFT JOIN profiles p ON w.owner_id = p.id
            LEFT JOIN campaign_contacts cc ON w.id = cc.workspace_id
            LEFT JOIN imported_contacts ic ON w.id = ic.workspace_id
            LEFT JOIN crm_leads cl ON w.id = cl.workspace_id
            LEFT JOIN crm_accounts ca ON w.id = ca.workspace_id
            WHERE w.id = $1
            GROUP BY w.id, w.name, w.owner_id, p.email
        `,
            [workspaceId],
        );

        return result.rows[0] || null;
    } finally {
        client.release();
    }
}

/**
 * Show workspace summary
 */
async function showWorkspaceSummary(workspaceId) {
    try {
        const details = await getWorkspaceDetails(workspaceId);
        if (!details) {
            console.log(`❌ Workspace ${workspaceId} not found`);
            return;
        }

        console.log(`\n📊 Workspace Summary:`);
        console.log(`   Name: ${details.name}`);
        console.log(`   Owner: ${details.owner_email}`);
        console.log(`   Campaign Contacts: ${details.campaign_contacts}`);
        console.log(`   Imported Contacts: ${details.imported_contacts}`);
        console.log(`   CRM Leads: ${details.crm_leads}`);
        console.log(`   CRM Accounts: ${details.crm_accounts}`);
    } catch (error) {
        console.error("Error fetching workspace summary:", error);
    }
}

/**
 * Main function to run CRM sync
 */
async function main() {
    let client = null;

    try {
        // Check database connection
        client = await pool.connect();
        const dbTest = await client.query(
            "SELECT COUNT(*) as workspace_count FROM workspaces",
        );
        console.log(
            `✅ Connected to local database (${dbTest.rows[0].workspace_count} workspaces found)`,
        );
        client.release();

        // Create readline interface
        const rl = readline.createInterface({
            input: process.stdin,
            output: process.stdout,
        });

        // Get user input for workspace selection
        const workspaceChoice = await new Promise((resolve) => {
            rl.question(
                'Enter workspace ID (or "all" for all workspaces, "list" to see all): ',
                (answer) => {
                    resolve(answer.trim());
                },
            );
        });

        rl.close();

        // Initialize CRM sync service
        const crmSyncService = new CrmSyncService();

        if (workspaceChoice === "list") {
            // Show all workspaces
            const workspaces = await getAllWorkspaceIds();
            console.log("\n📋 Available Workspaces:");
            console.log("ID\t\t\t\t\tName\t\t\tOwner Email");
            console.log("-".repeat(80));

            for (const workspace of workspaces) {
                console.log(
                    `${workspace.id}\t${workspace.name}\t\t${workspace.owner_email}`,
                );
            }

            console.log(`\nTotal workspaces: ${workspaces.length}`);
            return;
        }

        if (workspaceChoice === "all") {
            // Sync all workspaces
            console.log("🚀 Starting CRM sync for ALL workspaces...");

            const workspaces = await getAllWorkspaceIds();
            console.log(`Found ${workspaces.length} workspaces to sync`);

            let totalStats = {
                workspaces_processed: 0,
                total_accounts: 0,
                total_leads: 0,
                errors: 0,
            };

            for (const workspace of workspaces) {
                try {
                    console.log(
                        `\n🔄 Processing workspace: ${workspace.name} (${workspace.id})`,
                    );

                    // Show current state
                    await showWorkspaceSummary(workspace.id);

                    // Run sync
                    const result =
                        await crmSyncService.syncAllContactsForWorkspace(
                            workspace.id,
                        );

                    totalStats.workspaces_processed++;
                    totalStats.total_accounts += result.accounts_synced;
                    totalStats.total_leads += result.leads_synced;

                    console.log(`✅ Completed sync for ${workspace.name}`);
                } catch (error) {
                    console.error(
                        `❌ Error syncing workspace ${workspace.name}:`,
                        error.message,
                    );
                    totalStats.errors++;
                }
            }

            // Show final summary
            console.log(`\n📊 Final Summary:`);
            console.log(
                `   Workspaces processed: ${totalStats.workspaces_processed}/${workspaces.length}`,
            );
            console.log(
                `   Total accounts synced: ${totalStats.total_accounts}`,
            );
            console.log(`   Total leads synced: ${totalStats.total_leads}`);
            console.log(`   Errors: ${totalStats.errors}`);
        } else {
            // Sync specific workspace
            const workspaceId = workspaceChoice;
            console.log(`🚀 Starting CRM sync for workspace: ${workspaceId}`);

            // Validate workspace exists
            const workspaceDetails = await getWorkspaceDetails(workspaceId);
            if (!workspaceDetails) {
                console.error(`❌ Workspace ${workspaceId} not found`);
                return;
            }

            // Show current state
            await showWorkspaceSummary(workspaceId);

            // Run sync
            const result =
                await crmSyncService.syncAllContactsForWorkspace(workspaceId);

            console.log(`\n🎉 Sync completed successfully!`);
            console.log(`   Accounts synced: ${result.accounts_synced}`);
            console.log(`   Leads synced: ${result.leads_synced}`);

            // Show updated state
            console.log(`\n📊 Updated workspace state:`);
            await showWorkspaceSummary(workspaceId);
        }
    } catch (error) {
        console.error("❌ Fatal error:", error);
        process.exitCode = 1;
    } finally {
        try {
            console.log("\n🔌 Closing database connection...");
            await pool.end();
            console.log("✅ Database connection closed");
        } catch (err) {
            console.error("❌ Error closing database connection:", err);
            process.exitCode = 1;
        }
    }
}

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

#!/usr/bin/env node

import { createClient } from "@supabase/supabase-js";
import pgPkg from "pg";
const { Pool } = pgPkg;
import readline from "readline";
import { config } from "dotenv";

// Load environment variables
config();

// Configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

// Production database configuration
const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl:
        process.env.NODE_ENV === "production"
            ? { rejectUnauthorized: false }
            : false,
});

// Validate required environment variables
console.log("🔍 Environment check:");
console.log("   NEXT_PUBLIC_SUPABASE_URL:", supabaseUrl || "❌ Missing");
console.log(
    "   SUPABASE_SERVICE_ROLE_KEY:",
    supabaseServiceKey ? "✅ Set" : "❌ Missing",
);
console.log(
    "   DATABASE_URL:",
    process.env.DATABASE_URL ? "✅ Set" : "❌ Missing",
);

if (!supabaseUrl || !supabaseServiceKey) {
    console.error("❌ Missing required environment variables:");
    console.error(
        "   NEXT_PUBLIC_SUPABASE_URL:",
        supabaseUrl ? "✅ Set" : "❌ Missing",
    );
    console.error(
        "   SUPABASE_SERVICE_ROLE_KEY:",
        supabaseServiceKey ? "✅ Set" : "❌ Missing",
    );
    process.exit(1);
}

// Create Supabase service client for production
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
 * Get all workspace IDs from the database (using Supabase service client to bypass RLS)
 */
async function getAllWorkspaceIds() {
    try {
        // Get all workspaces (service client bypasses RLS)
        const { data: workspaces, error: workspacesError } = await supabase
            .from("workspaces")
            .select("id, name, owner_id, created_at")
            .order("created_at", { ascending: false });

        if (workspacesError) {
            console.error("Error fetching workspaces:", workspacesError);
            throw workspacesError;
        }

        // Return workspaces with owner_id (email lookup can be done later if needed)
        return workspaces.map((workspace) => ({
            id: workspace.id,
            name: workspace.name,
            owner_id: workspace.owner_id,
            owner_email: workspace.owner_id
                ? `User: ${workspace.owner_id.substring(0, 8)}...`
                : "No owner",
        }));
    } catch (error) {
        console.error("Error in getAllWorkspaceIds:", error);
        throw error;
    }
}

/**
 * Get workspace details (using Supabase service client to bypass RLS)
 */
async function getWorkspaceDetails(workspaceId) {
    try {
        // Get workspace basic info
        const { data: workspace, error: workspaceError } = await supabase
            .from("workspaces")
            .select(
                `
                id,
                name,
                owner_id
            `,
            )
            .eq("id", workspaceId)
            .single();

        if (workspaceError) {
            console.error("Error fetching workspace:", workspaceError);
            return null;
        }

        // Get counts for related tables
        const [
            { count: campaign_contacts },
            { count: imported_contacts },
            { count: crm_leads },
            { count: crm_accounts },
        ] = await Promise.all([
            supabase
                .from("campaign_contacts")
                .select("*", { count: "exact", head: true })
                .eq("workspace_id", workspaceId),
            supabase
                .from("imported_contacts")
                .select("*", { count: "exact", head: true })
                .eq("workspace_id", workspaceId),
            supabase
                .from("crm_leads")
                .select("*", { count: "exact", head: true })
                .eq("workspace_id", workspaceId),
            supabase
                .from("crm_accounts")
                .select("*", { count: "exact", head: true })
                .eq("workspace_id", workspaceId),
        ]);

        return {
            id: workspace.id,
            name: workspace.name,
            owner_id: workspace.owner_id,
            owner_email: workspace.owner_id
                ? `User: ${workspace.owner_id.substring(0, 8)}...`
                : "No owner",
            campaign_contacts: campaign_contacts || 0,
            imported_contacts: imported_contacts || 0,
            crm_leads: crm_leads || 0,
            crm_accounts: crm_accounts || 0,
        };
    } catch (error) {
        console.error("Error in getWorkspaceDetails:", error);
        return null;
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
            `✅ Connected to production database (${dbTest.rows[0].workspace_count} workspaces found)`,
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

// Export for testing
export { CrmSyncService, getAllWorkspaceIds, getWorkspaceDetails };

// Run if called directly
if (import.meta.url === `file://${process.argv[1]}`) {
    main();
}

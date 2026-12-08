import pgPkg from "pg";
const { Pool } = pgPkg;
import { v4 as uuidv4 } from "uuid";
import readline from "readline";
import fs from "fs/promises";

// Create readline interface for user input
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

// Promisify readline question
const question = (prompt) => {
    return new Promise((resolve) => {
        rl.question(prompt, (answer) => {
            resolve(answer);
        });
    });
};

// Database connection helper
function createPool(config) {
    return new Pool({
        user: config.user,
        host: config.host,
        database: config.database,
        password: config.password,
        port: config.port,
    });
}

// Tables that are workspace-dependent (in dependency order)
const WORKSPACE_TABLES = [
    // Core workspace data
    "workspaces",
    "workspace_users",
    "subscriptions",
    "subscription_credits",
    "subscription_credit_usages",
    "subscription_notifications",

    // Company and user data
    "company_details",
    "seller_personas",
    "profiles", // Only if user doesn't exist in target

    // Mailboxes and personas
    "mailboxes",
    "mailbox_seller_personas",
    "linkedin_accounts",
    "linkedin_seller_personas",

    // Lists and contacts
    "lists",
    "contacts",
    "imported_contacts",
    "imported_domains",

    // Campaign data
    "campaigns",
    "campaign_contacts",
    "campaign_companies",
    "campaign_organizations",
    "campaign_seller_personas",
    "campaign_response_handling",
    "campaign_alert_notifications",
    "campaign_videos",

    // Video and landing pages
    "video_landing_page_settings",

    // Emails and tracking
    "emails",
    "email_activity_events",
    "email_responses",
    "email_tests",
    "email_test_prompts",

    // Analytics and metrics
    "email_metrics",
    "third_party_service_usages",
    "stop_sequence_for_leads",

    // Integrations
    "hubspot_auth",
    "hubspot_contact_lists",
    "hubspot_contacts",
    "hubspot_sync_logs",
    "hubspot_sync_log_details",
    "salesforce_auth",
    "salesforce_campaigns",
    "salesforce_campaign_members",
    "salesforce_sync_logs",

    // Other workspace settings
    "custom_domains",
    "api_tokens",
    "invitations",
    "suppression_settings",
    "error_messages",
    "credit_usage_transactions",
];

// Function to get column names and types for a table
async function getTableSchema(client, tableName) {
    const result = await client.query(
        `
        SELECT column_name, data_type, is_nullable, column_default
        FROM information_schema.columns 
        WHERE table_schema = 'public' AND table_name = $1
        ORDER BY ordinal_position
    `,
        [tableName],
    );

    return result.rows;
}

// Function to get all data from a table for a specific workspace
async function getWorkspaceData(client, tableName, workspaceId) {
    try {
        // First check if table has workspace_id column
        const hasWorkspaceId = await client.query(
            `
            SELECT column_name 
            FROM information_schema.columns 
            WHERE table_schema = 'public' 
            AND table_name = $1 
            AND column_name = 'workspace_id'
        `,
            [tableName],
        );

        let query;
        let params;

        if (hasWorkspaceId.rows.length > 0) {
            query = `SELECT * FROM ${tableName} WHERE workspace_id = $1`;
            params = [workspaceId];
        } else {
            // For tables without workspace_id, we need special handling
            switch (tableName) {
                case "workspaces":
                    query = `SELECT * FROM ${tableName} WHERE id = $1`;
                    params = [workspaceId];
                    break;
                case "workspace_users":
                    query = `SELECT * FROM ${tableName} WHERE workspace_id = $1`;
                    params = [workspaceId];
                    break;
                case "subscriptions":
                    query = `SELECT s.* FROM ${tableName} s 
                            JOIN workspaces w ON w.subscription_id = s.id 
                            WHERE w.id = $1`;
                    params = [workspaceId];
                    break;
                case "profiles":
                    query = `SELECT p.* FROM ${tableName} p 
                            JOIN workspace_users wu ON wu.user_id = p.id 
                            WHERE wu.workspace_id = $1`;
                    params = [workspaceId];
                    break;
                default:
                    // Skip tables that don't have workspace relationship
                    console.log(
                        `Skipping table ${tableName} - no workspace relationship found`,
                    );
                    return [];
            }
        }

        const result = await client.query(query, params);
        return result.rows;
    } catch (error) {
        console.error(
            `Error getting data from table ${tableName}:`,
            error.message,
        );
        return [];
    }
}

// Function to insert data into target table
async function insertData(client, tableName, rows, idMappings) {
    if (rows.length === 0) {
        return;
    }

    console.log(`Inserting ${rows.length} rows into ${tableName}`);

    const schema = await getTableSchema(client, tableName);
    const columnNames = schema.map((col) => col.column_name);

    for (const row of rows) {
        try {
            // Update foreign key references using mappings
            const updatedRow = { ...row };

            // Generate new ID for the row
            if (updatedRow.id) {
                const oldId = updatedRow.id;
                const newId = uuidv4();
                updatedRow.id = newId;

                // Store the mapping for other tables to reference
                if (!idMappings[tableName]) {
                    idMappings[tableName] = {};
                }
                idMappings[tableName][oldId] = newId;
            }

            // Update foreign key references
            for (const [column, value] of Object.entries(updatedRow)) {
                if (column.endsWith("_id") && value) {
                    // Find the referenced table
                    const referencedTable = column.replace("_id", "s");

                    // Special cases for foreign keys
                    if (
                        column === "workspace_id" &&
                        idMappings.workspaces &&
                        idMappings.workspaces[value]
                    ) {
                        updatedRow[column] = idMappings.workspaces[value];
                    } else if (
                        column === "user_id" &&
                        idMappings.profiles &&
                        idMappings.profiles[value]
                    ) {
                        updatedRow[column] = idMappings.profiles[value];
                    } else if (
                        column === "owner_id" &&
                        idMappings.profiles &&
                        idMappings.profiles[value]
                    ) {
                        updatedRow[column] = idMappings.profiles[value];
                    } else if (
                        column === "subscription_id" &&
                        idMappings.subscriptions &&
                        idMappings.subscriptions[value]
                    ) {
                        updatedRow[column] = idMappings.subscriptions[value];
                    } else if (
                        idMappings[referencedTable] &&
                        idMappings[referencedTable][value]
                    ) {
                        updatedRow[column] = idMappings[referencedTable][value];
                    }
                    // For other foreign keys, we'll try to map them or leave them as-is
                }
            }

            // Build insert query
            const values = columnNames
                .map((_col, index) => `$${index + 1}`)
                .join(", ");
            const query = `INSERT INTO ${tableName} (${columnNames.join(", ")}) VALUES (${values}) ON CONFLICT (id) DO NOTHING`;
            const params = columnNames.map((col) => updatedRow[col] || null);

            await client.query(query, params);
        } catch (error) {
            console.error(
                `Error inserting row into ${tableName}:`,
                error.message,
            );
            console.error("Row data:", row);
        }
    }
}

// Export workspace data to JSON file
async function exportWorkspace() {
    console.log("📤 Workspace Data Export Tool");
    console.log("=============================\n");

    try {
        // Get source database configuration
        console.log("📋 Source Database Configuration (where to export FROM):");
        const sourceConfig = {
            user: (await question("User (default: postgres): ")) || "postgres",
            host:
                (await question("Host (default: 127.0.0.1): ")) || "127.0.0.1",
            database:
                (await question("Database (default: postgres): ")) ||
                "postgres",
            password:
                (await question("Password (default: postgres): ")) ||
                "postgres",
            port: parseInt(
                (await question("Port (default: 54322): ")) || "54322",
            ),
        };

        // Get workspace ID to export
        const workspaceId = await question(
            "\n🎯 Enter the workspace ID to export: ",
        );
        if (!workspaceId) {
            console.log("❌ Workspace ID is required!");
            return;
        }

        // Get output file path
        const defaultFilename = `workspace_${workspaceId.substring(0, 8)}_${new Date().toISOString().split("T")[0]}.json`;
        const outputFile =
            (await question(
                `\n💾 Output file path (default: ${defaultFilename}): `,
            )) || defaultFilename;

        // Create database connection
        console.log("\n🔗 Connecting to source database...");
        const sourcePool = createPool(sourceConfig);
        const sourceClient = await sourcePool.connect();

        try {
            // Verify workspace exists in source
            const workspaceCheck = await sourceClient.query(
                "SELECT id, name, owner_id FROM workspaces WHERE id = $1",
                [workspaceId],
            );

            if (workspaceCheck.rows.length === 0) {
                console.log(
                    `❌ Workspace ${workspaceId} not found in source database!`,
                );
                return;
            }

            const workspace = workspaceCheck.rows[0];
            console.log(`✅ Found workspace: "${workspace.name}"`);

            console.log("\n🔄 Exporting workspace data...\n");

            // Export data structure
            const exportData = {
                metadata: {
                    exportedAt: new Date().toISOString(),
                    workspaceId: workspaceId,
                    workspaceName: workspace.name,
                    exportTool: "ReachPilot-AI Workspace Migration Tool",
                    version: "1.0.0",
                },
                tables: {},
            };

            let totalRecords = 0;

            // Export each table
            for (const tableName of WORKSPACE_TABLES) {
                console.log(`📦 Exporting table: ${tableName}`);

                // Get data from source
                const sourceData = await getWorkspaceData(
                    sourceClient,
                    tableName,
                    workspaceId,
                );

                if (sourceData.length > 0) {
                    exportData.tables[tableName] = sourceData;
                    totalRecords += sourceData.length;
                    console.log(
                        `✅ Exported ${sourceData.length} rows from ${tableName}`,
                    );
                } else {
                    console.log(`ℹ️  No data found in ${tableName}`);
                }
            }

            // Write to file
            console.log(`\n💾 Writing data to ${outputFile}...`);
            await fs.writeFile(outputFile, JSON.stringify(exportData, null, 2));

            console.log("\n🎉 Workspace export completed successfully!");

            // Display summary
            console.log("\n📊 Export Summary:");
            console.log(`Workspace: ${workspace.name} (${workspaceId})`);
            console.log(`Output file: ${outputFile}`);
            console.log(`Total records exported: ${totalRecords}`);
            console.log(`File size: ${(await fs.stat(outputFile)).size} bytes`);
        } finally {
            sourceClient.release();
            await sourcePool.end();
        }
    } catch (error) {
        console.error("❌ Export error:", error.message);
    } finally {
        rl.close();
    }
}

// Import workspace data from JSON file
async function importWorkspace() {
    console.log("📥 Workspace Data Import Tool");
    console.log("=============================\n");

    try {
        // Get input file path
        const inputFile = await question(
            "📁 Enter the path to the workspace export file: ",
        );
        if (!inputFile) {
            console.log("❌ Input file path is required!");
            return;
        }

        // Check if file exists
        try {
            await fs.access(inputFile);
        } catch (_error) {
            console.log(`❌ File not found: ${inputFile}`);
            return;
        }

        // Read and parse the export file
        console.log("\n📖 Reading export file...");
        const fileContent = await fs.readFile(inputFile, "utf8");
        const exportData = JSON.parse(fileContent);

        console.log(`✅ Loaded export from: ${exportData.metadata.exportedAt}`);
        console.log(`Workspace: ${exportData.metadata.workspaceName}`);
        console.log(`Original ID: ${exportData.metadata.workspaceId}`);

        // Get target database configuration
        console.log("\n📋 Target Database Configuration (where to import TO):");
        const targetConfig = {
            user: (await question("User (default: postgres): ")) || "postgres",
            host:
                (await question("Host (default: 127.0.0.1): ")) || "127.0.0.1",
            database:
                (await question("Database (default: postgres): ")) ||
                "postgres",
            password:
                (await question("Password (default: postgres): ")) ||
                "postgres",
            port: parseInt(
                (await question("Port (default: 54322): ")) || "54322",
            ),
        };

        // Confirm import
        const confirm = await question(
            `\n⚠️  Confirm import of workspace "${exportData.metadata.workspaceName}"? (yes/no): `,
        );
        if (confirm.toLowerCase() !== "yes" && confirm.toLowerCase() !== "y") {
            console.log("❌ Import cancelled.");
            return;
        }

        // Create database connection
        console.log("\n🔗 Connecting to target database...");
        const targetPool = createPool(targetConfig);
        const targetClient = await targetPool.connect();

        try {
            // Start transaction on target
            await targetClient.query("BEGIN");

            console.log("\n🔄 Starting workspace data import...\n");

            // Track ID mappings for foreign key updates
            const idMappings = {};
            let totalImported = 0;

            // Import each table in dependency order
            for (const tableName of WORKSPACE_TABLES) {
                if (
                    exportData.tables[tableName] &&
                    exportData.tables[tableName].length > 0
                ) {
                    console.log(`📦 Processing table: ${tableName}`);

                    // Insert data with ID remapping
                    await insertData(
                        targetClient,
                        tableName,
                        exportData.tables[tableName],
                        idMappings,
                    );
                    totalImported += exportData.tables[tableName].length;
                    console.log(
                        `✅ Imported ${exportData.tables[tableName].length} rows into ${tableName}`,
                    );
                } else {
                    console.log(`ℹ️  No data to import for ${tableName}`);
                }
            }

            // Commit transaction
            await targetClient.query("COMMIT");
            console.log("\n🎉 Workspace import completed successfully!");

            // Display summary
            console.log("\n📊 Import Summary:");
            console.log(
                `Original workspace: ${exportData.metadata.workspaceName} (${exportData.metadata.workspaceId})`,
            );
            console.log(
                `New workspace ID: ${idMappings.workspaces ? idMappings.workspaces[exportData.metadata.workspaceId] : "Not mapped"}`,
            );
            console.log(`Total records imported: ${totalImported}`);
            console.log(`Import file: ${inputFile}`);
        } catch (error) {
            await targetClient.query("ROLLBACK");
            console.error("❌ Import failed:", error.message);
            throw error;
        } finally {
            targetClient.release();
            await targetPool.end();
        }
    } catch (error) {
        console.error("❌ Import error:", error.message);
    } finally {
        rl.close();
    }
}

// Helper function to list workspaces
async function listWorkspaces() {
    console.log("📋 Available Workspaces");
    console.log("======================\n");

    try {
        const config = {
            user: (await question("User (default: postgres): ")) || "postgres",
            host:
                (await question("Host (default: 127.0.0.1): ")) || "127.0.0.1",
            database:
                (await question("Database (default: postgres): ")) ||
                "postgres",
            password:
                (await question("Password (default: postgres): ")) ||
                "postgres",
            port: parseInt(
                (await question("Port (default: 54322): ")) || "54322",
            ),
        };

        const pool = createPool(config);
        const client = await pool.connect();

        const result = await client.query(`
            SELECT w.id, w.name, w.created_at, 
                   COUNT(wu.user_id) as user_count,
                   p.email as owner_email
            FROM workspaces w
            LEFT JOIN workspace_users wu ON w.id = wu.workspace_id
            LEFT JOIN profiles p ON w.owner_id = p.id
            GROUP BY w.id, w.name, w.created_at, p.email
            ORDER BY w.created_at DESC
        `);

        console.log("\nWorkspaces found:");
        console.log(
            "─────────────────────────────────────────────────────────────────────────────",
        );
        console.log(
            "ID                                   | Name                    | Owner Email              | Users | Created",
        );
        console.log(
            "─────────────────────────────────────────────────────────────────────────────",
        );

        for (const workspace of result.rows) {
            const id = workspace.id.substring(0, 36);
            const name = (workspace.name || "Unnamed").padEnd(23);
            const email = (workspace.owner_email || "Unknown").padEnd(24);
            const users = workspace.user_count.toString().padStart(5);
            const created = new Date(workspace.created_at).toLocaleDateString();

            console.log(`${id} | ${name} | ${email} | ${users} | ${created}`);
        }

        client.release();
        await pool.end();
    } catch (error) {
        console.error("❌ Error listing workspaces:", error.message);
    } finally {
        rl.close();
    }
}

// List exported workspace files in current directory
async function listExportFiles() {
    console.log("📁 Available Export Files");
    console.log("=========================\n");

    try {
        const files = await fs.readdir(".");
        const exportFiles = files.filter(
            (file) => file.endsWith(".json") && file.includes("workspace_"),
        );

        if (exportFiles.length === 0) {
            console.log(
                "No workspace export files found in current directory.",
            );
            return;
        }

        console.log("Export files found:");
        console.log(
            "─────────────────────────────────────────────────────────────────",
        );
        console.log(
            "Filename                              | Size     | Modified",
        );
        console.log(
            "─────────────────────────────────────────────────────────────────",
        );

        for (const file of exportFiles) {
            try {
                const stats = await fs.stat(file);
                const size = `${Math.round(stats.size / 1024)}KB`.padStart(8);
                const modified = stats.mtime.toLocaleDateString();
                const filename = file.padEnd(37);

                console.log(`${filename} | ${size} | ${modified}`);

                // Try to read metadata
                try {
                    const content = await fs.readFile(file, "utf8");
                    const data = JSON.parse(content);
                    if (data.metadata) {
                        console.log(
                            `  └─ Workspace: ${data.metadata.workspaceName || "Unknown"}`,
                        );
                    }
                } catch (_e) {
                    console.log(`  └─ (Invalid JSON file)`);
                }
            } catch (_e) {
                console.log(`${file.padEnd(37)} | Error    | -`);
            }
        }
    } catch (error) {
        console.error("❌ Error listing files:", error.message);
    } finally {
        rl.close();
    }
}

// Main function
async function main() {
    console.log("🚀 ReachPilot-AI Workspace Migration Tool");
    console.log("====================================");
    console.log("1. Export workspace to file");
    console.log("2. Import workspace from file");
    console.log("3. List available workspaces");
    console.log("4. List export files");

    const choice = await question("\nSelect an option (1-4): ");

    switch (choice) {
        case "1":
            await exportWorkspace();
            break;
        case "2":
            await importWorkspace();
            break;
        case "3":
            await listWorkspaces();
            break;
        case "4":
            await listExportFiles();
            break;
        default:
            console.log("❌ Invalid option selected.");
            rl.close();
    }
}

// Run the script
if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}

export { exportWorkspace, importWorkspace, listWorkspaces, listExportFiles };

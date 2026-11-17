#!/usr/bin/env node

// Quick Workspace Share - Simplified export/import for common scenarios
// This script provides preset configurations for common use cases

import { question } from "./migrate_workspace_data.js";
import { exec } from "child_process";
import { promisify } from "util";

const execAsync = promisify(exec);

console.log("🚀 Quick Workspace Share");
console.log("========================\n");
console.log("This tool helps you quickly export/import workspace data");
console.log("using common preset configurations.\n");

// Preset configurations
const PRESETS = {
    "production-to-local": {
        name: "Production → Local Development",
        description: "Export from Supabase Cloud and import to local Docker",
        export: {
            user: "postgres",
            host: "", // Will ask for project ID
            database: "postgres",
            password: "", // Will ask
            port: 5432,
        },
        import: {
            user: process.env.DB_USER || "postgres",
            host: process.env.DB_HOST || "127.0.0.1",
            database: process.env.DB_NAME || "postgres",
            password: process.env.DB_PASSWORD || "postgres",
            port: parseInt(process.env.DB_PORT) || 54322,
        },
    },
    "local-to-local": {
        name: "Local → Local (Different Instance)",
        description: "Copy between local Supabase instances",
        export: {
            user: process.env.DB_USER || "postgres",
            host: process.env.DB_HOST || "127.0.0.1",
            database: process.env.DB_NAME || "postgres",
            password: process.env.DB_PASSWORD || "postgres",
            port: parseInt(process.env.DB_PORT) || 54322,
        },
        import: {
            user: process.env.DB_USER || "postgres",
            host: process.env.DB_HOST || "127.0.0.1",
            database: process.env.DB_NAME || "postgres",
            password: process.env.DB_PASSWORD || "postgres",
            port: parseInt(process.env.DB_PORT_ALT) || 54323, // Different port
        },
    },
    custom: {
        name: "Custom Configuration",
        description: "Enter your own database configurations",
    },
};

async function showMenu() {
    console.log("Available presets:");
    console.log("─────────────────────────────────────────────────────");

    let index = 1;
    for (const [_key, preset] of Object.entries(PRESETS)) {
        console.log(`${index}. ${preset.name}`);
        console.log(`   ${preset.description}\n`);
        index++;
    }

    const choice = await question("Select a preset (1-3): ");
    const presetKeys = Object.keys(PRESETS);
    const selectedKey = presetKeys[parseInt(choice) - 1];

    if (!selectedKey) {
        console.log("❌ Invalid choice");
        return;
    }

    return PRESETS[selectedKey];
}

async function quickExport(preset) {
    console.log("\n📤 Quick Export Setup");
    console.log("=====================\n");

    if (preset.name === "Custom Configuration") {
        console.log(
            "Please use the main migration tool for custom configurations:",
        );
        console.log("  node scripts/migrate_workspace_data.js");
        return;
    }

    // Get additional info for production preset
    if (preset.export.host === "") {
        const projectId = await question("Enter your Supabase project ID: ");
        preset.export.host = `db.${projectId}.supabase.co`;

        const password = await question("Enter your database password: ");
        preset.export.password = password;
    }

    const workspaceId = await question("Enter workspace ID to export: ");

    console.log("\n📋 Export Configuration:");
    console.log(`Host: ${preset.export.host}`);
    console.log(`Database: ${preset.export.database}`);
    console.log(`Workspace ID: ${workspaceId}`);

    const confirm = await question("\nProceed with export? (y/n): ");
    if (confirm.toLowerCase() !== "y") {
        console.log("Export cancelled.");
        return;
    }

    const filename = `workspace_${workspaceId.substring(0, 8)}_${new Date().toISOString().split("T")[0]}.json`;

    console.log("\n🔄 Starting export...");
    console.log("This will launch the main migration tool.");
    console.log("When prompted, use these settings:");
    console.log(`- Select option 1 (Export)`);
    console.log(`- Use the configuration shown above`);
    console.log(`- Workspace ID: ${workspaceId}`);
    console.log(`- Output file: ${filename}\n`);

    // Launch the main tool
    try {
        await execAsync("node scripts/migrate_workspace_data.js");
    } catch (_error) {
        console.log("Please run: node scripts/migrate_workspace_data.js");
    }
}

async function quickImport(preset) {
    console.log("\n📥 Quick Import Setup");
    console.log("=====================\n");

    if (preset.name === "Custom Configuration") {
        console.log(
            "Please use the main migration tool for custom configurations:",
        );
        console.log("  node scripts/migrate_workspace_data.js");
        return;
    }

    const filename = await question("Enter the workspace file name: ");

    console.log("\n📋 Import Configuration:");
    console.log(`Host: ${preset.import.host}`);
    console.log(`Port: ${preset.import.port}`);
    console.log(`Database: ${preset.import.database}`);
    console.log(`File: ${filename}`);

    const confirm = await question("\nProceed with import? (y/n): ");
    if (confirm.toLowerCase() !== "y") {
        console.log("Import cancelled.");
        return;
    }

    console.log("\n🔄 Starting import...");
    console.log("This will launch the main migration tool.");
    console.log("When prompted, use these settings:");
    console.log(`- Select option 2 (Import)`);
    console.log(`- File path: ${filename}`);
    console.log(`- Use the configuration shown above\n`);

    // Launch the main tool
    try {
        await execAsync("node scripts/migrate_workspace_data.js");
    } catch (_error) {
        console.log("Please run: node scripts/migrate_workspace_data.js");
    }
}

async function main() {
    const preset = await showMenu();
    if (!preset) {
        return;
    }

    console.log(`\nSelected: ${preset.name}`);
    console.log(`${preset.description}\n`);

    const action = await question(
        "What would you like to do?\n1. Export workspace\n2. Import workspace\n\nSelect (1-2): ",
    );

    switch (action) {
        case "1":
            await quickExport(preset);
            break;
        case "2":
            await quickImport(preset);
            break;
        default:
            console.log("❌ Invalid choice");
    }
}

// Export the question function for reuse
export { question };

if (import.meta.url === `file://${process.argv[1]}`) {
    main().catch(console.error);
}

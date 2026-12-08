# Workspace Data Migration Tool

This tool provides an export/import system for workspace data between Supabase database instances. Instead of direct database-to-database migration, it uses JSON files as an intermediate format, making it easy to share workspace data between team members.

**Use cases:**

-   Share production workspace data with team members for local development
-   Create portable workspace backups
-   Move workspaces between different Supabase projects
-   Set up consistent development environments

## Features

-   **Export/Import Workflow**: Export workspace data to JSON files, then import to any target database
-   **Portable Data**: Share workspace data as files with team members
-   **Complete Data Migration**: Includes all workspace-related tables (campaigns, contacts, emails, mailboxes, personas, integrations, etc.)
-   **Relationship Preservation**: Maintains all foreign key relationships by remapping IDs during import
-   **Transaction Safety**: Uses database transactions to ensure data consistency
-   **Interactive Interface**: Guides you through the export/import process
-   **File Management**: List and manage export files

## Prerequisites

1. Node.js (v16 or higher)
2. Access to both source and target Supabase databases
3. Required npm packages: `pg`, `uuid`

## Installation

```bash
# Navigate to the scripts directory
cd db/scripts

# Install dependencies (if not already installed)
npm install pg uuid
```

## Usage

The tool provides a menu-driven interface with four main options:

```bash
node scripts/migrate_workspace_data.js
```

### Available Options

1. **Export workspace to file** - Extract workspace data from a database to a JSON file
2. **Import workspace from file** - Load workspace data from a JSON file into a database
3. **List available workspaces** - View workspaces in a database to find the ID you need
4. **List export files** - Show available export files in the current directory

## Typical Workflow

### Step 1: Export Workspace Data

1. Run the tool and select option 1 (Export)
2. Enter source database connection details (usually production)
3. Enter the workspace ID you want to export
4. Specify output file name (or use the default)
5. The tool exports all workspace data to a JSON file

### Step 2: Share the Export File

-   Send the JSON file to team members
-   Upload to shared storage
-   Include in your project repository (if appropriate)

### Step 3: Import to Target Database

1. Run the tool and select option 2 (Import)
2. Enter the path to the export file
3. Enter target database connection details (usually local development)
4. Confirm the import
5. The tool imports all data with new UUIDs and proper relationships

## Database Configuration

For each database, you'll need to provide:

-   **User**: Database username (default: postgres)
-   **Host**: Database host (default: 127.0.0.1)
-   **Database**: Database name (default: postgres)
-   **Password**: Database password (default: postgres)
-   **Port**: Database port (default: 54322 for local Supabase)

### Common Database Configurations

#### Local Supabase (via Docker)

```
User: postgres
Host: 127.0.0.1
Database: postgres
Password: postgres
Port: 54322
```

#### Supabase Cloud (Production)

```
User: postgres
Host: db.[your-project-id].supabase.co
Database: postgres
Password: [your-database-password]
Port: 5432
```

#### Remote Database

```
User: [your-username]
Host: [your-host]
Database: [your-database]
Password: [your-password]
Port: [your-port]
```

## Migrated Tables

The script migrates data from the following tables in dependency order:

### Core Workspace Data

-   `workspaces` - Workspace information
-   `workspace_users` - User-workspace relationships
-   `subscriptions` - Subscription data
-   `subscription_credits` - Credit allocations
-   `subscription_credit_usages` - Credit usage tracking

### Company & User Data

-   `company_details` - Company information
-   `seller_personas` - Sales personas
-   `profiles` - User profiles (only for workspace users)

### Mailboxes & Communication

-   `mailboxes` - Email mailboxes
-   `mailbox_seller_personas` - Mailbox-persona relationships
-   `linkedin_accounts` - LinkedIn account data
-   `linkedin_seller_personas` - LinkedIn-persona relationships

### Contacts & Lists

-   `lists` - Contact lists
-   `contacts` - Contact information
-   `imported_contacts` - Imported contact data
-   `imported_domains` - Domain data

### Campaigns & Marketing

-   `campaigns` - Campaign data
-   `campaign_contacts` - Campaign-contact relationships
-   `campaign_companies` - Campaign-company relationships
-   `campaign_seller_personas` - Campaign-persona relationships
-   `campaign_videos` - Campaign video data
-   `video_landing_page_settings` - Landing page configurations

### Email & Tracking

-   `emails` - Email data
-   `email_activity_events` - Email tracking events
-   `email_responses` - Email responses
-   `email_tests` - Email tests
-   `email_metrics` - Email metrics

### Integrations

-   `hubspot_auth` - HubSpot authentication
-   `hubspot_contact_lists` - HubSpot contact lists
-   `hubspot_contacts` - HubSpot contact data
-   `salesforce_auth` - Salesforce authentication
-   `salesforce_campaigns` - Salesforce campaign data

### Other Settings

-   `custom_domains` - Custom domain configurations
-   `api_tokens` - API tokens
-   `invitations` - Workspace invitations
-   `suppression_settings` - Email suppression settings

## Important Notes

### ID Remapping

-   All UUIDs are regenerated in the target database
-   Foreign key relationships are automatically updated
-   The script maintains a mapping of old IDs to new IDs

### Data Safety

-   Uses database transactions for rollback on errors
-   Includes conflict resolution (ON CONFLICT DO NOTHING)
-   Validates workspace existence before migration

### Limitations

-   Does not migrate auth.users (only profiles for workspace users)
-   External service IDs (Stripe, HubSpot, etc.) remain the same
-   Some integrations may need reconfiguration

## Troubleshooting

### Common Issues

1. **Connection Failed**

    - Verify database credentials
    - Check network connectivity
    - Ensure database is running

2. **Workspace Not Found**

    - Double-check the workspace ID
    - Use option 2 to list available workspaces

3. **Permission Denied**

    - Ensure database user has necessary permissions
    - Check if you can connect manually

4. **Foreign Key Errors**
    - The script handles dependencies automatically
    - If errors occur, check the logs for specific issues

### Getting Workspace IDs

To find workspace IDs, you can:

1. Use option 2 in the migration tool
2. Query directly: `SELECT id, name FROM workspaces;`
3. Check your application's workspace settings

## Example Output

### Export Process

```
🚀 ReachPilot-AI Workspace Migration Tool
====================================
1. Export workspace to file
2. Import workspace from file
3. List available workspaces
4. List export files

Select an option (1-4): 1

📤 Workspace Data Export Tool
=============================

📋 Source Database Configuration (where to export FROM):
User (default: postgres): postgres
Host (default: 127.0.0.1): db.abc123.supabase.co
...

🎯 Enter the workspace ID to export: uuid-here

💾 Output file path (default: workspace_uuid123_2024-01-15.json):

✅ Found workspace: "John Doe's Workspace"

🔄 Exporting workspace data...

📦 Exporting table: workspaces
✅ Exported 1 rows from workspaces
📦 Exporting table: campaigns
✅ Exported 3 rows from campaigns
...

💾 Writing data to workspace_uuid123_2024-01-15.json...

🎉 Workspace export completed successfully!

📊 Export Summary:
Workspace: John Doe's Workspace (uuid-here)
Output file: workspace_uuid123_2024-01-15.json
Total records exported: 1,247
File size: 2048576 bytes
```

### Import Process

```
Select an option (1-4): 2

📥 Workspace Data Import Tool
=============================

📁 Enter the path to the workspace export file: workspace_uuid123_2024-01-15.json

📖 Reading export file...
✅ Loaded export from: 2024-01-15T10:30:00.000Z
Workspace: John Doe's Workspace
Original ID: uuid-here

📋 Target Database Configuration (where to import TO):
User (default: postgres): postgres
Host (default: 127.0.0.1): 127.0.0.1
...

⚠️  Confirm import of workspace "John Doe's Workspace"? (yes/no): yes

🔄 Starting workspace data import...

📦 Processing table: workspaces
✅ Imported 1 rows into workspaces
📦 Processing table: campaigns
✅ Imported 3 rows into campaigns
...

🎉 Workspace import completed successfully!

📊 Import Summary:
Original workspace: John Doe's Workspace (old-uuid)
New workspace ID: new-uuid
Total records imported: 1,247
Import file: workspace_uuid123_2024-01-15.json
```

## Security Considerations

-   Never store database passwords in scripts
-   Use environment variables for sensitive data in production
-   Ensure target database is isolated during migration
-   Review migrated data before using in production

## Support

If you encounter issues:

1. Check the error messages carefully
2. Verify database permissions and connectivity
3. Ensure all required tables exist in both databases
4. Contact your database administrator if needed

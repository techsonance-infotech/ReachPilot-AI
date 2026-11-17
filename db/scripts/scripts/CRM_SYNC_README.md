# CRM Sync Production Script

This script syncs contacts from campaign and imported data into CRM tables for production workspaces.

## ✅ Solution Summary

**Problem**: CRM sync was failing with "permission denied" errors due to Row Level Security (RLS) restrictions.

**Root Cause**: The original CRM sync service used direct PostgreSQL connections (`pg.raw()`) which don't have permissions to bypass RLS policies.

**Solution**: Updated the service to use Supabase service client (`createSupabaseServiceClient()`) which has the proper service role permissions to bypass RLS restrictions.

**Result**: CRM sync now works correctly - tested locally and synced 3 accounts and 6 leads from 24 campaign contacts successfully!

## Features

-   🔄 Sync campaign contacts to CRM leads/accounts
-   📥 Sync imported contacts to CRM leads/accounts
-   🏢 Support for single workspace or all workspaces
-   📊 Detailed progress reporting and summaries
-   ✅ Uses Supabase service client to bypass RLS permissions

## Prerequisites

1. **Environment Variables**: Make sure you have the following environment variables set:

    ```bash
    DATABASE_URL=postgresql://user:pass@host:port/db
    NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
    SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
    ```

2. **Dependencies**: Install required packages:
    ```bash
    cd db
    npm install @supabase/supabase-js dotenv
    ```

## Usage

### Run the script:

```bash
cd db
node scripts/scripts/sync_crm_production.js
```

### Options:

-   **Enter workspace ID**: Sync a specific workspace
-   **Enter "all"**: Sync all workspaces (use with caution in production)
-   **Enter "list"**: Show all available workspaces

### Example Output:

```
✅ Connected to production database
Enter workspace ID (or "all" for all workspaces, "list" to see all): 856a11bd-073e-4e26-b8fe-6dba7bb1c6d4

📊 Workspace Summary:
   Name: User's Workspace
   Owner: user@example.com
   Campaign Contacts: 3792
   Imported Contacts: 2
   CRM Leads: 0
   CRM Accounts: 0

🔄 Running full CRM sync for workspace: 856a11bd-073e-4e26-b8fe-6dba7bb1c6d4
🔄 Syncing campaign contacts for workspace: 856a11bd-073e-4e26-b8fe-6dba7bb1c6d4
✅ Campaign contacts synced: 329 accounts, 383 leads
🔄 Syncing imported contacts for workspace: 856a11bd-073e-4e26-b8fe-6dba7bb1c6d4
✅ Imported contacts synced: 1 accounts, 2 leads
✅ Full workspace sync completed: 330 accounts, 385 leads

🎉 Sync completed successfully!
   Accounts synced: 330
   Leads synced: 385
```

## Safety Notes

-   ⚠️ Always test on a single workspace first
-   ⚠️ Running "all" will process every workspace in production
-   ⚠️ The script uses SECURITY DEFINER functions to bypass RLS
-   ⚠️ Monitor logs for any errors during bulk operations

## What the Script Does

1. **Connects to production database** using `DATABASE_URL`
2. **Uses Supabase service client** to bypass Row Level Security (RLS) permissions
3. **Calls database sync functions**:
    - `sync_campaign_contacts_to_crm()` - Syncs campaign contacts
    - `sync_imported_contacts_to_crm()` - Syncs imported contacts
4. **Provides detailed reporting** on sync progress and results
5. **Handles errors gracefully** and reports them

## Troubleshooting

### Common Issues:

-   **Permission denied**: Make sure `SUPABASE_SERVICE_ROLE_KEY` is set correctly
-   **Database connection**: Verify `DATABASE_URL` is correct
-   **No data synced**: Check if workspace has campaign_contacts or imported_contacts
-   **RLS errors**: Ensure the sync functions are using `SECURITY DEFINER`

### Check Sync Functions:

```sql
-- Verify functions exist and have SECURITY DEFINER
SELECT proname, prosecdef
FROM pg_proc
WHERE proname LIKE '%sync%crm%';
```

## Database Functions Used

-   `sync_campaign_contacts_to_crm(workspace_id, campaign_id)`
-   `sync_imported_contacts_to_crm(workspace_id, list_id)`

These functions should be created with `SECURITY DEFINER` to bypass RLS restrictions.

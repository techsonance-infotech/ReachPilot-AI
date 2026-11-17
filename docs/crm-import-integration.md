# CRM Import Integration Strategy

This document outlines how to integrate your new CRM tables (`crm_accounts`, `crm_leads`, `crm_opportunities`) with all existing import sources: CSV imports, HubSpot contacts, Salesforce campaigns, and enriched campaign contacts.

## 🏗️ Architecture Overview

### Current Import Sources

Your system has multiple contact import sources that currently feed into separate tables:

1. **CSV imports** → `imported_contacts` table
2. **HubSpot imports** → `hubspot_contacts` table
3. **Salesforce imports** → `salesforce_campaign_members` table
4. **Campaign enrichment** → `contacts` table (unified enriched data)

### New CRM Integration Layer

We've created a comprehensive sync layer that automatically populates your CRM tables from all these sources:

```
┌─────────────────┐    ┌──────────────────┐    ┌─────────────────┐
│   Import Data   │───▶│   Sync Functions │───▶│   CRM Tables    │
│                 │    │                  │    │                 │
│ • CSV imports   │    │ • Auto-sync      │    │ • crm_accounts  │
│ • HubSpot       │    │ • Manual sync    │    │ • crm_leads     │
│ • Salesforce    │    │ • Batch sync     │    │ • crm_opps      │
│ • Campaigns     │    │ • Scheduled sync │    │                 │
└─────────────────┘    └──────────────────┘    └─────────────────┘
```

## 🔧 Implementation Components

### 1. Database Functions (`db/supabase/migrations/20250110120001_create_crm_sync_functions.sql`)

**Core sync functions:**

-   `sync_imported_contacts_to_crm()` - Syncs CSV imports
-   `sync_hubspot_contacts_to_crm()` - Syncs HubSpot contacts
-   `sync_salesforce_contacts_to_crm()` - Syncs Salesforce campaigns
-   `sync_contacts_to_crm()` - Syncs enriched campaign contacts
-   `sync_all_imports_to_crm()` - Syncs all sources for a workspace

**Features:**

-   **Intelligent domain extraction** from emails and company data
-   **Conflict resolution** with upsert logic (preserves existing data, adds new fields)
-   **Source tracking** via `source_tables` arrays
-   **Data enrichment** from list names, campaign names as tags
-   **Workspace isolation** via workspace_id filtering

### 2. TypeScript Service (`app/src/server/services/crm-sync.ts`)

**CrmSyncService class** provides:

-   `syncCsvImportsToCrm()` - CSV-specific sync
-   `syncHubspotContactsToCrm()` - HubSpot-specific sync
-   `syncSalesforceContactsToCrm()` - Salesforce-specific sync
-   `syncEnrichedContactsToCrm()` - Campaign contact sync
-   `syncAllImportsToCrm()` - Comprehensive workspace sync
-   `autoSyncAfterImport()` - Smart auto-sync based on source type

### 3. API Endpoint (`app/src/app/api/crm/sync/route.ts`)

**Manual sync endpoint** at `POST /api/crm/sync`:

```typescript
{
  "source": "csv" | "hubspot" | "salesforce" | "contacts" | "campaign" | "all",
  "listId": "optional-list-id",
  "campaignId": "optional-campaign-id"
}
```

### 4. Integration Examples (`app/src/server/services/crm-integration-examples.ts`)

Ready-to-use integration functions for various workflows.

## 🚀 How to Integrate with Your Import Workflows

### 1. CSV Imports ✅ **Already Integrated**

The CSV import endpoint (`app/src/app/api/lists/[id]/contacts/import/route.ts`) now automatically syncs to CRM after successful imports:

```typescript
// Auto-sync to CRM if import was successful
if (failedChunks === 0 && totalSuccessfullyUpserted > 0) {
    const crmSyncResult = await crmSyncService.autoSyncAfterImport({
        workspaceId,
        source: "csv",
        listId,
    });
}
```

### 2. HubSpot Contact Sync

Add this to your HubSpot sync controller (`services/sync-service/src/tasks/syncHubspot/controller.ts`):

```typescript
import { crmSyncService } from "@/server/services/crm-sync";

// After successful contact sync in syncHubspot function:
if (contactsProcessed > 0) {
    try {
        await crmSyncService.autoSyncAfterImport({
            workspaceId: hubspotAuth.workspace_id,
            source: "hubspot",
            listId: hubspotListId?.toString(),
        });
        log.info("CRM sync completed after HubSpot sync");
    } catch (error) {
        log.error("CRM sync failed after HubSpot sync", { error });
        // Don't fail the HubSpot sync
    }
}
```

### 3. Salesforce Campaign Sync

Add this to your Salesforce sync controller (`services/sync-service/src/tasks/syncSalesforce/controller.ts`):

```typescript
import { crmSyncService } from "@/server/services/crm-sync";

// After successful campaign member sync:
if (membersProcessed > 0) {
    try {
        await crmSyncService.autoSyncAfterImport({
            workspaceId,
            source: "salesforce",
            campaignId: salesforceCampaignId,
        });
        log.info("CRM sync completed after Salesforce sync");
    } catch (error) {
        log.error("CRM sync failed after Salesforce sync", { error });
        // Don't fail the Salesforce sync
    }
}
```

### 4. Campaign Contact Generation

Add this to your campaign generation workflows (`services/queue-service/src/tasks/generateCampaignLeads/controller.ts`):

```typescript
import { crmSyncService } from "@/server/services/crm-sync";

// After inserting campaign contacts:
if (contactsToInsert.length > 0) {
    await insertCampaignContacts(contactsToInsert);

    try {
        await crmSyncService.autoSyncAfterImport({
            workspaceId: campaign.workspace_id,
            source: "campaign",
            campaignId: campaign.id,
        });
        log.info("CRM sync completed after campaign contact generation");
    } catch (error) {
        log.error("CRM sync failed after campaign contact generation", {
            error,
        });
        // Don't fail the campaign generation
    }
}
```

### 5. Campaign Contact Enrichment

Add this to your campaign enrichment workflows (`services/queue-service/src/tasks/enrichLeads/controller.ts`):

```typescript
import { crmSyncService } from "@/server/services/crm-sync";

// After successful contact enrichment:
if (contactsEnriched > 0) {
    try {
        await crmSyncService.autoSyncAfterImport({
            workspaceId,
            source: "contacts",
            campaignId,
        });
        log.info("CRM sync completed after contact enrichment");
    } catch (error) {
        log.error("CRM sync failed after contact enrichment", { error });
        // Don't fail the enrichment
    }
}
```

## 📊 Data Mapping Strategy

### Accounts (`crm_accounts`)

**Primary Key:** `(workspace_id, domain)`

**Data Sources:**

-   **Domain extraction:** Email domains, company domains (cleaned of www.)
-   **Company names:** From company_name fields or fallback to domain
-   **Location data:** City, state from HubSpot contacts
-   **Source tracking:** Arrays of originating tables
-   **Lead sources:** 'csv_import', 'hubspot_import', 'salesforce_import', 'contacts_enriched'

### Leads (`crm_leads`)

**Primary Key:** `(workspace_id, email)`

**Data Sources:**

-   **Names:** first_name, last_name from all sources
-   **Contact info:** email, phone_number, linkedin_url
-   **Job info:** job_title from jobtitle, title fields
-   **Location:** city, state_province, postal_code, country
-   **Account linking:** Auto-linked to crm_accounts via domain matching
-   **Status mapping:** Salesforce status → lead_status conversion
-   **Tags:** List names, campaign names as tags for organization

### Smart Conflict Resolution

-   **Preserves existing data** when new data is null/empty
-   **Updates with new data** when existing data is null/empty
-   **Merges source_tables** arrays to track data lineage
-   **Concatenates tags** arrays for comprehensive labeling

## 🔄 Sync Strategies

### 1. Auto-Sync (Recommended)

Automatically triggered after successful imports:

-   ✅ **CSV imports** - Already implemented
-   🔄 **HubSpot sync** - Add integration code above
-   🔄 **Salesforce sync** - Add integration code above
-   🔄 **Campaign contact generation** - Add integration code above
-   🔄 **Campaign enrichment** - Add integration code above

### 2. Manual Sync

Via API endpoint for on-demand syncing:

```bash
# Sync all sources
curl -X POST /api/crm/sync -H "Content-Type: application/json" -d '{"source": "all"}'

# Sync specific source
curl -X POST /api/crm/sync -H "Content-Type: application/json" -d '{"source": "csv", "listId": "list-uuid"}'

# Sync campaign contacts
curl -X POST /api/crm/sync -H "Content-Type: application/json" -d '{"source": "campaign", "campaignId": "campaign-uuid"}'
```

### 3. Batch Sync

For data cleanup or initial CRM setup:

```typescript
import { batchSyncAllSourcesToCrm } from "@/server/services/crm-integration-examples";

const result = await batchSyncAllSourcesToCrm(workspaceId);
```

### 4. Scheduled Sync

For periodic data refresh:

```typescript
import { scheduledCrmSync } from "@/server/services/crm-integration-examples";

// Run daily/weekly
const results = await scheduledCrmSync(workspaceIds);
```

## 🎯 Usage Examples

### Run Initial Migration

```sql
-- Run the migration to create sync functions
-- File: db/supabase/migrations/20250110120001_create_crm_sync_functions.sql

-- Sync existing data for a workspace
SELECT * FROM sync_all_imports_to_crm('workspace-uuid');
```

### Manual Sync via API

```typescript
// Frontend usage
const response = await fetch("/api/crm/sync", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
        source: "all", // or 'csv', 'hubspot', 'salesforce', 'contacts', 'campaign'
    }),
});

const result = await response.json();
console.log(
    `Synced ${result.summary.totalAccounts} accounts and ${result.summary.totalLeads} leads`,
);
```

### Check Sync Results

```sql
-- View CRM data with source tracking
SELECT
    ca.domain,
    ca.name,
    ca.source_tables,
    COUNT(cl.id) as lead_count
FROM crm_accounts ca
LEFT JOIN crm_leads cl ON cl.crm_account_id = ca.id
WHERE ca.workspace_id = 'your-workspace-id'
GROUP BY ca.id, ca.domain, ca.name, ca.source_tables;
```

## 🔍 Monitoring & Logging

### Log Messages to Watch For

-   ✅ `"CSV imports sync completed"` - Successful CSV→CRM sync
-   ✅ `"HubSpot contacts sync completed"` - Successful HubSpot→CRM sync
-   ✅ `"Salesforce contacts sync completed"` - Successful Salesforce→CRM sync
-   ❌ `"CRM sync failed after [source] import"` - Integration errors

### Metrics to Track

-   **Sync success rates** by source type
-   **Account/lead creation rates** from different sources
-   **Data quality** - records with missing key fields
-   **Sync latency** - time from import to CRM availability

## 🚦 Next Steps

1. **✅ Run the migration** to create sync functions
2. **🔄 Add integrations** to HubSpot and Salesforce sync workflows
3. **📊 Test with sample data** from each import source
4. **⚡ Set up monitoring** for sync success/failure rates
5. **🔄 Consider scheduled syncs** for data freshness
6. **🎯 Extend opportunity creation** from high-value leads

## 🆘 Troubleshooting

### Common Issues

1. **Function not found errors** - Ensure migration ran successfully
2. **Permission errors** - Check RLS policies on CRM tables
3. **Data not syncing** - Verify workspace_id matches across tables
4. **Duplicate accounts** - Check domain extraction logic

### Debug Queries

```sql
-- Check if functions exist
SELECT routine_name FROM information_schema.routines
WHERE routine_name LIKE 'sync_%_to_crm';

-- Manual sync test
SELECT * FROM sync_imported_contacts_to_crm('workspace-id'::uuid, null);

-- Check source table tracking
SELECT DISTINCT unnest(source_tables) as source FROM crm_leads;
```

This integration strategy ensures that all your contact import sources automatically populate your CRM tables, providing a unified view of accounts and leads across your entire platform! 🎉

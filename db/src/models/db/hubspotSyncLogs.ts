import { z } from "zod";

export const hubspotSyncLogRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    created_at: z.string(),
    exception_details: z.string(),
    last_refreshed_at: z.string(),
    status: z.string(),
    sync_entity: z.string(),
    sync_type: z.string(),
    updated_at: z.string(),
});

export const hubspotSyncLogInsert = hubspotSyncLogRow.partial({
    created_at: true,
    id: true,
    last_refreshed_at: true,
    updated_at: true,
});

export const hubspotSyncLogUpdate = hubspotSyncLogRow.partial();

export type HubspotSyncLogRow = z.infer<typeof hubspotSyncLogRow>;
export type HubspotSyncLogInsert = z.infer<typeof hubspotSyncLogInsert>;
export type HubspotSyncLogUpdate = z.infer<typeof hubspotSyncLogUpdate>;

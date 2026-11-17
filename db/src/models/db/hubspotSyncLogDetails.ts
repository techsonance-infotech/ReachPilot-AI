import { z } from "zod";

export const hubspotSyncLogDetailRow = z.object({
    id: z.string(),
    contact_id: z.string(),
    sync_log_id: z.string(),
    workspace_id: z.string(),
    created_at: z.string(),
    exception_details: z.string(),
    last_refreshed_at: z.string(),
    status: z.string(),
    updated_at: z.string(),
});

export const hubspotSyncLogDetailInsert = hubspotSyncLogDetailRow.partial({
    created_at: true,
    id: true,
    last_refreshed_at: true,
    updated_at: true,
});

export const hubspotSyncLogDetailUpdate = hubspotSyncLogDetailRow.partial();

export type HubspotSyncLogDetailRow = z.infer<typeof hubspotSyncLogDetailRow>;
export type HubspotSyncLogDetailInsert = z.infer<
    typeof hubspotSyncLogDetailInsert
>;
export type HubspotSyncLogDetailUpdate = z.infer<
    typeof hubspotSyncLogDetailUpdate
>;

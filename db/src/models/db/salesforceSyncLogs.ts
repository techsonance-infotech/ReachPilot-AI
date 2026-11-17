import { z } from "zod";

export const salesforceSyncLogRow = z.object({
    created_at: z.string(),
    exception_details: z.string(),
    id: z.string(),
    last_refreshed_at: z.string(),
    status: z.string(),
    sync_entity: z.string(),
    sync_type: z.string(),
    updated_at: z.string(),
    workspace_id: z.string(),
});

export const salesforceSyncLogInsert = salesforceSyncLogRow.partial({
    created_at: true,
    id: true,
    last_refreshed_at: true,
    updated_at: true,
});

export const salesforceSyncLogUpdate = salesforceSyncLogRow.partial();

export type SalesforceSyncLogRow = z.infer<typeof salesforceSyncLogRow>;
export type SalesforceSyncLogInsert = z.infer<typeof salesforceSyncLogInsert>;
export type SalesforceSyncLogUpdate = z.infer<typeof salesforceSyncLogUpdate>;

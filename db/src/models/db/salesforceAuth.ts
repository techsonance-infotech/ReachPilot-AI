import { z } from "zod";
import { genericStatus } from "./enums";

export const salesforceAuthRow = z.object({
    access_token: z.string(),
    created_at: z.string(),
    custom_fields: z.array(z.string()).nullable(),
    fields_synced: z.boolean().nullable(),
    id: z.string(),
    instance_url: z.string(),
    last_refreshed_at: z.string(),
    linkedin_url_field: z.string().nullable(),
    refresh_token: z.string(),
    sf_user_id: z.string().nullable(),
    sf_user_type: z.string().nullable(),
    standard_fields: z.array(z.string()).nullable(),
    lead_status_field: z.string().nullable(),
    last_synced_at: z.string().nullable(),
    sync_status: genericStatus,
    updated_at: z.string(),
    workspace_id: z.string(),
});

export const salesforceAuthInsert = salesforceAuthRow.partial({
    created_at: true,
    custom_fields: true,
    fields_synced: true,
    id: true,
    last_refreshed_at: true,
    linkedin_url_field: true,
    sf_user_id: true,
    sf_user_type: true,
    standard_fields: true,
    lead_status_field: true,
    last_synced_at: true,
    sync_status: true,
    updated_at: true,
});

export const salesforceAuthUpdate = salesforceAuthRow.partial();

export type SalesforceAuthRow = z.infer<typeof salesforceAuthRow>;
export type SalesforceAuthInsert = z.infer<typeof salesforceAuthInsert>;
export type SalesforceAuthUpdate = z.infer<typeof salesforceAuthUpdate>;

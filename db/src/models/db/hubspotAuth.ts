import { z } from "zod";
import { genericStatus } from "./enums";

export const hubspotAuthRow = z.object({
    id: z.string(),
    app_id: z.string(),
    hub_id: z.string(),
    workspace_id: z.string(),
    access_token: z.string(),
    contact_fields: z.array(z.string()).nullable(),
    created_at: z.string(),
    hub_domain: z.string(),
    last_refreshed_at: z.string(),
    linkedin_url_field: z.string().nullable(),
    refresh_token: z.string(),
    lead_status_field: z.string().nullable(),
    last_synced_at: z.string().nullable(),
    sync_status: genericStatus,
    updated_at: z.string(),
    user_email: z.string(),
});

export const hubspotAuthInsert = hubspotAuthRow.partial({
    contact_fields: true,
    created_at: true,
    id: true,
    last_refreshed_at: true,
    linkedin_url_field: true,
    lead_status_field: true,
    last_synced_at: true,
    sync_status: true,
    updated_at: true,
});

export const hubspotAuthUpdate = hubspotAuthRow.partial();

export type HubspotAuthRow = z.infer<typeof hubspotAuthRow>;
export type HubspotAuthInsert = z.infer<typeof hubspotAuthInsert>;
export type HubspotAuthUpdate = z.infer<typeof hubspotAuthUpdate>;

import { z } from "zod";

export const hubspotContactListRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    list_id: z.number(),
    name: z.string(),
    created_at: z.string(),
    updated_at: z.string(),
    last_refreshed_at: z.string(),
});

export const hubspotContactListInsert = hubspotContactListRow.partial({
    id: true,
    created_at: true,
    updated_at: true,
    last_refreshed_at: true,
});

export const hubspotContactListUpdate = hubspotContactListRow.partial();

export type HubspotContactListRow = z.infer<typeof hubspotContactListRow>;
export type HubspotContactListInsert = z.infer<typeof hubspotContactListInsert>;
export type HubspotContactListUpdate = z.infer<typeof hubspotContactListUpdate>;

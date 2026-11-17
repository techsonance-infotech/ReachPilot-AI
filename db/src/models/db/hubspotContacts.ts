import { z } from "zod";

export const hubspotContactRow = z.object({
    id: z.string(),
    contact_id: z.string(),
    workspace_id: z.string(),
    address: z.string().nullable(),
    city: z.string().nullable(),
    company: z.string().nullable(),
    created_at: z.string(),
    email: z.string().nullable(),
    firstname: z.string().nullable(),
    jobtitle: z.string().nullable(),
    last_refreshed_at: z.string(),
    lastname: z.string().nullable(),
    linkedin_url: z.string().nullable(),
    phone: z.string().nullable(),
    state: z.string().nullable(),
    updated_at: z.string(),
    zip: z.string().nullable(),
    list_id: z.number().nullable(),
});

export const hubspotContactInsert = hubspotContactRow.partial({
    address: true,
    city: true,
    company: true,
    created_at: true,
    email: true,
    firstname: true,
    id: true,
    jobtitle: true,
    last_refreshed_at: true,
    lastname: true,
    linkedin_url: true,
    phone: true,
    state: true,
    updated_at: true,
    zip: true,
    list_id: true,
});

export const hubspotContactUpdate = hubspotContactRow.partial();

export const hubspotContactsWithPageCount = z.object({
    hubspotContacts: z.array(hubspotContactRow),
    count: z.number(),
});

export type HubspotContactsWithPageCount = z.infer<
    typeof hubspotContactsWithPageCount
>;

export type HubspotContactRow = z.infer<typeof hubspotContactRow>;
export type HubspotContactInsert = z.infer<typeof hubspotContactInsert>;
export type HubspotContactUpdate = z.infer<typeof hubspotContactUpdate>;

import { z } from "zod";
import { json } from "../common";

export const importedContactRow = z.object({
    company_name: z.string().nullable(),
    country: z.string().nullable(),
    created_at: z.string(),
    email: z.string().nullable(),
    first_name: z.string().nullable(),
    id: z.string(),
    job_title: z.string().nullable(),
    last_name: z.string().nullable(),
    linkedin_url: z.string().nullable(),
    list_id: z.string(),
    name: z.string().nullable(),
    phone_number: z.string().nullable(),
    updated_at: z.string(),
    workspace_id: z.string(),
    website_url: z.string().nullable(),
    custom_data: json.nullable(),
});

export const importedContactInsert = importedContactRow.partial({
    company_name: true,
    country: true,
    created_at: true,
    first_name: true,
    email: true,
    id: true,
    job_title: true,
    last_name: true,
    linkedin_url: true,
    name: true,
    phone_number: true,
    updated_at: true,
    website_url: true,
    custom_data: true,
});

export const importedContactUpdate = importedContactRow.partial();

export type ImportedContactRow = z.infer<typeof importedContactRow>;
export type ImportedContactInsert = z.infer<typeof importedContactInsert>;
export type ImportedContactUpdate = z.infer<typeof importedContactUpdate>;

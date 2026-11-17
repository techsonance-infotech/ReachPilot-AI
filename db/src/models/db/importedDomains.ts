import { z } from "zod";

export const importedDomainRow = z.object({
    created_at: z.string(),
    id: z.string(),
    list_id: z.string(),
    name: z.string(),
    updated_at: z.string(),
    workspace_id: z.string(),
    company_name: z.string().nullable(),
    company_linkedin_url: z.string().nullable(),
});

export const importedDomainInsert = importedDomainRow.partial({
    created_at: true,
    id: true,
    updated_at: true,
});

export const importedDomainUpdate = importedDomainRow.partial();

export const importedDomainsWithPageCount = z.object({
    importedDomains: z.array(importedDomainRow),
    count: z.number(),
});

export type ImportedDomainsWithPageCount = z.infer<
    typeof importedDomainsWithPageCount
>;

export type ImportedDomainRow = z.infer<typeof importedDomainRow>;
export type ImportedDomainInsert = z.infer<typeof importedDomainInsert>;
export type ImportedDomainUpdate = z.infer<typeof importedDomainUpdate>;

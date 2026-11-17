import { z } from "zod";
import { customDomainStatus } from "./enums";

export const customDomainRow = z.object({
    id: z.string(),
    workspace_id: z.string(),
    domain: z.string(),
    status: customDomainStatus.nullable(),
    created_at: z.string().nullable(),
    updated_at: z.string().nullable(),
});
export const customDomainInsert = customDomainRow.omit({
    id: true,
    created_at: true,
    updated_at: true,
});
export const customDomainUpdate = customDomainRow.partial();

export type CustomDomainRow = z.infer<typeof customDomainRow>;
export type CustomDomainInsert = z.infer<typeof customDomainInsert>;
export type CustomDomainUpdate = z.infer<typeof customDomainUpdate>;

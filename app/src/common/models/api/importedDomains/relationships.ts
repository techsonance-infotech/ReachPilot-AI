import { importedDomainRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const importedDomainsWithPageCount = z.object({
    importedDomains: z.array(importedDomainRow),
    count: z.number(),
});

export type ImportedDomainsWithPageCount = z.infer<
    typeof importedDomainsWithPageCount
>;

import { importedContactRow } from "@instasdr/db";
import { z } from "zod";

export const importedContactWithPageCount = z.object({
    importedContacts: z.array(importedContactRow),
    count: z.number(),
});

export type ImportedContactWithPageCount = z.infer<
    typeof importedContactWithPageCount
>;

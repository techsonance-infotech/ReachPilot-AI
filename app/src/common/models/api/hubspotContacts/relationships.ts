import { hubspotContactRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const hubspotContactsWithPageCount = z.object({
    hubspotContacts: z.array(hubspotContactRow),
    count: z.number(),
});

export type HubspotContactsWithPageCount = z.infer<
    typeof hubspotContactsWithPageCount
>;

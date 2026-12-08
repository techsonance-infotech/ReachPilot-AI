import { hubspotContactListRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const hubspotContactListRowWithCount = hubspotContactListRow.extend({
    count: z.number(),
});

export type HubspotContactListRowWithCount = z.infer<
    typeof hubspotContactListRowWithCount
>;

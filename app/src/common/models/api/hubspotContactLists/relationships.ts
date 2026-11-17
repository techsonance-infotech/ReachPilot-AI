import { hubspotContactListRow } from "@instasdr/db";
import { z } from "zod";

export const hubspotContactListRowWithCount = hubspotContactListRow.extend({
    count: z.number(),
});

export type HubspotContactListRowWithCount = z.infer<
    typeof hubspotContactListRowWithCount
>;

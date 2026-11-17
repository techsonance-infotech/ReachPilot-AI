import { z } from "zod";

export const hubspotEmailDirection = z.enum([
    "EMAIL",
    "INCOMING_EMAIL",
    "FORWARDED_EMAIL",
]);
export type HubspotEmailDirection = z.infer<typeof hubspotEmailDirection>;

export const hubspotEmailStatus = z.enum([
    "BOUNCED",
    "FAILED",
    "SCHEDULED",
    "SENDING",
    "SENT",
]);
export type HubspotEmailStatus = z.infer<typeof hubspotEmailStatus>;

export const syncMessageMessage = z.object({
    emailId: z.string(),
});
export type SyncMessageMessage = z.infer<typeof syncMessageMessage>;

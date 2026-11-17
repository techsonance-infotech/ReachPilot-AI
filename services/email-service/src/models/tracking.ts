import { z } from "zod";

const emptyObject = z.record(z.never());

export const openEvent = z.object({
    type: z.literal("Open"),
    emailId: z.string(),
    payload: emptyObject,
});
export type OpenEvent = z.infer<typeof openEvent>;

export const linkClickEvent = z.object({
    type: z.literal("LinkClick"),
    emailId: z.string(),
    payload: z.object({
        url: z.string(),
    }),
});
export type LinkClickEvent = z.infer<typeof linkClickEvent>;

export const unsubscribeEvent = z.object({
    type: z.literal("Unsubscribe"),
    emailId: z.string(),
    payload: z.object({
        campaignId: z.string(),
        contactId: z.string(),
        method: z.enum(["LinkClick", "Reply"]),
    }),
});
export type UnsubscribeEvent = z.infer<typeof unsubscribeEvent>;

export const trackingEvent = z.union([
    linkClickEvent,
    openEvent,
    unsubscribeEvent,
]);
export type TrackingEvent = z.infer<typeof trackingEvent>;

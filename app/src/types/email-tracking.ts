import { z } from "zod";

export const openEvent = z.object({
    type: z.literal("Open"),
    emailId: z.string(),
    payload: z.object({}),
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

export const trackingEvent = z.union([linkClickEvent, openEvent]);
export type TrackingEvent = z.infer<typeof trackingEvent>;

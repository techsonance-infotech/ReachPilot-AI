import { z } from "zod";

export const emailMetricsBody = z.object({
    startDate: z.string(),
    endDate: z.string(),
});
export type EmailMetricsBody = z.infer<typeof emailMetricsBody>;

export const eventAggregationsInDay = z.object({
    day: z.string(),
    open_count: z.number(),
    link_click_count: z.number(),
    reply_count: z.number(),
    schedule_count: z.number(),
    send_count: z.number(),
    bounced_count: z.number(),
});
export type EventAggregationsInDay = z.infer<typeof eventAggregationsInDay>;

export const emailMetricsResponse = z.array(eventAggregationsInDay);
export type EmailMetricsResponse = z.infer<typeof emailMetricsResponse>;

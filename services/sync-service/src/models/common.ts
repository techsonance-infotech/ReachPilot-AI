import { z } from "zod";

export const pagination = z.object({
    page: z.number().describe("The current page number"),
    per_page: z.number().describe("The number of items per page"),
    total_entries: z.number().describe("The total number of items"),
    total_pages: z.number().describe("The total number of pages"),
});
export type Pagination = z.infer<typeof pagination>;

export const sqsMessage = z.object({
    id: z.string().describe("The unique ID of the message"),
    body: z.string().describe("The message body"),
});

export type SQSMessage = z.infer<typeof sqsMessage>;

import { z } from "zod";

export const pagination = z.object({
    page: z.number().describe("The current page number"),
    per_page: z.number().describe("The number of items per page"),
    total_entries: z.number().describe("The total number of items"),
    total_pages: z.number().describe("The total number of pages"),
});
export type Pagination = z.infer<typeof pagination>;

export const paginationSearchParam = z.object({
    page: z.string(),
    page_size: z.string(),
});

export type PaginationSearchParam = z.infer<typeof paginationSearchParam>;

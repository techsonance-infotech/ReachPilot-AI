import { csvHeader, csvRow } from "@/common/models/api/lists";
import { listType, listRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const getListsSearchParams = z.object({
    searchText: z.string().nullable().optional(),
    type: z.string().nullable().optional(),
    name: z.string().nullable().optional(),
});

export type GetListsSearchParams = z.infer<typeof getListsSearchParams>;

export const createListBody = z.object({
    name: z.string(),
    type: listType,
});
export type CreateListBody = z.infer<typeof createListBody>;

export const createListResponse = listRow;
export type CreateListResponse = z.infer<typeof createListResponse>;

export const importDomainsBody = z.object({
    data: z.array(csvRow),
    headers: z.array(csvHeader),
});
export type ImportDomainsBody = z.infer<typeof importDomainsBody>;

export const importContactsBody = z.object({
    data: z.array(csvRow),
    headers: z.array(csvHeader),
});

export type ImportContactsBody = z.infer<typeof importContactsBody>;

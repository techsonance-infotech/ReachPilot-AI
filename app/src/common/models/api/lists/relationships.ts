import { listRow } from "@instasdr/db";
import { z } from "zod";

export const listRowWithCount = listRow.extend({
    count: z.number(),
});

export type ListRowWithCount = z.infer<typeof listRowWithCount>;

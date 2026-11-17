import { z } from "zod";
import { contactListImportStatus, listType } from "./enums";
import { json } from "../common";

export const listRow = z.object({
    created_at: z.string(),
    id: z.string(),
    import_error: z.string().nullable(),
    import_status: contactListImportStatus.nullable(),
    name: z.string(),
    type: listType.nullable(),
    updated_at: z.string(),
    workspace_id: z.string(),
    custom_fields: z.array(z.string()).nullable(),
    mapped_columns: json.nullable(),
});

export const listInsert = listRow.partial({
    created_at: true,
    id: true,
    import_error: true,
    import_status: true,
    type: true,
    updated_at: true,
    custom_fields: true,
    mapped_columns: true,
});

export const listUpdate = listRow.partial();

export type ListRow = z.infer<typeof listRow>;
export type ListInsert = z.infer<typeof listInsert>;
export type ListUpdate = z.infer<typeof listUpdate>;

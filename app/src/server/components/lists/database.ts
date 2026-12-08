import { ApiError } from "@/common/models/api/ApiError";
import { GetListsSearchParams } from "@/common/models/api/lists/crud";
import {
    listInsert,
    ListInsert,
    ListRow,
    listRow,
    ListUpdate,
    Database,
    listType,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { ListRowWithCount } from "@/common/models/api/lists/relationships";
import { json } from "@reachpilot-ai/db/src/models/common";

type Json = Database["public"]["Tables"]["lists"]["Row"]["mapped_columns"];

export async function getAllLists(
    workspaceId: string,
    searchParams: GetListsSearchParams,
): Promise<ListRowWithCount[]> {
    const supabase = createSupabaseServiceClient();

    const query = supabase
        .from("lists")
        .select("*, imported_contacts(count), imported_domains(count)")
        .eq("workspace_id", workspaceId);

    if (searchParams.searchText) {
        query.ilike("name", `%${searchParams.searchText}%`);
    }
    if (searchParams.type) {
        query.eq(
            "type",
            searchParams.type as
                | typeof listType.Values.CONTACT
                | typeof listType.Values.DOMAIN
                | typeof listType.Values.LINKEDIN
                | typeof listType.Values.VISITOR,
        );
    }
    if (searchParams.name) {
        query.eq("name", searchParams.name);
    }

    const { data, error } = await query;

    if (error) {
        throw error;
    }

    return data.map(({ imported_contacts, imported_domains, ...list }) => {
        return {
            ...list,
            count:
                searchParams.type === listType.Values.DOMAIN
                    ? (imported_domains[0]?.count ?? 0)
                    : (imported_contacts[0]?.count ?? 0),
            // Ensure mapped_columns is stored as Json type for the Zod schema
            mapped_columns: list.mapped_columns
                ? json.parse(list.mapped_columns)
                : null,
        };
    });
}

export async function createList(list: ListInsert): Promise<ListRow> {
    log.debug(`Inserting list into database`, {
        list,
    });
    const supabase = createSupabaseServiceClient();

    const { data: listData, error: parseError } = listInsert.safeParse(list);

    if (parseError) {
        throw parseError;
    }

    // Handle mapped_columns type conversion if needed
    const recordData = {
        ...listData,
        mapped_columns: listData.mapped_columns as Json,
    };

    const result = await supabase.from("lists").insert(recordData).select();

    if (result.error?.code === "23505") {
        throw new Error("List name already used");
    }

    if (result.error) {
        throw result.error;
    }

    // Ensure returned data has mapped_columns as Json type for Zod schema
    return {
        ...result.data[0],
        mapped_columns: result.data[0].mapped_columns
            ? json.parse(result.data[0].mapped_columns)
            : null,
    };
}

export async function getNewListName(
    list: Pick<ListInsert, "workspace_id" | "name">,
) {
    const supabase = createSupabaseServiceClient();

    const { data: lists, error } = await supabase
        .from("lists")
        .select("name")
        .eq("workspace_id", list.workspace_id)
        .ilike("name", `${list.name}%`);

    if (error) {
        log.error("Error getting lists for new list name", {
            error,
            list,
        });
        throw error;
    }

    const nameExists = lists.some((l) => l.name === list.name);
    if (!nameExists) {
        return list.name;
    }

    let maxNumber = 0;
    const pattern = new RegExp(
        `^${list.name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")} \\((\\d+)\\)$`,
    );

    lists.forEach((l) => {
        const match = l.name.match(pattern);
        if (match) {
            const num = Number(match[1]);
            if (num > maxNumber) {
                maxNumber = num;
            }
        }
    });

    return `${list.name} (${maxNumber + 1})`;
}

export async function getList(workspaceId: string, listId: string) {
    const supabase = createSupabaseServiceClient();

    if (!listId) {
        throw new ApiError({
            message: "List not found",
            status: 404,
        });
    }

    const { data, error } = await supabase
        .from("lists")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", listId)
        .maybeSingle();

    if (error) {
        throw error;
    }

    // If no data found, return null instead of trying to parse it
    if (!data) {
        return null;
    }

    const parsed = listRow.safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteList(workspaceId: string, listId: string) {
    const supabase = createSupabaseServiceClient();
    if (!listId) {
        throw new ApiError({
            message: "List not found",
            status: 404,
        });
    }

    const { data, error } = await supabase
        .from("lists")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", listId);

    if (error) {
        throw error;
    }

    return data;
}

export async function updateListRow(
    list: ListUpdate & { id: string; workspace_id: string },
): Promise<ListRow> {
    log.debug(`Updating list in database`, {
        list,
    });
    const supabase = createSupabaseServiceClient();

    // Convert mapped_columns if needed
    const updateData = {
        ...list,
        mapped_columns: list.mapped_columns as Json,
    };

    const { data, error } = await supabase
        .from("lists")
        .update(updateData)
        .eq("id", list.id)
        .eq("workspace_id", list.workspace_id)
        .select()
        .single();

    if (error) {
        log.error("Error updating list", {
            error,
            list,
        });

        throw error;
    }

    // Ensure returned data has mapped_columns as Json type for Zod schema
    return {
        ...data,
        mapped_columns: data.mapped_columns
            ? json.parse(data.mapped_columns)
            : null,
    };
}

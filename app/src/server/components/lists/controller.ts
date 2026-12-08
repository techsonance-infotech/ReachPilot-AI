import { CreateListBody } from "@/common/models/api/lists/crud";
import * as db from "./database";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import { ListUpdate, WorkspaceRow } from "@reachpilot-ai/db";

export async function createList(
    listBody: CreateListBody,
    workspace: WorkspaceRow,
) {
    const list = await db.createList({
        ...listBody,
        workspace_id: workspace.id,
    });

    return list;
}

export async function updateList(
    workspaceId: string,
    list: ListUpdate,
    listId: string,
) {
    const dbList = await db.getList(workspaceId, listId);

    if (!dbList || dbList.workspace_id !== workspaceId) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "List not found",
        });
    }

    const updatedList = await db.updateListRow({
        ...list,
        id: dbList.id,
        workspace_id: dbList.workspace_id,
    });

    return updatedList;
}

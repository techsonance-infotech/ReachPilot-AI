import { getAllLists } from "@/server/components/lists/database";
import { route } from "@/server/utils/routes";
import * as db from "./database";
import { ApiError } from "@/common/models/api/ApiError";
import { createListBody } from "@/common/models/api/lists/crud";
import * as controller from "./controller";
import { getListsSearchParams } from "@/common/models/api/lists/crud";
import { listRow, listUpdate } from "@reachpilot-ai/db";

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: createListBody,
        response: listRow,
    },
    async function ({ body, workspace }) {
        const sellerPersonas = await controller.createList(body, workspace);

        return sellerPersonas;
    },
);

export const GET = route<never, never, "name" | "searchText" | "type">(
    {
        auth: "required",
        searchParams: getListsSearchParams,
    },
    async function ({ workspace, searchParams }) {
        const lists = await getAllLists(workspace.id, searchParams);

        return lists;
    },
);

// Add a new GET handler for retrieving a single list by ID
export const getSingleList = {
    GET: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const { id: listId } = params;

            const list = await db.getList(workspace.id, listId);

            if (!list) {
                throw new ApiError({
                    status: 404,
                    message: "List not found",
                });
            }

            return list;
        },
    ),
};

export const DELETE = route<never, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async function ({ workspace, params }) {
        const { id: listId } = params;

        const list = await db.getList(workspace.id, listId);

        if (!list) {
            throw new ApiError({
                status: 404,
                message: "List not found",
            });
        }

        return db.deleteList(workspace.id, listId);
    },
);

export const PATCH = route<typeof listUpdate, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: listUpdate,
    },
    async ({ workspace, body, params }) => {
        const list = await controller.updateList(workspace.id, body, params.id);

        return list;
    },
);

import { route } from "@/server/utils/routes";
import * as db from "./database";
import { paginationSearchParam } from "@/common/models/common";
import { NextResponse } from "next/server";
import { getCsvFileForImportedContactsExport } from "@/server/components/contactLists/controller";
import { getContactListCount } from "@/server/components/contacts/database";
import { getContactListCountParams } from "@/common/models/api/lists";

export const GET = route<never, "id">(
    {
        auth: "required",
    },
    async function ({ workspace, params }, { nextUrl }) {
        const searchParams = nextUrl.searchParams;

        const parsed = paginationSearchParam.safeParse({
            page: searchParams.get("page"),
            page_size: searchParams.get("page_size"),
        });

        if (parsed.error) {
            throw parsed.error;
        }

        const { id } = params;
        const searchQuery = searchParams.get("search") || "";

        const lists = await db.getAllImportedContacts(
            workspace.id,
            id,
            parsed.data,
            searchQuery,
        );

        return lists;
    },
);

export const downloadContactLeads = {
    downloadCSV: {
        GET: route<never, "id">(
            { auth: "required", roles: ["Owner", "Manager"] },
            async function ({ workspace, params }) {
                const { id: listId } = params;

                const csv = await getCsvFileForImportedContactsExport(
                    workspace.id,
                    listId,
                );

                return new NextResponse(csv, {
                    headers: {
                        "Content-Type": "text/csv",
                        "Content-Disposition":
                            'attachment; filename="leads.csv"',
                    },
                });
            },
        ),
    },
};

export const contactList = {
    count: route<never, "id", "sourceType">(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            searchParams: getContactListCountParams,
        },
        async function ({ workspace, params, searchParams }) {
            const { id: listId } = params;
            const { sourceType } = searchParams;

            const count = await getContactListCount(
                sourceType,
                listId,
                workspace.id,
            );

            return { count };
        },
    ),
};

export const visitorContacts = {
    GET: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }, { nextUrl }) {
            const searchParams = nextUrl.searchParams;

            const parsed = paginationSearchParam.safeParse({
                page: searchParams.get("page"),
                page_size: searchParams.get("page_size"),
            });

            if (parsed.error) {
                throw parsed.error;
            }

            const { id } = params;
            const searchQuery = searchParams.get("search") || "";

            const visitorContacts = await db.getAllVisitorContacts(
                workspace.id,
                id,
                parsed.data,
                searchQuery,
            );

            return visitorContacts;
        },
    ),
};

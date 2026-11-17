import { route } from "@/server/utils/routes";
import * as db from "./database";
import { paginationSearchParam } from "@/common/models/common";
import { NextResponse } from "next/server";
import { getCsvFileForImportedDomainsExport } from "@/server/components/domainsList/controller";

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

        const { id: listId } = params;
        const search = searchParams.get("search") || undefined;

        const domains = await db.getAllImportedDomains(
            workspace.id,
            listId,
            parsed.data,
            search,
        );

        return domains;
    },
);

export const downloadDomains = {
    downloadCSV: {
        GET: route<never, "id">(
            { auth: "required", roles: ["Owner", "Manager"] },
            async function ({ workspace, params }) {
                const { id: listId } = params;

                const csvData = await getCsvFileForImportedDomainsExport(
                    workspace.id,
                    listId,
                );

                return new NextResponse(csvData, {
                    headers: {
                        "Content-Type": "text/csv",
                        "Content-Disposition":
                            'attachment; filename="domain.csv"',
                    },
                });
            },
        ),
    },
};

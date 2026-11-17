import { paginationSearchParam } from "@/common/models/common";
import { getHubspotContactLists } from "@/server/components/hubspot/database";
import { route } from "@/server/utils/routes";
import * as db from "./database";
import { getCsvFileForHubspotListContacts } from "@/server/components/hubspot/controller";
import { NextResponse } from "next/server";
import { getHubspotAuthDetails } from "@/server/services/hubspot";
import { ApiError } from "@/common/models/api/ApiError";
import { z } from "zod";
import { createSupabaseServiceClient } from "@/server/services/supabase";

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        const hubspotAuth = await getHubspotAuthDetails(workspace.id);

        return hubspotAuth;
    },
);

export const PATCH = route(
    {
        auth: "required",
        body: z.object({
            linkedin_url_field: z.string(),
            lead_status_field: z.string(),
        }),
        roles: ["Manager", "Owner"],
    },
    async function ({ workspace, body }) {
        const hubspotAuth = await getHubspotAuthDetails(workspace.id);
        if (!hubspotAuth) {
            return new ApiError({
                status: 404,
                message: "Hubspot auth not found",
            });
        }

        const updatedHubspotAuth = await db.updateHubspotConfiguration({
            id: hubspotAuth.id,
            linkedin_url_field: body.linkedin_url_field,
            lead_status_field: body.lead_status_field,
        });

        return updatedHubspotAuth;
    },
);

export const DELETE = route(
    {
        auth: "required",
        roles: ["Manager", "Owner"],
    },
    async function ({ workspace }) {
        await logoutHubspot(workspace.id);
    },
);

export const contactList = {
    GET: route(
        {
            auth: "required",
        },
        async function ({ workspace }) {
            const contactLists = await getHubspotContactLists(workspace.id);

            return contactLists;
        },
    ),

    contacts: {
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

                const { id: listId } = params;
                const search = searchParams.get("search") || "";

                const hubspotContacts = await db.getHubspotListContacts(
                    workspace.id,
                    listId,
                    parsed.data,
                    search,
                );

                return hubspotContacts;
            },
        ),

        download: {
            GET: route<never, "id">(
                { auth: "required", roles: ["Owner", "Manager"] },
                async function ({ workspace, params }) {
                    const { id: hubspotContactListId } = params;

                    const csv = await getCsvFileForHubspotListContacts(
                        workspace.id,
                        hubspotContactListId,
                    );

                    return new NextResponse(csv, {
                        headers: {
                            "Content-Type": "text/csv",
                            "Content-Disposition":
                                'attachment; filename="contacts.csv"',
                        },
                    });
                },
            ),
        },
    },
};

// Remove all hubspot data for a workspace
export async function logoutHubspot(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    await Promise.all([
        supabase
            .from("hubspot_contact_lists")
            .delete()
            .eq("workspace_id", workspaceId),
        supabase
            .from("hubspot_contacts")
            .delete()
            .eq("workspace_id", workspaceId),
        supabase.from("hubspot_auth").delete().eq("workspace_id", workspaceId),
        supabase
            .from("hubspot_sync_logs")
            .delete()
            .eq("workspace_id", workspaceId),
    ]);
}

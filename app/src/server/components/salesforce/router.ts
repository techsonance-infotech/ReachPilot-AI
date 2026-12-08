import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import * as db from "./database";
import { salesforceAuthRow, salesforceAuthUpdate } from "@reachpilot-ai/db";
import { paginationSearchParam } from "@/common/models/common";
import { NextResponse } from "next/server";
import { ApiError } from "@/common/models/api/ApiError";

export const GET = route<typeof salesforceAuthRow, "id">(
    { auth: "required" },
    async ({ workspace }) => {
        return db.getSalesforceAuth(workspace.id);
    },
);

export const PATCH = route<typeof salesforceAuthUpdate, "id">(
    {
        auth: "required",
        body: salesforceAuthUpdate,
    },
    async ({ workspace, body }) => {
        const salesforceAuth = await db.getSalesforceAuth(workspace.id);

        if (!salesforceAuth) {
            throw new ApiError({
                status: 404,
                message: "Salesforce auth not found",
            });
        }

        return db.updateSalesforceAuth({
            id: salesforceAuth.id,
            linkedin_url_field: body.linkedin_url_field,
            lead_status_field: body.lead_status_field,
        });
    },
);

export const DELETE = route<never, "id">(
    { auth: "required" },
    async ({ workspace }) => {
        await controller.logoutSalesforce(workspace.id);
    },
);

export const salesforce = {
    campaigns: {
        GET: route({ auth: "required" }, async ({ workspace }) => {
            return db.getAllSalesforceCampaigns(workspace.id);
        }),
    },

    campaignMembers: {
        GET: route<never, "id">(
            { auth: "required" },
            async ({ workspace, params }, { nextUrl }) => {
                const campaignId = params.id;

                const searchParams = nextUrl.searchParams;

                const parsed = paginationSearchParam.safeParse({
                    page: searchParams.get("page"),
                    page_size: searchParams.get("page_size"),
                });

                if (parsed.error) {
                    throw parsed.error;
                }

                const search = searchParams.get("search") || "";

                return controller.getSalesforceCampaignMembers(
                    workspace,
                    campaignId,
                    parsed.data,
                    search,
                );
            },
        ),
        download: {
            GET: route<never, "id">(
                { auth: "required", roles: ["Owner", "Manager"] },
                async ({ workspace, params }) => {
                    const { id: salesforceCampaignId } = params;

                    const csv =
                        await controller.getCsvFileForSalesforceCampaignMembers(
                            workspace.id,
                            salesforceCampaignId,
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
    },

    logout: {
        POST: route<never, "id">(
            { auth: "required" },
            async ({ workspace }) => {
                await controller.logoutSalesforce(workspace.id);
            },
        ),
    },
};

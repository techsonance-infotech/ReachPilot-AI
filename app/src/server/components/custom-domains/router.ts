import { route } from "@/server/utils/routes";
import * as db from "./database";
import * as controller from "./controller";
import { ApiError } from "@/common/models/api/ApiError";
import { createCustomDomainBody } from "@/common/models/api/custom-domains/crud";
import { customDomainRow } from "@reachpilot-ai/db";
import { z } from "zod";

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        const domains = await db.getCustomDomainsByWorkspace(workspace.id);
        return domains;
    },
);

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: createCustomDomainBody,
        response: customDomainRow,
    },
    async function ({ body, workspace }) {
        const domain = await controller.createCustomDomain(body, workspace);
        return domain;
    },
);

export const DELETE = route<never, "id">(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
    },
    async function ({ workspace, params }) {
        return controller.deleteCustomDomain(workspace.id, params.id);
    },
);

export const id = {
    GET: route<never, "id">(
        {
            auth: "required",
        },
        async function ({ workspace, params }) {
            const domain = await db.getCustomDomainById(
                params.id,
                workspace.id,
            );

            if (domain.workspace_id !== workspace.id) {
                throw new ApiError({
                    status: 404,
                    message: "Custom domain not found",
                });
            }

            return domain;
        },
    ),
};

export const check = {
    GET: route<never, never, "domain">(
        {
            auth: "required",
            searchParams: z.object({ domain: z.string() }),
        },
        async function ({ searchParams }) {
            const { domain } = searchParams;

            if (!domain) {
                throw new ApiError({
                    status: 400,
                    message: "Domain parameter is required",
                });
            }

            const exists = await db.checkDomainExists(domain);
            return { exists };
        },
    ),
};

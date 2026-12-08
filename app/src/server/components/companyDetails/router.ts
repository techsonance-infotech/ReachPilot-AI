import {
    companyDetailsUpdateBody,
    createCompanyDetailsBody,
    generateCompanyDetailsBody,
} from "@/common/models/api/company/generate";
import { companyDetailsRow } from "@reachpilot-ai/db";
import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import * as db from "./database";
import { getCompanyDetail } from "./database";
import { ApiError } from "@/common/models/api/ApiError";

export const generate = {
    POST: route(
        {
            auth: "required",
            roles: ["Owner", "Manager"],
            body: generateCompanyDetailsBody,
            response: companyDetailsRow,
        },
        async ({ body }) => {
            const companyLLMResponse =
                await controller.generateCompanyDetailsFromLLM(body);
            if (!companyLLMResponse) {
                throw new ApiError({
                    status: 500,
                    message: "Failed to generate company details",
                });
            }
            return companyLLMResponse;
        },
    ),
};

export const POST = route(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: createCompanyDetailsBody,
        response: companyDetailsRow,
    },
    async function ({ body, workspace }) {
        const companyDetail = await controller.insertCompanyDetail(
            body,
            workspace.id,
        );

        return companyDetail;
    },
);

export const GET = route(
    {
        auth: "required",
    },
    async function ({ workspace }) {
        const companyDetail = await getCompanyDetail(workspace.id);

        return companyDetail;
    },
);

export const PATCH = route<typeof companyDetailsUpdateBody>(
    {
        auth: "required",
        roles: ["Owner", "Manager"],
        body: companyDetailsUpdateBody,
    },
    async function ({ workspace, body }) {
        const companyDetail = await controller.updateCompanyDetail(
            workspace.id,
            body,
        );

        return companyDetail;
    },
);

export const DELETE = route<never, "companyId">(
    {
        auth: "required",
    },
    async function ({ workspace, params }) {
        const { companyId } = params;
        const companyDetail = await db.getCompanyDetail(workspace.id);

        if (!companyDetail) {
            throw new ApiError({
                status: 404,
                message: "Company not found",
            });
        }

        return db.deleteCompany(workspace.id, companyId);
    },
);

import { ApiError } from "@/common/models/api/ApiError";
import { WorkspaceRow } from "@reachpilot-ai/db";
import * as db from "./database";
import { CreateCustomDomainBody } from "@/common/models/api/custom-domains/crud";

export async function createCustomDomain(
    body: CreateCustomDomainBody,
    workspace: WorkspaceRow,
) {
    const exists = await db.checkDomainExists(body.domain);
    if (exists) {
        throw new ApiError({
            message: "Domain already exists",
            status: 409,
        });
    }

    const domain = await db.createCustomDomain({
        domain: body.domain,
        workspace_id: workspace.id,
        status: "pending",
    });

    return domain;
}

export async function deleteCustomDomain(
    workspaceId: string,
    customDomainId: string,
) {
    const domain = await db.getCustomDomainById(customDomainId, workspaceId);
    if (domain.workspace_id !== workspaceId) {
        throw new ApiError({
            message: "Domain not found",
            status: 404,
        });
    }

    await db.deleteCustomDomain(workspaceId, customDomainId);
    return { success: true };
}

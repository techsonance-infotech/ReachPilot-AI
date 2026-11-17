import {
    CompanyDetailsUpdateBody,
    CreateCompanyDetailsBody,
    GenerateCompanyDetailsBody,
} from "@/common/models/api/company/generate";
import { generateCompanyDetails } from "@/server/services/llm";
import * as db from "./database";
import { ApiError, HTTP_CODES } from "@/common/models/api/ApiError";
import { getCompanyUrl } from "@/common/utils/convert";

export async function generateCompanyDetailsFromLLM(
    options: GenerateCompanyDetailsBody,
) {
    const companyLLMResponse = await generateCompanyDetails({
        company_name: options.company_name,
        company_website: getCompanyUrl(options.company_website ?? ""),
        company_overview: options.company_overview,
    });

    return companyLLMResponse;
}

export async function insertCompanyDetail(
    companyDetailBody: CreateCompanyDetailsBody,
    workspaceId: string,
) {
    const companyDetail = await db.createCompanyDetail({
        ...companyDetailBody,
        workspace_id: workspaceId,
    });

    return companyDetail;
}

export async function updateCompanyDetail(
    workspaceId: string,
    companyDetail: CompanyDetailsUpdateBody,
) {
    const dbCompany = await db.getCompanyDetail(workspaceId);

    if (!dbCompany || dbCompany.workspace_id !== workspaceId) {
        throw new ApiError({
            status: HTTP_CODES.HTTP_NOT_FOUND,
            message: "Company details not found for current user",
        });
    }

    const updatedCompanyDetails = await db.updateCompanyDetail({
        ...companyDetail,
        id: dbCompany.id,
        workspace_id: dbCompany.workspace_id,
    });

    return updatedCompanyDetails;
}

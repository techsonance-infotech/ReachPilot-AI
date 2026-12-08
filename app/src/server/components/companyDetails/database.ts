import { ApiError } from "@/common/models/api/ApiError";
import {
    CompanyDetailInsert,
    CompanyDetailRow,
    companyDetailsInsert,
    companyDetailsRow,
    companyDetailUpdate,
    CompanyDetailUpdate,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import { z } from "zod";

export async function getAllCompanies(workspaceId: string) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("company_details")
        .select("*")
        .eq("workspace_id", workspaceId);
    if (error) {
        throw error;
    }

    const parsed = z.array(companyDetailsRow).safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getCompanyDetail(workspaceId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("company_details")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error getting company details", {
            error,
            workspaceId,
        });

        throw error;
    }

    const parsed = companyDetailsRow.nullable().safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getCompanyDetailById(id: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("company_details")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        log.error("Error getting company details", { error, id });

        throw error;
    }

    if (!data) {
        return null;
    }

    return data;
}

export async function createCompanyDetail(
    companyDetailBody: CompanyDetailInsert,
): Promise<CompanyDetailRow> {
    log.debug(`Inserting company_details into database`, {
        companyDetailBody,
    });
    const supabase = createSupabaseServiceClient();

    const { data: companyDetail, error: parseError } =
        companyDetailsInsert.safeParse(companyDetailBody);

    if (parseError) {
        throw parseError;
    }

    const { data: existing } = await supabase
        .from("company_details")
        .select("*")
        .eq("workspace_id", companyDetail.workspace_id)
        .maybeSingle();

    if (existing) {
        return updateCompanyDetail({
            id: existing.id,
            ...companyDetail,
        });
    }

    const result = await supabase
        .from("company_details")
        .insert(companyDetail)
        .select();

    if (result.error) {
        throw result.error;
    }

    const parsed = companyDetailsRow.safeParse(result.data[0]);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function updateCompanyDetail(
    companyDetail: CompanyDetailUpdate & { id: string; workspace_id: string },
): Promise<CompanyDetailRow> {
    log.debug(`Updating company_details in database`, {
        companyDetail,
    });
    const supabase = createSupabaseServiceClient();

    const companyDetailData = companyDetailUpdate.safeParse(companyDetail);

    if (companyDetailData.error) {
        throw companyDetailData.error;
    }

    const result = await supabase
        .from("company_details")
        .update(companyDetailData.data)
        .eq("id", companyDetail.id)
        .eq("workspace_id", companyDetail.workspace_id)
        .select()
        .single();

    if (result.error) {
        throw result.error;
    }

    const parsed = companyDetailsRow.safeParse(result.data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function deleteCompany(workspaceId: string, companyId: string) {
    const supabase = createSupabaseServiceClient();

    if (!companyId) {
        throw new ApiError({
            message: "Company not found",
            status: 404,
        });
    }

    const { data, error } = await supabase
        .from("company_details")
        .delete()
        .eq("workspace_id", workspaceId)
        .eq("id", companyId);

    if (error) {
        throw error;
    }

    return data;
}

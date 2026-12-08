import { ApiError } from "@/common/models/api/ApiError";
import {
    CustomDomainInsert,
    CustomDomainRow,
    customDomainRow,
    CustomDomainStatus,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";

export async function getCustomDomainsByWorkspace(
    workspaceId: string,
): Promise<CustomDomainRow[]> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("custom_domains")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

    if (error) {
        log.error("Error fetching custom domains", { error, workspaceId });
        throw error;
    }

    // Parse through zod to ensure we match the expected type
    return data.map((domain) => {
        const parsed = customDomainRow.safeParse(domain);
        if (parsed.success) {
            return parsed.data;
        }

        // If parsing fails, provide default values for nullable fields
        return {
            ...domain,
            status: domain.status || "pending",
            created_at: domain.created_at || new Date().toISOString(),
            updated_at: domain.updated_at || new Date().toISOString(),
        } as CustomDomainRow;
    });
}

export async function getCustomDomainById(
    customDomainId: string,
    workspaceId: string,
): Promise<CustomDomainRow> {
    const supabase = createSupabaseServiceClient();

    if (!customDomainId) {
        throw new ApiError({
            message: "Custom domain ID is required",
            status: 400,
        });
    }

    const { data, error } = await supabase
        .from("custom_domains")
        .select("*")
        .eq("id", customDomainId)
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching custom domain", { error, customDomainId });
        throw error;
    }

    if (!data) {
        throw new ApiError({
            message: "Custom domain not found",
            status: 404,
        });
    }

    const parsed = customDomainRow.safeParse(data);

    if (parsed.success) {
        return parsed.data;
    }

    // If parsing fails, provide default values for nullable fields
    return {
        ...data,
        status: data.status || "pending",
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString(),
    } as CustomDomainRow;
}

export async function createCustomDomain(
    domain: CustomDomainInsert,
): Promise<CustomDomainRow> {
    log.debug("Creating custom domain", { domain });
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("custom_domains")
        .insert(domain)
        .select()
        .single();

    if (error) {
        if (error.code === "23505") {
            throw new ApiError({
                message: "This domain already exists",
                status: 409,
            });
        }
        log.error("Error creating custom domain", { error, domain });
        throw error;
    }

    const parsed = customDomainRow.safeParse(data);
    if (parsed.success) {
        return parsed.data;
    }

    // If parsing fails, provide default values for nullable fields
    return {
        ...data,
        status: data.status || "pending",
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString(),
    } as CustomDomainRow;
}

export async function deleteCustomDomain(
    workspaceId: string,
    customDomainId: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();

    if (!customDomainId) {
        throw new ApiError({
            message: "Custom domain ID is required",
            status: 400,
        });
    }

    const { error } = await supabase
        .from("custom_domains")
        .delete()
        .eq("id", customDomainId)
        .eq("workspace_id", workspaceId);

    if (error) {
        log.error("Error deleting custom domain", {
            error,
            customDomainId,
            workspaceId,
        });
        throw error;
    }
}

export async function updateCustomDomainStatus(
    customDomainId: string,
    status: CustomDomainStatus,
): Promise<CustomDomainRow> {
    const supabase = createSupabaseServiceClient();

    if (!customDomainId) {
        throw new ApiError({
            message: "Custom domain ID is required",
            status: 400,
        });
    }

    const { data, error } = await supabase
        .from("custom_domains")
        .update({ status })
        .eq("id", customDomainId)
        .select()
        .single();

    if (error) {
        log.error("Error updating custom domain status", {
            error,
            customDomainId,
            status,
        });
        throw error;
    }

    const parsed = customDomainRow.safeParse(data);
    if (parsed.success) {
        return parsed.data;
    }

    // If parsing fails, provide default values for nullable fields
    return {
        ...data,
        status: data.status || "pending",
        created_at: data.created_at || new Date().toISOString(),
        updated_at: data.updated_at || new Date().toISOString(),
    } as CustomDomainRow;
}

export async function checkDomainExists(domain: string): Promise<boolean> {
    const supabase = createSupabaseServiceClient();

    const { count, error } = await supabase
        .from("custom_domains")
        .select("*", { count: "exact", head: true })
        .eq("domain", domain);

    if (error) {
        log.error("Error checking domain existence", { error, domain });
        throw error;
    }

    return (count || 0) > 0;
}

export async function getCustomDomainByDomain(
    domain: string,
): Promise<CustomDomainRow | null> {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("custom_domains")
        .select("*")
        .eq("domain", domain)
        .maybeSingle();

    if (error) {
        log.error("Error fetching custom domain", { error, domain });
        throw error;
    }

    if (!data) {
        const { data: defaultDomain, error: defaultDomainError } =
            await supabase
                .from("custom_domains")
                .select("*")
                .limit(1)
                .maybeSingle();

        if (defaultDomainError) {
            log.error("Error fetching default custom domain", {
                error: defaultDomainError,
            });
            throw defaultDomainError;
        }

        return defaultDomain;
    }

    return data;
}

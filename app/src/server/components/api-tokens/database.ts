"use server";

import log from "@/client/utils/log";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import { ApiTokenInsert } from "@reachpilot-ai/db";
import { v4 as uuidv4 } from "uuid";

export const getApiTokens = async (workspaceId: string) => {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("api_tokens")
        .select("*")
        .eq("workspace_id", workspaceId)
        .order("created_at", { ascending: false });

    if (error) {
        log.error("Error fetching API tokens", {
            error: {
                message: error.message,
                code: error.code,
                details: error.details,
            },
        });
        throw new Error(error.message);
    }

    return data;
};

export const regenerateApiToken = async (tokenId: string) => {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("api_tokens")
        .update({
            token: uuidv4(),
            last_regenerated_at: new Date().toISOString(),
        })
        .eq("id", tokenId)
        .select("*")
        .single();

    if (error) {
        log.error("Error regenerating API token", {
            error: {
                message: error.message,
                code: error.code,
                details: error.details,
            },
        });
        throw new Error(error.message);
    }

    return data!;
};

export const createApiToken = async (body: ApiTokenInsert) => {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("api_tokens")
        .insert(body)
        .select("*")
        .single();

    if (error) {
        log.error("Error creating API token", {
            error: {
                message: error.message,
                code: error.code,
                details: error.details,
            },
        });
        throw new Error(error.message);
    }

    return data!;
};

export const deleteApiToken = async (tokenId: string) => {
    const supabase = createSupabaseServiceClient();
    const { error } = await supabase
        .from("api_tokens")
        .delete()
        .eq("id", tokenId);

    if (error) {
        log.error("Error deleting API token", {
            error: {
                message: error.message,
                code: error.code,
                details: error.details,
            },
        });
        throw new Error(error.message);
    }

    return { success: true };
};

import { createSupabaseServiceClient } from "@/server/services/supabase";
import log from "@/server/utils/log";
import {
    VideoLandingPageSettingsInsert,
    VideoLandingPageSettingsRow,
    VideoLandingPageSettingsUpdate,
} from "@reachpilot-ai/db";

export async function getVideoLandingPageSettings(
    workspaceId: string,
    id: string,
): Promise<VideoLandingPageSettingsRow | null> {
    const supabase = createSupabaseServiceClient();
    try {
        const { data, error } = await supabase
            .from("video_landing_page_settings")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("id", id)
            .single();

        if (error) {
            log.error("Error fetching video landing page settings", { error });
            throw error;
        }

        return data as VideoLandingPageSettingsRow;
    } catch (error) {
        log.error("Error in getVideoLandingPageSettings", { error });
        throw error;
    }
}

export async function getAllVideoLandingPageSettings(
    workspaceId: string,
    page?: number,
    limit?: number,
): Promise<{ data: VideoLandingPageSettingsRow[]; total: number }> {
    const supabase = createSupabaseServiceClient();
    try {
        let query = supabase
            .from("video_landing_page_settings")
            .select("*", { count: "exact" })
            .eq("workspace_id", workspaceId)
            .order("created_at", { ascending: false });

        if (page !== undefined && limit !== undefined) {
            const start = (page - 1) * limit;
            const end = start + limit - 1;
            query = query.range(start, end);
        }

        const { data, error, count } = await query;

        if (error) {
            log.error("Error fetching all video landing page settings", {
                error,
            });
            throw error;
        }

        return {
            data: data as VideoLandingPageSettingsRow[],
            total: count || 0,
        };
    } catch (error) {
        log.error("Error in getAllVideoLandingPageSettings", { error });
        throw error;
    }
}

export async function insertVideoLandingPageSettings(
    settings: VideoLandingPageSettingsInsert,
): Promise<VideoLandingPageSettingsRow> {
    const supabase = createSupabaseServiceClient();
    try {
        const insertData: VideoLandingPageSettingsInsert = {
            ...settings,
        };

        const { data, error } = await supabase
            .from("video_landing_page_settings")
            .insert(insertData)
            .select()
            .single();

        if (error) {
            log.error("Error inserting video landing page settings", { error });
            throw error;
        }

        return data as VideoLandingPageSettingsRow;
    } catch (error) {
        log.error("Error in insertVideoLandingPageSettings", { error });
        throw error;
    }
}

export async function updateVideoLandingPageSettings(
    settings: VideoLandingPageSettingsUpdate & {
        id: string;
        workspace_id: string;
    },
): Promise<VideoLandingPageSettingsRow> {
    const supabase = createSupabaseServiceClient();
    try {
        const { id, workspace_id, ...updateData } = settings;

        const { data, error } = await supabase
            .from("video_landing_page_settings")
            .update(updateData)
            .eq("id", id)
            .eq("workspace_id", workspace_id)
            .select()
            .single();

        if (error) {
            log.error("Error updating video landing page settings", { error });
            throw error;
        }

        return data as VideoLandingPageSettingsRow;
    } catch (error) {
        log.error("Error in updateVideoLandingPageSettings", { error });
        throw error;
    }
}

export async function deleteVideoLandingPageSettings(
    workspaceId: string,
    id: string,
): Promise<void> {
    const supabase = createSupabaseServiceClient();
    try {
        const { error } = await supabase
            .from("video_landing_page_settings")
            .delete()
            .eq("workspace_id", workspaceId)
            .eq("id", id);

        if (error) {
            log.error("Error deleting video landing page settings", { error });
            throw error;
        }
    } catch (error) {
        log.error("Error in deleteVideoLandingPageSettings", { error });
        throw error;
    }
}

export async function getVideoLandingSettingPage(
    workspaceId: string,
    videoLandingPageId: string,
) {
    const supabase = createSupabaseServiceClient();
    const { data, error } = await supabase
        .from("video_landing_page_settings")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("id", videoLandingPageId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching video landing page settings", {
            error,
            workspaceId,
            videoLandingPageId,
        });

        throw error;
    }

    return data as VideoLandingPageSettingsRow;
}

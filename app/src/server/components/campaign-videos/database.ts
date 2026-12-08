import { ApiError } from "@/common/models/api/ApiError";
import {
    CampaignVideoInsert,
    campaignVideoRowWithRelationships,
    CampaignVideoUpdate,
    WithId,
} from "@reachpilot-ai/db";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import logger from "@/server/utils/log";

export async function getCampaignVideo(campaignVideoId: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_videos")
        .select("*, contacts!inner(*)")
        .eq("id", campaignVideoId)
        .maybeSingle();

    if (error) {
        logger.error({
            message: "Failed to get campaign video",
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to get campaign video",
        });
    }

    if (!data) {
        return null;
    }

    const parsed = campaignVideoRowWithRelationships.safeParse(data);

    if (parsed.error) {
        throw parsed.error;
    }

    return parsed.data;
}

export async function getCampaignVideoWithoutContact(id: string) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_videos")
        .select("*")
        .eq("id", id)
        .maybeSingle();

    if (error) {
        logger.error({
            message: "Failed to get campaign video",
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to get campaign video",
        });
    }

    return data;
}

export async function insertCampaignVideo(campaignVideo: CampaignVideoInsert) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_videos")
        .insert(campaignVideo)
        .select()
        .single();

    if (error) {
        logger.error({
            message: "Failed to insert campaign video",
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to insert campaign video",
        });
    }

    return data;
}

export async function upsertCampaignVideo(campaignVideo: CampaignVideoInsert) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_videos")
        .upsert(campaignVideo, {
            onConflict: "campaign_id,contact_id",
        })
        .select()
        .single();

    if (error) {
        logger.error({
            message: "Failed to upsert campaign video",
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to upsert campaign video",
        });
    }

    return data;
}

export async function deleteAllCampaignVideos(campaignId: string) {
    const supabase = createSupabaseServiceClient();

    const { error } = await supabase
        .from("campaign_videos")
        .delete()
        .eq("campaign_id", campaignId);

    if (error) {
        logger.error("Failed to delete campaign video", {
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to delete campaign video",
        });
    }
}

export async function updateCampaignVideo(
    campaignVideo: WithId<CampaignVideoUpdate>,
) {
    const supabase = createSupabaseServiceClient();

    const { data, error } = await supabase
        .from("campaign_videos")
        .update(campaignVideo)
        .eq("id", campaignVideo.id)
        .select()
        .single();

    if (error) {
        logger.error({
            message: "Failed to update campaign video",
            error,
        });

        throw new ApiError({
            status: 500,
            message: "Failed to update campaign video",
        });
    }

    return data;
}

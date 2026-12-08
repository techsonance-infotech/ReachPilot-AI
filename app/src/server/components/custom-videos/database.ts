import { ApiError } from "@/common/models/api/ApiError";
import { createSupabaseServiceClient } from "@/server/services/supabase";
import logger from "@/server/utils/log";
import { emailStatus } from "@reachpilot-ai/db";

export async function getCustomVideo(customVideoId: string) {
    const supabase = createSupabaseServiceClient();

    const { data: campaignVideo, error: campaignVideoError } = await supabase
        .from("campaign_videos")
        .select(
            `
            id,
            video_url,
            gif_url,
            title,
            banner_text,
            video_status,
            campaign_id,
            contact_id,
            created_at,
            updated_at,
            campaigns!inner(
                video_landing_page_id,
                video_landing_page_settings(*)
            )
        `,
        )
        .eq("id", customVideoId)
        .maybeSingle();
    if (campaignVideoError) {
        logger.error("Error fetching custom video", {
            customVideoId,
            campaignVideoError,
        });
        throw new ApiError({
            status: 500,
            message: "Error fetching custom video",
        });
    }
    if (!campaignVideo) {
        logger.error("Custom video not found", {
            customVideoId,
        });
        throw new ApiError({
            status: 404,
            message: "Custom video not found",
        });
    }
    if (!campaignVideo.campaigns) {
        logger.error("Custom video not associated to campaign", {
            customVideo: campaignVideo,
        });
        throw new ApiError({
            status: 404,
            message: "Custom video not found",
        });
    }

    const { data: emails, error: emailError } = await supabase
        .from("emails")
        .select(
            `
        from_email,
        seller_personas!inner(name, title, company_name)
        `,
        )
        .eq("campaign_id", campaignVideo.campaign_id!)
        .eq("contact_id", campaignVideo.contact_id!)
        .eq("status", emailStatus.Values.Sent)
        .limit(1);

    if (emailError) {
        logger.warn("Error fetching email", {
            emailError,
        });
    }
    const campaign = campaignVideo.campaigns;
    const settings = campaign.video_landing_page_settings!;
    const email = emails?.[0];
    if (!email) {
        logger.warn("No email found for custom video", {
            customVideo: campaignVideo,
        });
    }

    const data = {
        ...settings,
        sender_information: email
            ? {
                  email: email.from_email,
                  name: email.seller_personas.name,
                  title: email.seller_personas.title,
                  company_name: email.seller_personas.company_name,
              }
            : undefined,
        id: campaignVideo.id,
        video_url_in_s3: campaignVideo.video_url,
        gif_url_in_s3: campaignVideo.gif_url,
        person_name: campaignVideo.title || "",
        custom_message: campaignVideo.banner_text,
        created_at: campaignVideo.created_at,
        updated_at: campaignVideo.updated_at,
    };

    return data;
}

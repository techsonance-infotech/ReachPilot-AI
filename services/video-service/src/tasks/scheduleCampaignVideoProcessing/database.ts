import logger from "@/services/log";
import { CampaignVideoRow, videoJobStatus } from "@reachpilot-ai/db";
import db from "@/services/db";

export async function getProcessingCampaignVideos(log = logger) {
    try {
        const campaignVideos = await db
            .select("*")
            .from("campaign_videos")
            .where("video_status", "=", videoJobStatus.Values.PROCESSING);

        return campaignVideos as CampaignVideoRow[];
    } catch (error) {
        log.error("Error fetching campaign videos", {
            error,
        });
        throw error;
    }
}

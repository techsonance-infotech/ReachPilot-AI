import { videoJobStatus } from "@reachpilot-ai/db";

export interface Video {
    status: (typeof videoJobStatus.Values)[keyof typeof videoJobStatus.Values];
    campaign_video_id: string;
    gif_url?: string;
    landing_page_url?: string;
}

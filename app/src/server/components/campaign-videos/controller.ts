import log from "@/server/utils/log";
import { getCampaignVideo } from "@/server/components/campaign-videos/database";
import { insertEmailActivityEvent } from "@/server/components/email-activity-events/database";
import {
    getLastSentEmailToContactInCampaign,
    updateEmailSentiment,
} from "@/server/components/emails/database";
import { emailActivityEventType, emailSentiment } from "@reachpilot-ai/db";

export async function addClickedCampaignVideoEvent(campaignVideoId: string) {
    const currentTime = new Date().toISOString();

    const campaignVideo = await getCampaignVideo(campaignVideoId);

    if (!campaignVideo) {
        log.error("Campaign video not found", { campaignVideoId });
        return;
    }
    if (!campaignVideo.campaign_id) {
        log.error("Campaign video has no campaign id", { campaignVideo });
        return;
    }

    const lastSentEmailInSequence = await getLastSentEmailToContactInCampaign(
        campaignVideo.contacts.id,
        campaignVideo.campaign_id,
    );

    if (!lastSentEmailInSequence) {
        log.error("No last sent email found for contact in campaign", {
            campaignVideo,
        });
        return;
    }

    await updateEmailSentiment(lastSentEmailInSequence.id, [
        emailSentiment.Values["Video clicked"],
    ]);

    await insertEmailActivityEvent({
        email_id: lastSentEmailInSequence.id,
        type: emailActivityEventType.Values.VideoClick,
        payload: {
            campaign_video_id: campaignVideoId,
        },
        timestamp: currentTime,
    });
}

export async function addWatchedCampaignVideoEvent(campaignVideoId: string) {
    const currentTime = new Date().toISOString();

    const campaignVideo = await getCampaignVideo(campaignVideoId);

    if (!campaignVideo) {
        log.error("Campaign video not found", { campaignVideoId });
        return;
    }
    if (!campaignVideo.campaign_id) {
        log.error("Campaign video has no campaign id", { campaignVideo });
        return;
    }

    const lastSentEmailInSequence = await getLastSentEmailToContactInCampaign(
        campaignVideo.contacts.id,
        campaignVideo.campaign_id,
    );

    if (!lastSentEmailInSequence) {
        log.error("No last sent email found for contact in campaign", {
            campaignVideo,
        });
        return;
    }
    await updateEmailSentiment(lastSentEmailInSequence.id, [
        emailSentiment.Values["Video watched"],
    ]);

    await insertEmailActivityEvent({
        email_id: lastSentEmailInSequence.id,
        type: emailActivityEventType.Values.VideoWatch,
        payload: {
            campaign_video_id: campaignVideoId,
        },
        timestamp: currentTime,
    });
}

import {
    emailHasOpenEvent,
    getCampaignPerformanceTracking,
    getEmailById,
} from "@/components/tracking/database";
import {
    insertEmailTrackingEvent,
    updateSentiment,
} from "@/components/tracking/database";
import { TrackingEvent } from "@/models/tracking";
import logger from "@/utils/log";
import { emailSentiment } from "@reachpilot-ai/db";
import dayjs from "dayjs";

export async function handleTrackingEvent(
    trackingEvent: TrackingEvent,
    requestTimestamp = dayjs(),
) {
    const log = logger.child({
        trackingEvent,
        emailId: trackingEvent.emailId,
    });

    const email = await getEmailById(trackingEvent.emailId);

    if (!email) {
        log.warn("Email not found");
        return;
    }

    if (trackingEvent.type !== "Unsubscribe" && email.status !== "Sent") {
        log.warn("Email is not a sent email");

        return;
    }

    // Check if performance tracking is enabled for the campaign
    if (email.campaign_id) {
        const result = await getCampaignPerformanceTracking(email.campaign_id);
        if (!result?.[0]?.performance_tracking_enabled) {
            log.info("Performance tracking is disabled for this campaign");
            return;
        }
    }

    switch (trackingEvent.type) {
        case "Open": {
            // Check if Open event already exists to prevent duplicates
            const hasOpenEvent = await emailHasOpenEvent(trackingEvent.emailId);

            if (!hasOpenEvent) {
                updateSentiment(trackingEvent.emailId, [
                    emailSentiment.Values.Opened,
                ]);
                insertEmailTrackingEvent({
                    emailId: trackingEvent.emailId,
                    type: "Open",
                    payload: {},
                    timestamp: requestTimestamp.toDate(),
                });
            }
            break;
        }
        case "LinkClick": {
            const hasOpenEvent = await emailHasOpenEvent(trackingEvent.emailId);

            if (!hasOpenEvent) {
                insertEmailTrackingEvent({
                    emailId: trackingEvent.emailId,
                    type: "Open",
                    payload: {},
                    timestamp: requestTimestamp.toDate(),
                });
                updateSentiment(trackingEvent.emailId, [
                    emailSentiment.Values.Opened,
                ]);
            } else {
                updateSentiment(trackingEvent.emailId, [
                    emailSentiment.Values.Opened,
                    emailSentiment.Values.Clicked,
                ]);
            }
            insertEmailTrackingEvent({
                emailId: trackingEvent.emailId,
                type: "LinkClick",
                payload: trackingEvent.payload,
                timestamp: requestTimestamp.toDate(),
            });

            break;
        }
    }
}

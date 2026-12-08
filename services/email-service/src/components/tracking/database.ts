import { TrackingEvent } from "@/models/tracking";
import pg from "@/services/db";
import { supabase } from "@/services/supabase";
import log from "@/utils/log";
import { EmailSentiment } from "@reachpilot-ai/db";
import dayjs from "dayjs";

export async function getEmailById(emailId: string) {
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("id", emailId)
        .maybeSingle();

    if (error) {
        log.error("Failed to fetch email", {
            emailId,
            error,
        });

        throw error;
    }

    return data;
}

export async function emailHasOpenEvent(emailId: string) {
    const { data, error } = await supabase
        .from("email_activity_events")
        .select("id")
        .eq("email_id", emailId)
        .eq("type", "Open")
        .limit(1);

    if (error) {
        log.error("Error fetching existing open event", {
            error,
            emailId,
        });
        throw error;
    }

    return data.length > 0;
}

export const insertEmailTrackingEvent = async (
    trackingEvent: TrackingEvent & { timestamp: Date },
) => {
    const { error } = await supabase.from("email_activity_events").insert({
        email_id: trackingEvent.emailId,
        payload: trackingEvent.payload ?? {},
        type: trackingEvent.type,
        timestamp: trackingEvent.timestamp.toISOString(),
    });

    if (error) {
        log.error("Failed to insert email tracking event", {
            error,
            trackingEvent,
        });

        throw error;
    }
};

/**
 * Updates the sentiment of an email based on the Email tracking event.
 * @param trackingEvent The tracking event containing the email ID and event type. w
 */
export const updateSentiment = async (
    emailId: string,
    sentiments: EmailSentiment[] | EmailSentiment,
) => {
    try {
        const sentimentArray = Array.isArray(sentiments)
            ? sentiments
            : [sentiments];

        await pg("emails")
            .where("id", emailId)
            .update({
                sentiments: pg.raw(
                    "array(SELECT DISTINCT unnest(array_cat(COALESCE(sentiments, '{}'), ?)))",
                    [sentimentArray],
                ) as unknown as string[],
                updated_at: dayjs().toISOString(),
            });
    } catch (error) {
        log.error("Failed to update email sentiments", {
            emailId,
            error,
        });
    }
};

export const getCampaignPerformanceTracking = async (
    campaignIds: string | string[],
): Promise<
    { id: string; performance_tracking_enabled: boolean | null }[] | null
> => {
    const isArray = Array.isArray(campaignIds);

    const query = supabase
        .from("campaigns")
        .select("id, performance_tracking_enabled");

    if (isArray) {
        query.in("id", campaignIds as string[]);
    } else {
        query.eq("id", campaignIds as string).limit(1);
    }

    const { data, error } = await query;

    if (error) {
        log.error("Failed to getCampaignPerformanceTracking", {
            campaignIds,
            error,
        });
        throw error;
    }

    if (!isArray) {
        return data ? data : null;
    }

    return data;
};

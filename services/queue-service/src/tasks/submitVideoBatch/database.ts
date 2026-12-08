import { CampaignVideoUpdate, contactNextAction } from "@reachpilot-ai/db";
import { splitIntoChunks } from "@/utils/array";
import { supabase } from "@/services/supabase";
import logger from "@/utils/log";
import dayjs from "@/utils/dayjs";
import config from "@/config";
import { ExtendedContact } from "@/tasks/base.task";
import pg from "@/services/db";

export async function getCampaignVideo(
    campaignId: string,
    contactId: string,
    log = logger,
) {
    const { data, error } = await supabase
        .from("campaign_videos")
        .select("*")
        .eq("campaign_id", campaignId)
        .eq("contact_id", contactId)
        .maybeSingle();

    if (error) {
        log.error("Error getting campaign video", {
            error,
            campaignId,
            contactId,
        });

        throw error;
    }

    return data;
}

export async function upsertCampaignVideos(
    contactData: (CampaignVideoUpdate & {
        contact_id: string;
        campaign_id: string;
        workspace_id: string;
    })[],
) {
    const contactChunk = splitIntoChunks(contactData, 50);

    for (const chunk of contactChunk) {
        const { error } = await supabase.from("campaign_videos").upsert(
            chunk.map((campaignVideo) => ({
                video_status: campaignVideo.video_status,
                contact_id: campaignVideo.contact_id,
                campaign_id: campaignVideo.campaign_id,
                workspace_id: campaignVideo.workspace_id,
                banner_text: campaignVideo.banner_text,
                title: campaignVideo.title,
            })),
            {
                onConflict: "campaign_id,contact_id",
                ignoreDuplicates: false,
            },
        );

        if (error) {
            logger.error("Error upserting campaign videos", {
                error: error,
                campaignVideos: chunk,
                campaignId: chunk[0]?.campaign_id,
            });

            throw error;
        }
    }
}

// A campaign contact is eligible for video generation if:
// - The contact has a valid email
// - The contact has a valid website URL
// - The contact has a valid first name
// - The contact has been enriched
// - The contact has not already been sent a video
// - The contact is scheduled to send an email today
export async function getCampaignContactsForVideoGeneration(
    campaignId: string,
    limit: number,
    log = logger,
): Promise<ExtendedContact[]> {
    const endOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .endOf("day")
        .toISOString();

    try {
        const contacts = await pg("contacts as c")
            .select(
                "c.id",
                "c.website_url",
                "c.first_name",
                "c.enriched_at",
                "c.email",
                "c.title",
                "c.headline",
                "c.name",
                "c.company_name",
                "c.organization",
                "c.departments",
                "cc.buyer_persona",
            )
            .innerJoin("campaign_contacts as cc", "cc.contact_id", "c.id")
            .whereNotExists(function () {
                this.select("*")
                    .from("campaign_videos as cv")
                    .whereRaw("cv.contact_id = c.id")
                    .andWhere("cv.campaign_id", campaignId);
            })
            .where("cc.campaign_id", campaignId)
            .whereNotNull("c.enriched_at")
            .whereIn("cc.next_action_status", [
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
            ])
            .where("cc.next_action_at", "<=", endOfDay)
            .limit(limit);

        return contacts.map((contact) => ({
            ...contact,
            campaign_contact: {
                buyer_persona: contact.buyer_persona,
            },
        })) as unknown as ExtendedContact[];
    } catch (error) {
        log.error("Error getting campaign contacts for video generation", {
            error,
        });
        throw error;
    }
}

import {
    CampaignRow,
    CampaignUpdate,
    CampaignVideoRow,
    CampaignVideoUpdate,
    ContactRow,
    CustomDomainRow,
    WithId,
} from "@reachpilot-ai/db";
import logger from "@/services/log";
import db from "@/services/db";

export async function getCampaignVideo(id: string, log = logger) {
    try {
        const campaignVideo = await db
            .select("*")
            .from("campaign_videos")
            .where("id", "=", id)
            .first();

        return campaignVideo as CampaignVideoRow | null;
    } catch (error) {
        log.error("Error getting campaign video", {
            error,
            campaignVideoId: id,
        });

        throw error;
    }
}

export async function updateCampaignVideo(
    { id, ...campaignVideo }: WithId<CampaignVideoUpdate>,
    log = logger,
) {
    try {
        const updatedCampaignVideo = await db("campaign_videos")
            .update({
                updated_at: new Date().toISOString(),
                ...campaignVideo,
            })
            .where("id", "=", id)
            .returning("*");

        return updatedCampaignVideo[0] as WithId<CampaignVideoRow>;
    } catch (error) {
        log.error("Error updating campaign video", { error, campaignVideo });
    }
}
export async function getCampaign(id: string, log = logger) {
    try {
        const campaign = await db
            .select("*")
            .from("campaigns")
            .where("id", "=", id)
            .first();
        return campaign as CampaignRow | null;
    } catch (error) {
        log.error("Error getting campaign", { error, campaignId: id });

        throw error;
    }
}

export async function getContact(id: string, log = logger) {
    try {
        const contact = await db
            .select("*")
            .from("contacts")
            .where("id", "=", id)
            .first();

        return contact as ContactRow | null;
    } catch (error) {
        log.error("Error getting contact", { error, contactId: id });
        throw error;
    }
}

export async function updateCampaign(
    { id, ...campaign }: WithId<CampaignUpdate>,
    log = logger,
) {
    try {
        const updatedCampaign = await db("campaigns")
            .update(campaign)
            .where("id", "=", id)
            .returning("*");

        return updatedCampaign[0] as WithId<CampaignRow>;
    } catch (error) {
        log.error("Error updating campaign", { error, campaign });
        throw error;
    }
}

export async function updateCampaignMetadataPath(
    id: string,
    jsonPath: string,
    value: unknown,
    log = logger,
) {
    try {
        const pathArray = jsonPath.split(".").map((segment) => segment.trim());

        const updatedCampaign = await db("campaigns")
            .update({
                updated_at: new Date().toISOString(),
                metadata: db.raw(
                    `jsonb_set(metadata, ?::text[], ?::jsonb, true)`,
                    [pathArray, JSON.stringify(value)],
                ),
            })
            .where("id", "=", id)
            .returning("*");

        return updatedCampaign[0] as WithId<CampaignRow>;
    } catch (error) {
        log.error("Error updating campaign metadata path", {
            error,
            id,
            jsonPath,
        });
        throw error;
    }
}

export async function updateCampaignVideoByVideoId(
    campaignId: string,
    campaignVideoId: string,
    newStatus: string,
    additionalData: Record<string, unknown> = {},
    log = logger,
): Promise<boolean> {
    try {
        const videoData = {
            status: newStatus,
            campaign_video_id: campaignVideoId,
            ...additionalData,
        };

        log.info("Attempting to update campaign video", {
            campaignId,
            campaignVideoId,
            newStatus,
            additionalData,
        });

        const result = await db.raw(
            `
            UPDATE campaigns 
            SET 
                updated_at = NOW(),
                metadata = jsonb_set(
                    metadata,
                    '{wizard,steps,emails,emailSequences}',
                    (
                        WITH seqs AS (
                            SELECT seq_data, seq_idx
                            FROM jsonb_array_elements(metadata #> '{wizard,steps,emails,emailSequences}')
                                 WITH ORDINALITY AS seq(seq_data, seq_idx)
                        ),
                        target AS (
                            SELECT seq_idx
                            FROM seqs s
                            CROSS JOIN LATERAL jsonb_array_elements(s.seq_data -> 'emails') AS em(email_data)
                            WHERE email_data -> 'video' ->> 'campaign_video_id' = ?
                            LIMIT 1
                        )
                        SELECT jsonb_agg(
                                   CASE
                                       WHEN s.seq_idx = t.seq_idx THEN
                                           jsonb_set(
                                               s.seq_data,
                                               '{emails}',
                                               (
                                                   SELECT jsonb_agg(
                                                              CASE
                                                                  WHEN em.email_data -> 'video' ->> 'campaign_video_id' = ?
                                                                  THEN jsonb_set(em.email_data, '{video}', ?::jsonb, true)
                                                                  ELSE em.email_data
                                                              END
                                                              ORDER BY em.email_idx
                                                          )
                                                   FROM jsonb_array_elements(s.seq_data -> 'emails') WITH ORDINALITY AS em(email_data, email_idx)
                                               ),
                                               true
                                           )
                                       ELSE s.seq_data
                                   END
                                   ORDER BY s.seq_idx
                               )
                        FROM seqs s
                        CROSS JOIN target t
                    ),
                    true
                )
            WHERE id = ?
              AND EXISTS (
                  SELECT 1 
                  FROM jsonb_array_elements(metadata #> '{wizard,steps,emails,emailSequences}') WITH ORDINALITY AS seq(seq_data, seq_idx),
                  LATERAL jsonb_array_elements(seq_data -> 'emails') AS em(email_data)
                  WHERE email_data -> 'video' ->> 'campaign_video_id' = ?
              )
            RETURNING id
        `,
            [
                campaignVideoId,
                campaignVideoId,
                JSON.stringify(videoData),
                campaignId,
                campaignVideoId,
            ],
        );

        const updated = result.rowCount > 0;

        log.info("Campaign video update result", {
            campaignId,
            campaignVideoId,
            newStatus,
            updated,
            rowCount: result.rowCount,
        });

        return updated;
    } catch (error) {
        log.error("Error updating campaign video by video ID", {
            error,
            campaignId,
            campaignVideoId,
            newStatus,
            additionalData,
        });
        throw error;
    }
}

export async function getCustomDomain(workspaceId: string, log = logger) {
    try {
        const customDomain = await db
            .select("*")
            .from("custom_domains")
            .where("workspace_id", "=", workspaceId)
            .first();

        return customDomain as CustomDomainRow | null;
    } catch (error) {
        log.error("Error getting custom domain", { error, workspaceId });
        throw error;
    }
}

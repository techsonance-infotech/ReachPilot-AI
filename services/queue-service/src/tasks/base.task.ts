import logger from "@/utils/log";
import { supabase } from "@/services/supabase";
import {
    CampaignContactRow,
    CampaignContactUpdate,
    CampaignOffer,
    CampaignRow,
    ContactRow,
    emailStatus,
    MailboxRow,
    mailboxStatus,
    WorkspaceSettingRow,
} from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import { Dayjs } from "dayjs";
import config from "@/config";
import pg from "@/services/db";
import {
    createWorkspaceSetting,
    getWorkspaceSetting,
} from "@/tasks/scheduleCampaignProcessing/database";

export type DomainFilters = {
    include?: {
        domains: string[];
    };
    exclude?: {
        emails?: string[];
        domains?: string[];
    };
};

export interface ExtendedContact extends ContactRow {
    campaign_contact: CampaignContactRow;
}

export async function getCampaignMailboxes(
    campaignId: string,
): Promise<MailboxRow[]> {
    const { data: mailboxes, error } = await supabase
        .from("mailboxes")
        .select("*, seller_personas!inner(campaigns!inner(id))")
        .eq("seller_personas.campaigns.id", campaignId)
        .eq("status", mailboxStatus.Values.Connected);

    if (error) {
        logger.error("Error fetching campaign mailboxes:", error);

        throw error;
    }

    return mailboxes;
}

export async function getPersonaCountTracker(
    campaign: CampaignRow,
    buyerPersonas: CampaignOffer["buyer_personas"],
): Promise<Record<string, number>> {
    // Step 1: Get existing personaCountTracker
    let personaCountTracker = campaign.metadata?.personaCountTracker;

    // Step 2: Initialize if not present
    if (!personaCountTracker) {
        personaCountTracker = Object.fromEntries(
            // Initialize so that there's a 0 count for all personas
            buyerPersonas.map((persona) => [persona.persona_name, 0]),
        );
        logger.info("Initialized personaCountTracker: ", {
            personaCountTracker,
        });
    } else {
        logger.info("Using existing personaCountTracker: ", {
            personaCountTracker,
        });
        buyerPersonas.forEach((persona) => {
            if (!personaCountTracker![persona.persona_name]) {
                personaCountTracker![persona.persona_name] = 0;
            }
        });
    }

    // Step 3: Return the tracker
    return personaCountTracker;
}

export async function storePersonaCountTracker(
    campaign: CampaignRow,
    personaCountTracker: Record<string, number>,
    organizationQueryCount?: Record<string, number>[],
): Promise<boolean> {
    // Step 1: Get existing personaCountTracker
    const metadata = campaign.metadata || {};

    // Step 2: Update the metadata
    const updatedMetadata = {
        ...metadata,
        personaCountTracker,
        organizationQueryCount,
    };

    // Step 3: Update the campaign
    const { error: updateError } = await supabase
        .from("campaigns")
        .update({ metadata: updatedMetadata })
        .eq("id", campaign.id);

    if (updateError) {
        logger.error("Error updating personaCountTracker: ", updateError);
        return false;
    }

    logger.info("Updated personaCountTracker successfully");

    return true;
}

export async function getEnrichableContacts(
    campaign: CampaignRow,
    limit: number,
    log = logger,
): Promise<ExtendedContact[]> {
    try {
        const currentTime = dayjs().toISOString();
        log.info("Getting Enrichable contacts for campaign");

        // Get how many buyer personas there are in this campaign
        const buyerPersonaNameCountResult = await pg("campaign_contacts")
            .countDistinct({
                buyer_persona_name_count: pg.raw(
                    "buyer_persona->>'persona_name'",
                ),
            })
            .where("campaign_id", campaign.id)
            .whereNotNull("next_action_at")
            .where("next_action_status", "enrich_contact")
            .where("next_action_at", "<=", currentTime);

        const uniqueBuyerPersonaNameCount = Number(
            buyerPersonaNameCountResult[0]?.buyer_persona_name_count,
        );

        if (
            isNaN(uniqueBuyerPersonaNameCount) ||
            uniqueBuyerPersonaNameCount === 0
        ) {
            log.warn("No buyer personas found");
            return [];
        }
        log.debug(
            `Searching for ${limit} contacts for ${uniqueBuyerPersonaNameCount} buyer personas to enrich`,
        );

        const campaignContacts: ExtendedContact[] = await pg
            .with("campaign_contacts", (qb) => {
                qb.select("*")
                    .select(
                        pg.raw(
                            "buyer_persona->>'persona_name' AS buyer_persona_name",
                        ),
                    )
                    .select(
                        pg.raw(
                            `ROW_NUMBER() OVER (
            PARTITION BY buyer_persona->>'persona_name'
            ORDER BY next_action_status ASC, next_action_at ASC
          ) AS row_number`,
                        ),
                    )
                    .from("campaign_contacts")
                    .where("campaign_id", campaign.id)
                    .whereNotNull("next_action_at")
                    .where("next_action_status", "enrich_contact")
                    .where("next_action_at", "<=", currentTime);
            })
            .select(
                "contacts.*",
                pg.raw("to_json(campaign_contacts.*) as campaign_contact"),
            )
            .from("campaign_contacts")
            .innerJoin(
                "contacts",
                "contacts.id",
                "campaign_contacts.contact_id",
            )
            .where(
                "row_number",
                "<=",
                Math.ceil(limit / uniqueBuyerPersonaNameCount),
            )
            .limit(limit);

        return campaignContacts;
    } catch (error) {
        log.error("Failed to get campaign leads for enrichment", {
            error,
        });

        throw error;
    }
}

export async function updateCampaignContacts(
    campaignContacts: CampaignContactUpdate[],
) {
    logger.debug(`Updating ${campaignContacts.length} campaign contacts`, {
        campaignContacts,
    });

    for (const campaignContact of campaignContacts) {
        const { error } = await supabase
            .from("campaign_contacts")
            .update(campaignContact)
            .eq("contact_id", campaignContact.contact_id!)
            .eq("campaign_id", campaignContact.campaign_id!)
            .eq("workspace_id", campaignContact.workspace_id!);

        if (error) {
            logger.error(`Error updating ${campaignContacts.length} contacts`, {
                error,
            });

            throw error;
        }
    }

    logger.info(`Updated ${campaignContacts.length} contacts`);
}

export function getDayRange() {
    const now = dayjs().tz(config.campaigns.timezone);

    const startOfToday = now
        .startOf("day")
        .add(config.campaigns.startWorkingHours, "hours");
    const endOfToday = now
        .startOf("day")
        .add(config.campaigns.endWorkingHours, "hours");

    // If the current time is after the working hours, return tomorrow's range
    const isAfterEndOfToday = now.isAfter(endOfToday);
    const start = isAfterEndOfToday
        ? now
              .add(1, "day")
              .startOf("day")
              .add(config.campaigns.startWorkingHours, "hours")
        : startOfToday;

    return {
        startOfDay: start.toISOString(),
        endOfDay: start
            .add(
                config.campaigns.endWorkingHours -
                    config.campaigns.startWorkingHours,
                "hours",
            )
            .toISOString(),
    };
}

export function isTimeOutsideOfWorkingHours(
    time = dayjs().tz(config.campaigns.timezone),
): boolean {
    return (
        time.hour() < config.campaigns.startWorkingHours ||
        time.hour() >= config.campaigns.endWorkingHours
    );
}

const intervalBetweenEmailsInMinutes = 6;

/**
 * Calculate the next send time based on the current time and email limit.
 * Ensures emails are scheduled between between the working hours with 6 minutes between each email.
 *
 * @param offset - The offset of the email in the whole day
 * @returns {dayjs.Dayjs} - The calculated next send time.
 */
export function calculateNextSendTime(
    offset: number,
    timeReference = dayjs().tz(config.campaigns.timezone),
): dayjs.Dayjs {
    let time = timeReference.clone();
    // Define the working hours
    let startOfDay = time
        .hour(config.campaigns.startWorkingHours)
        .minute(0)
        .second(0)
        .millisecond(0);
    let endOfDay = time
        .hour(config.campaigns.endWorkingHours)
        .minute(0)
        .second(0)
        .millisecond(0);

    // Check if the current time is after today's end time, then move to the next day
    if (time.isAfter(endOfDay)) {
        startOfDay = startOfDay.add(1, "day");
        endOfDay = endOfDay.add(1, "day");
        time = time
            .add(1, "day")
            .hour(config.campaigns.startWorkingHours)
            .minute(0)
            .second(0)
            .millisecond(0);
    }
    if (time.isBefore(startOfDay)) {
        time = time
            .hour(config.campaigns.startWorkingHours)
            .minute(0)
            .second(0)
            .millisecond(0);
    }

    // Align the minutes to the current time or next interval of 6 minutes
    time = time.minute(
        time.minute() +
            ((intervalBetweenEmailsInMinutes -
                (time.minute() % intervalBetweenEmailsInMinutes)) %
                intervalBetweenEmailsInMinutes),
    );
    // Calculate the offset for this specific email
    const offsetMinutes = offset * intervalBetweenEmailsInMinutes;

    // Return the next send time
    return time.add(offsetMinutes, "minutes");
}

export function getMaxSchedulableEmailsForDay(
    maxEmailsPerMailboxPerDay: number,
    timeReference = dayjs().tz(config.campaigns.timezone),
): number {
    let endOfDay = timeReference
        .tz(timeReference.getTimezone())
        .hour(config.campaigns.endWorkingHours)
        .minute(0)
        .second(0)
        .millisecond(0);

    if (timeReference.isAfter(endOfDay)) {
        endOfDay = endOfDay.add(1, "day");
        timeReference = timeReference
            .add(1, "day")
            .hour(config.campaigns.startWorkingHours)
            .minute(0)
            .second(0)
            .millisecond(0);
    }

    const totalMinutes = endOfDay.diff(timeReference, "minute") + 1;

    return Math.min(
        Math.ceil(totalMinutes / intervalBetweenEmailsInMinutes),
        maxEmailsPerMailboxPerDay,
    );
}

export async function getLastSendAtForDay(
    campaignId: string,
    mailboxId: string,
    log = logger,
): Promise<Dayjs | null> {
    const { startOfDay, endOfDay } = getDayRange();

    const { data, error } = await supabase
        .from("emails")
        .select("send_at")
        .eq("campaign_id", campaignId)
        .eq("mailbox_id", mailboxId)
        .eq("status", emailStatus.Values.Scheduled)
        .gte("send_at", startOfDay)
        .lte("send_at", endOfDay)
        // Ignore OOO emails
        // With current implementation, OOO emails don't have subject tests
        // Need better way to mark OOO emails
        .not("subject_test_prompt_id", "is", null)
        .order("send_at", { ascending: false })
        .limit(1);

    if (error) {
        log.error("Error fetching last send at for day", {
            error,
            campaignId,
            mailboxId,
        });

        throw error;
    }

    // Increment by one interval, otherwise the next email will be scheduled at the same time
    // As the last email was scheduled
    return data[0]
        ? dayjs(data[0].send_at).add(intervalBetweenEmailsInMinutes, "minutes")
        : null;
}

export function isVideoCampaign(
    campaign: Pick<CampaignRow, "pitch_video_url" | "intro_video_url">,
): boolean {
    const isValidUrl = (url: string | null): boolean =>
        Boolean(url && url.trim() !== "");
    return (
        isValidUrl(campaign.pitch_video_url) &&
        isValidUrl(campaign.intro_video_url)
    );
}

export async function getOrCreateWorkspaceSetting(
    workspaceId: string,
    log = logger,
): Promise<WorkspaceSettingRow> {
    const workspaceSetting = await getWorkspaceSetting(workspaceId, log);
    if (workspaceSetting) {
        return workspaceSetting;
    }
    // FIXME: Make sure this isn't hardcoded
    return createWorkspaceSetting(
        {
            workspace_id: workspaceId,
            max_emails_per_mailbox_per_day: 30,
            max_emails_per_domain_per_day: 150,
        },
        log,
    );
}

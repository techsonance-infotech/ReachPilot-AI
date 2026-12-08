import logger from "@/utils/log";
import {
    emailStatus,
    MailboxRow,
    mailboxStatus,
    contactNextAction,
    campaignType,
    campaignStatus,
    CampaignRow,
} from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import config from "@/config";
import pg from "@/services/db";

export async function getScheduledEmailCount(
    campaignId: string,
    log = logger,
): Promise<number> {
    try {
        const result = await pg("emails")
            .where("campaign_id", campaignId)
            .where("status", emailStatus.Values.Scheduled)
            .count("id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error getting scheduled email count for campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getConnectedMailboxesForWorkspace(
    workspaceId: string,
    log = logger,
): Promise<MailboxRow[]> {
    try {
        return pg<MailboxRow>("mailboxes")
            .where("workspace_id", workspaceId)
            .where("status", mailboxStatus.Values.Connected);
    } catch (error) {
        log.error("Error fetching workspace mailboxes", {
            workspaceId,
            error,
        });
        throw error;
    }
}

export async function getSchedulableContactsCountForToday(
    campaignId: string,
    log = logger,
): Promise<number> {
    const endOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .endOf("day")
        .toISOString();

    try {
        const result = await pg("campaign_contacts")
            .where("campaign_id", campaignId)
            .whereIn("next_action_status", [
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
            ])
            .where("next_action_at", "<=", endOfDay)
            .count("id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error counting schedulable contacts", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getSchedulableContactsCountMapForCampaigns(
    campaignIds: string[],
    log = logger,
): Promise<Record<string, number>> {
    if (campaignIds.length === 0) {
        return {};
    }

    const endOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .endOf("day")
        .toISOString();

    try {
        const rows: { campaign_id: string; schedulable: string }[] = await pg
            .from("campaign_contacts")
            .select("campaign_id")
            .count("* as schedulable")
            .whereIn("campaign_id", campaignIds)
            .whereIn("next_action_status", [
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
            ])
            .where("next_action_at", "<=", endOfDay)
            .groupBy("campaign_id");

        const map: Record<string, number> = {};
        campaignIds.forEach((id) => {
            map[id] = 0;
        });
        rows.forEach((r) => {
            map[r.campaign_id] = Number(r.schedulable);
        });

        return map;
    } catch (error) {
        log.error("Error fetching schedulable counts map", { error });
        throw error;
    }
}

export async function getEmailsForToday(
    campaignId: string,
    log = logger,
): Promise<number> {
    const startOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .startOf("day")
        .toISOString();
    const endOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .endOf("day")
        .toISOString();

    try {
        const result = await pg("emails")
            .where("campaign_id", campaignId)
            .where((builder) => {
                builder
                    .where((qb) => {
                        qb.where("status", emailStatus.Values.Scheduled)
                            .where("send_at", ">=", startOfDay)
                            .where("send_at", "<=", endOfDay);
                    })
                    .orWhere((qb) => {
                        qb.whereIn("status", [
                            emailStatus.Values.Sent,
                            emailStatus.Values.Bounced,
                        ])
                            .where("sent_at", ">=", startOfDay)
                            .where("sent_at", "<=", endOfDay);
                    });
            })
            .count("id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error counting today scheduled emails", {
            campaignId,
            error,
        });
        throw error;
    }
}

export function getNonLinkedInRunningCampaigns(log = logger) {
    try {
        return pg<CampaignRow>("campaigns")
            .whereIn("type", [
                campaignType.Values["One click"],
                campaignType.Values["Existing leads"],
                campaignType.Values["Demo"],
                campaignType.Values["Event"],
                campaignType.Values["ABM"],
                campaignType.Values["Product"],
            ])
            .where("status", campaignStatus.Values.Running);
    } catch (error) {
        log.error("Error fetching non LinkedIn running campaigns", { error });
        throw error;
    }
}

export function getNonLinkedInRunningOrWaitingCampaigns(log = logger) {
    try {
        return pg<CampaignRow>("campaigns")
            .whereIn("type", [
                campaignType.Values["One click"],
                campaignType.Values["Existing leads"],
                campaignType.Values["Demo"],
                campaignType.Values["Event"],
                campaignType.Values["ABM"],
                campaignType.Values["Product"],
            ])
            .whereIn("status", [
                campaignStatus.Values.Running,
                campaignStatus.Values["Waiting for mailboxes"],
            ]);
    } catch (error) {
        log.error("Error fetching non LinkedIn running or waiting campaigns", {
            error,
        });
        throw error;
    }
}

export async function getCompletedContactCount(
    campaignId: string,
    log = logger,
): Promise<number> {
    try {
        const result = await pg("campaign_contacts")
            .where("campaign_id", campaignId)
            .where("next_action_status", contactNextAction.Values.completed)
            .count("contact_id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error getting completed contact count for campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getPlannedContactCount(
    campaignId: string,
    log = logger,
): Promise<number> {
    try {
        const result = await pg("campaign_contacts")
            .where("campaign_id", campaignId)
            .whereIn("next_action_status", [
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
            ])
            .count("contact_id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error getting planned contact count for campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getTotalContactCount(
    campaignId: string,
    log = logger,
): Promise<number> {
    try {
        const result = await pg("campaign_contacts")
            .where("campaign_id", campaignId)
            .count("contact_id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error getting total contact count for campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function getPlannedContactCountWithEnrich(
    campaignId: string,
    log = logger,
): Promise<number> {
    try {
        const result = await pg("campaign_contacts")
            .where("campaign_id", campaignId)
            .whereIn("next_action_status", [
                contactNextAction.Values.enrich_contact,
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
            ])
            .count("contact_id as count")
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error(
            "Error getting planned contact count with enrich for campaign",
            {
                campaignId,
                error,
            },
        );
        throw error;
    }
}

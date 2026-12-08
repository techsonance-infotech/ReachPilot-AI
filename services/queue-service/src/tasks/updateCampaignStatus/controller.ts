import logger from "@/utils/log";
import { CampaignRow } from "@reachpilot-ai/db";
import { updateCampaignStatus } from "@/components/launcher/database";
import { campaignStatus } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import {
    getNonLinkedInRunningOrWaitingCampaigns,
    getScheduledEmailCount,
} from "@/tasks/updateCampaignStatus/database";
import { getRunningCampaignsInWorkspace } from "@/tasks/scheduleCampaignProcessing/database";
import {
    getMailboxStats,
    getDynamicCampaignEmailLimit,
} from "@/tasks/generateEmails/controller";
import {
    getConnectedMailboxesForWorkspace,
    getSchedulableContactsCountMapForCampaigns,
    getEmailsForToday,
    getCompletedContactCount,
    getPlannedContactCount,
    getTotalContactCount,
    getPlannedContactCountWithEnrich,
} from "@/tasks/updateCampaignStatus/database";
import { getIsCampaignScheduledForToday } from "@/tasks/scheduleCampaignProcessing/controller";
import { getOrCreateWorkspaceSetting } from "@/tasks/base.task";

export async function processCampaigns(log = logger) {
    const campaigns = await getNonLinkedInRunningOrWaitingCampaigns(log);

    log.debug(`Found ${campaigns.length} active campaigns`, {
        campaignIds: campaigns.map((campaign) => campaign.id),
    });

    for (const campaign of campaigns) {
        const campaignComplete = await isCampaignComplete(campaign, log);
        if (campaignComplete) {
            log.debug(
                "No more scheduled emails, marking campaign as complete",
                {
                    campaignId: campaign.id,
                },
            );

            await updateCampaignStatus({
                id: campaign.id,
                status: campaignStatus.Values.Completed,
                ended_at: dayjs().toISOString(),
            });

            return;
        }

        const campaignWaitingForMailboxes = await isCampaignWaitingForMailboxes(
            campaign,
            log,
        );
        if (campaignWaitingForMailboxes) {
            log.debug("Marking campaign as waiting for mailboxes", {
                campaignId: campaign.id,
            });

            await updateCampaignStatus({
                id: campaign.id,
                status: campaignStatus.Values["Waiting for mailboxes"],
            });
        } else if (
            campaign.status === campaignStatus.Values["Waiting for mailboxes"]
        ) {
            log.debug("Marking campaign as running", {
                campaignId: campaign.id,
            });

            await updateCampaignStatus({
                id: campaign.id,
                status: campaignStatus.Values.Running,
            });
        }
    }
}

/**
 * Check if a campaign is complete
 * A campaign is complete if:
 * - There are no more scheduled emails
 * - All contacts have been enriched
 * - There are enough contacted (completed) contacts
 * - There are no more contacts to fetch from Apollo
 */
export async function isCampaignComplete(
    campaign: CampaignRow,
    log = logger,
): Promise<boolean> {
    if (campaign.lead_info.type === "New") {
        const completedContactCount = await getCompletedContactCount(
            campaign.id,
            log,
        );

        const plannedContactCount = await getPlannedContactCount(
            campaign.id,
            log,
        );

        const scheduledEmailCount = await getScheduledEmailCount(
            campaign.id,
            log,
        );

        // If there are no more contacts in Apollo (no more people to fetch)
        // Mark the campaign as complete
        // A persona (job title) is considered complete if the count being tracked
        // Is -1 on all personas
        const noMoreContactsInApollo =
            campaign.metadata?.personaCountTracker !== undefined &&
            Object.keys(campaign.metadata.personaCountTracker).length > 0 &&
            Object.values(campaign.metadata.personaCountTracker).every(
                (count) => count === -1,
            );

        const hasContactsLeftToScheduleEmailsFor = plannedContactCount !== 0;
        const hasScheduledEmailsLeftToSend = scheduledEmailCount !== 0;
        const hasReachedCampaignQuota =
            completedContactCount >= campaign.lead_count;

        return (
            !hasContactsLeftToScheduleEmailsFor &&
            !hasScheduledEmailsLeftToSend &&
            (hasReachedCampaignQuota || noMoreContactsInApollo)
        );
    }

    const totalCampaignContacts = await getTotalContactCount(campaign.id, log);

    const plannedContactCount = await getPlannedContactCountWithEnrich(
        campaign.id,
        log,
    );

    const scheduledEmailCount = await getScheduledEmailCount(campaign.id, log);

    // The campaign may be checked for completion before any contacts were saved
    const hasSomeContactsInCampaign = totalCampaignContacts !== 0;
    const hasScheduledEmailsLeftToSend = scheduledEmailCount !== 0;
    const hasContactsLeftToScheduleEmailsFor = plannedContactCount !== 0;

    return (
        hasSomeContactsInCampaign &&
        !hasScheduledEmailsLeftToSend &&
        !hasContactsLeftToScheduleEmailsFor
    );
}

export async function isCampaignWaitingForMailboxes(
    targetCampaign: CampaignRow,
    log = logger,
): Promise<boolean> {
    if (targetCampaign.video_landing_page_id !== null) {
        return false;
    }

    const mailboxes = await getConnectedMailboxesForWorkspace(
        targetCampaign.workspace_id,
        log,
    );

    if (mailboxes.length === 0) {
        log.debug("No connected mailboxes found for workspace");
        return true;
    }

    const workspaceSetting = await getOrCreateWorkspaceSetting(
        targetCampaign.workspace_id,
        log,
    );

    const maxEmailsPerMailboxPerDay = getDynamicCampaignEmailLimit(
        targetCampaign,
        workspaceSetting.max_emails_per_mailbox_per_day,
    );

    const mailboxStats = await getMailboxStats(
        mailboxes,
        maxEmailsPerMailboxPerDay,
        workspaceSetting.max_emails_per_domain_per_day,
        undefined,
        undefined,
        log,
    );

    const freeEmailCount = Object.values(mailboxStats).reduce(
        (acc, val) => acc + val,
        0,
    );

    const isScheduledToday =
        await getIsCampaignScheduledForToday(targetCampaign);

    if (!isScheduledToday) {
        return false;
    }

    const emailsTodayCount = await getEmailsForToday(targetCampaign.id, log);

    if (emailsTodayCount > 0) {
        return false;
    }

    const campaigns = await getRunningCampaignsInWorkspace(
        targetCampaign.workspace_id,
        log,
    );

    const campaignsWithTarget = campaigns.some(
        (c) => c.id === targetCampaign.id,
    )
        ? campaigns
        : [...campaigns, targetCampaign].sort(
              (a, b) =>
                  dayjs(a.started_at).valueOf() - dayjs(b.started_at).valueOf(),
          );

    const scheduledContactsCountPerCampaign =
        await getSchedulableContactsCountMapForCampaigns(
            campaignsWithTarget.map((c) => c.id),
            log,
        );

    let remainingFree = freeEmailCount;

    for (const campaign of campaignsWithTarget) {
        const schedCount = scheduledContactsCountPerCampaign[campaign.id] ?? 0;

        if (campaign.id === targetCampaign.id) {
            return remainingFree <= 0;
        }

        if (schedCount === 0) {
            continue;
        }

        remainingFree -= schedCount;
        if (remainingFree <= 0) {
            log.debug("No remaining free email slots");
            return true;
        }
    }

    return false;
}

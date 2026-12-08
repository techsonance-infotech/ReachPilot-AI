import { getWorkspaceById } from "@/components/follower/database";
import {
    getCampaignContactsForCampaign,
    getCurrentLeadsCount,
    getHubspotList,
    getHubspotListContacts,
    getImportedContactsCount,
    getSalesforceCampaign,
    getSalesforceCampaignMembers,
    getSchedulableContactsForCampaign,
} from "@/components/launcher/database";
import {
    getActiveSubscriptionForWorkspace,
    getEmailCreditsLeft,
} from "@/components/subscriptions/controller";
import { JobTypes } from "@/models/jobs";
import { supabase } from "@/services/supabase";
import {
    getCampaignMailboxes,
    getOrCreateWorkspaceSetting,
    isVideoCampaign,
} from "@/tasks/base.task";
import { getDailyLeadLimit } from "@/tasks/generateCampaignLeads/database";
import {
    getMailboxStats,
    getDynamicCampaignEmailLimit,
} from "@/tasks/generateEmails/controller";
import {
    getRunningCampaignsInWorkspace,
    getRunningLinkedInCampaigns,
    getRunningNonLinkedInCampaignsInWorkspace,
    getRunningTriggerBasedCampaigns,
} from "@/tasks/scheduleCampaignProcessing/database";
import { getDisconnectedMailboxesForCampaign } from "@/tasks/rotateMailboxEmails/controller";
import { getNextScheduledDateForCampaign } from "@/utils/campaign";
import logger from "@/utils/log";
import { addJob } from "@/workers";
import {
    CampaignRow,
    campaignType,
    contactNextAction,
    isLinkedInCampaignType,
} from "@reachpilot-ai/db";
import dayjs from "dayjs";
import config from "@/config";
import pg from "@/services/db";
import { getLinkedInCampaign } from "@/services/linked-in";

/**
 * Create a job for the oldest campaign that will generate emails today
 * For each loop, starting with the oldest campaign:
 * - Check if the workspace's subscription has credits left for email generation
 * - Check if the campaign is scheduled for today
 * - Check if there are free spots in the mailboxes
 * - Check if any leads need to be generated today
 * - Check if any leads need to be enriched today
 * - Check if there will be emails scheduled for today
 *
 * Priority is set to 10 to allow precedence to campaign generation in the app
 * And initial campaign launch (0 and 1 respectively)
 */
export async function scheduleCampaignJobForOldestAvailableCampaignInWorkspace(
    workspaceId: string,
    log = logger,
) {
    const campaigns = await getRunningCampaignsInWorkspace(workspaceId);

    for (const campaign of campaigns) {
        log = log.child({
            campaignId: campaign.id,
        });

        const isCampaignScheduledForToday =
            await getIsCampaignScheduledForToday(campaign);
        if (!isCampaignScheduledForToday) {
            continue;
        }

        const countOfAvailableEmails =
            await getAvailableEmailSpotsTodayForCampaign(campaign, log);
        if (countOfAvailableEmails <= 0) {
            continue;
        }

        const countOfGatherableContacts = await getCountOfGatherableContacts(
            campaign,
            countOfAvailableEmails,
            log,
        );

        log.debug("Count of gatherable contacts", {
            countOfGatherableContacts,
        });

        if (
            countOfGatherableContacts > 0 &&
            campaign.type !== campaignType.Values["Trigger-Based"]
        ) {
            await addJob(
                JobTypes.GenerateCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }

        const countOfEnrichableContacts = await getCountOfEnrichableContacts(
            campaign,
            countOfAvailableEmails,
            log,
        );

        log.debug("Count of enrichable contacts", {
            countOfEnrichableContacts,
        });

        if (countOfEnrichableContacts > 0) {
            await addJob(
                JobTypes.EnrichCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }

        const videoCampaign = isVideoCampaign(campaign);

        if (videoCampaign) {
            const countOfVideosToGenerate = await getCountOfVideosToGenerate(
                campaign,
                log,
            );

            log.debug("Count of videos to generate", {
                countOfVideosToGenerate,
            });

            if (countOfVideosToGenerate > 0) {
                await addJob(
                    JobTypes.SubmitVideoBatchJob,
                    { campaignId: campaign.id },
                    { priority: 10 },
                );

                return;
            }
        }

        const countOfSchedulableEmails = await getCountOfSchedulableEmails(
            campaign,
            log,
        );

        log.debug("Count of schedulable emails", {
            countOfSchedulableEmails,
        });

        if (countOfSchedulableEmails > 0) {
            await addJob(
                JobTypes.GenerateCampaignEmails,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }

        const disconnectedMailboxes = await getDisconnectedMailboxesForCampaign(
            campaign.id,
        );

        log.debug("Disconnected mailboxes for campaign", {
            campaignId: campaign.id,
            disconnectedMailboxCount: disconnectedMailboxes.length,
        });

        for (const mailbox of disconnectedMailboxes) {
            await addJob(
                JobTypes.RotateMailboxEmails,
                { mailboxId: mailbox.id },
                {
                    priority: 10,
                    jobKey: `${JobTypes.RotateMailboxEmails}-${mailbox.id}`,
                },
            );
        }
    }
}

export async function scheduleNonLinkedInCampaignJobForOldestAvailableCampaignInWorkspace(
    workspaceId: string,
    log = logger,
) {
    const campaigns =
        await getRunningNonLinkedInCampaignsInWorkspace(workspaceId);

    for (const campaign of campaigns) {
        log = log.child({
            campaignId: campaign.id,
        });

        const isCampaignScheduledForToday =
            await getIsCampaignScheduledForToday(campaign);
        if (!isCampaignScheduledForToday) {
            continue;
        }

        const countOfAvailableEmails =
            await getAvailableEmailSpotsTodayForCampaign(campaign, log);
        if (countOfAvailableEmails <= 0) {
            continue;
        }

        const countOfGatherableContacts = await getCountOfGatherableContacts(
            campaign,
            countOfAvailableEmails,
            log,
        );

        log.debug("Count of gatherable contacts", {
            countOfGatherableContacts,
        });

        if (
            countOfGatherableContacts > 0 &&
            campaign.type !== campaignType.Values["Trigger-Based"]
        ) {
            await addJob(
                JobTypes.GenerateCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }

        const countOfEnrichableContacts = await getCountOfEnrichableContacts(
            campaign,
            countOfAvailableEmails,
            log,
        );

        log.debug("Count of enrichable contacts", {
            countOfEnrichableContacts,
        });

        if (countOfEnrichableContacts > 0) {
            await addJob(
                JobTypes.EnrichCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }

        const videoCampaign = isVideoCampaign(campaign);

        if (videoCampaign) {
            const countOfVideosToGenerate = await getCountOfVideosToGenerate(
                campaign,
                log,
            );

            log.debug("Count of videos to generate", {
                countOfVideosToGenerate,
            });

            if (countOfVideosToGenerate > 0) {
                await addJob(
                    JobTypes.SubmitVideoBatchJob,
                    { campaignId: campaign.id },
                    { priority: 10 },
                );

                return;
            }
        }

        const countOfSchedulableEmails = await getCountOfSchedulableEmails(
            campaign,
            log,
        );

        log.debug("Count of schedulable emails", {
            countOfSchedulableEmails,
        });

        if (countOfSchedulableEmails > 0) {
            await addJob(
                JobTypes.GenerateCampaignEmails,
                { campaignId: campaign.id },
                { priority: 10 },
            );

            return;
        }
    }
}

export async function scheduleGenerateLeadsForAllAvailableLinkedInCampaigns(
    log = logger,
) {
    const campaigns = await getRunningLinkedInCampaigns();

    for (const campaign of campaigns) {
        const childLog = log.child({
            campaignId: campaign.id,
        });

        const isCampaignScheduledForToday =
            await getIsCampaignScheduledForToday(campaign);
        if (!isCampaignScheduledForToday) {
            continue;
        }

        const countOfAvailableEmails =
            await getAvailableEmailSpotsTodayForCampaign(campaign, childLog);
        if (countOfAvailableEmails <= 0) {
            continue;
        }

        const countOfGatherableContacts = await getCountOfGatherableContacts(
            campaign,
            countOfAvailableEmails,
            childLog,
        );

        childLog.debug("Count of gatherable contacts", {
            countOfGatherableContacts,
        });

        if (countOfGatherableContacts > 0) {
            await addJob(
                JobTypes.GenerateCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );
        }
    }
}

export async function scheduleEnrichAndEmailsForAllAvailableTriggerBasedCampaigns(
    log = logger,
) {
    const campaigns = await getRunningTriggerBasedCampaigns();

    for (const campaign of campaigns) {
        const childLog = log.child({
            campaignId: campaign.id,
        });

        const isCampaignScheduledForToday =
            await getIsCampaignScheduledForToday(campaign);
        if (!isCampaignScheduledForToday) {
            continue;
        }

        const countOfAvailableEmails =
            await getAvailableEmailSpotsTodayForCampaign(campaign, childLog);
        if (countOfAvailableEmails <= 0) {
            continue;
        }

        const countOfEnrichableContacts = await getCountOfEnrichableContacts(
            campaign,
            countOfAvailableEmails,
            childLog,
        );

        childLog.debug("Count of enrichable contacts", {
            countOfEnrichableContacts,
        });

        if (countOfEnrichableContacts > 0) {
            await addJob(
                JobTypes.EnrichCampaignLeads,
                { campaignId: campaign.id },
                { priority: 10 },
            );
        }

        const countOfSchedulableEmails = await getCountOfSchedulableEmails(
            campaign,
            childLog,
        );

        childLog.debug("Count of schedulable emails", {
            countOfSchedulableEmails,
        });

        if (countOfSchedulableEmails > 0) {
            await addJob(
                JobTypes.GenerateCampaignEmails,
                { campaignId: campaign.id },
                { priority: 10 },
            );
        }
    }
}

export async function getIsCampaignScheduledForToday(campaign: CampaignRow) {
    const nextScheduledDate = getNextScheduledDateForCampaign(campaign);
    const isNextScheduledDateToday = dayjs()
        .tz(config.campaigns.timezone)
        .isSame(nextScheduledDate, "day");

    return isNextScheduledDateToday;
}

export async function getAvailableEmailSpotsTodayForCampaign(
    campaign: CampaignRow,
    log = logger,
) {
    const mailboxes = await getCampaignMailboxes(campaign.id);
    if (mailboxes.length === 0) {
        log.info(
            "No connected mailboxes found, but allowing lead generation to proceed",
        );
        return -1;
    }

    const workspaceSetting = await getOrCreateWorkspaceSetting(
        campaign.workspace_id,
        log,
    );

    const maxEmailsPerMailboxPerDay = getDynamicCampaignEmailLimit(
        campaign,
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

    const countOfAvailableEmails = Object.values(mailboxStats).reduce(
        (acc, countOfFreeSpotsInMailbox) => acc + countOfFreeSpotsInMailbox,
        0,
    );

    return countOfAvailableEmails;
}

export async function getCountOfEnrichableContacts(
    campaign: CampaignRow,
    countOfAvailableEmails: number,
    log = logger,
) {
    const endOfToday = dayjs().endOf("day").toISOString();

    const { error, count } = await supabase
        .from("campaign_contacts")
        .select("*", { count: "exact" })
        .eq("campaign_id", campaign.id)
        .in("next_action_status", [
            contactNextAction.Values.send_email_1,
            contactNextAction.Values.send_email_2,
            contactNextAction.Values.send_email_3,
            contactNextAction.Values.send_email_4,
        ])
        .lte("next_action_at", endOfToday);

    if (error) {
        log.error("Error getting campaign contacts", {
            error,
            campaignId: campaign.id,
        });
        throw error;
    }

    const numberOfContactsScheduledForSendingToday = count ?? 0;

    const { error: existingContactsError, count: existingContacts } =
        await supabase
            .from("campaign_contacts")
            .select("*", { count: "exact" })
            .eq("campaign_id", campaign.id)
            .in("next_action_status", [
                contactNextAction.Values.send_email_1,
                contactNextAction.Values.send_email_2,
                contactNextAction.Values.send_email_3,
                contactNextAction.Values.send_email_4,
                contactNextAction.Values.completed,
            ]);

    if (existingContactsError) {
        log.error("Error getting existing contacts", {
            error: existingContactsError,
            campaignId: campaign.id,
        });
        throw existingContactsError;
    }

    const numberOfEmailedContacts = existingContacts ?? 0;

    const { error: enrichableContactsError, count: enrichableContacts } =
        await supabase
            .from("campaign_contacts")
            .select("*", { count: "exact" })
            .eq("campaign_id", campaign.id)
            .eq("next_action_status", contactNextAction.Values.enrich_contact)
            .lte("next_action_at", endOfToday);

    if (enrichableContactsError) {
        log.error("Error getting enrichable contacts", {
            error: enrichableContactsError,
            campaignId: campaign.id,
        });
        throw enrichableContactsError;
    }

    const numberOfReadyToEnrichContacts = enrichableContacts ?? 0;

    const missingContacts = campaign.lead_count - numberOfEmailedContacts;
    const enrichableContactCount = Math.min(
        numberOfReadyToEnrichContacts,
        missingContacts,
    );
    const availableEmailSpotsToday =
        countOfAvailableEmails - numberOfContactsScheduledForSendingToday;

    return Math.min(enrichableContactCount, availableEmailSpotsToday);
}

export async function getCountOfSchedulableEmails(
    campaign: CampaignRow,
    log = logger,
) {
    const mailboxes = await getCampaignMailboxes(campaign.id);
    if (mailboxes.length === 0) {
        return 0;
    }

    const workspaceSetting = await getOrCreateWorkspaceSetting(
        campaign.workspace_id,
        log,
    );

    const maxEmailsPerMailboxPerDay = getDynamicCampaignEmailLimit(
        campaign,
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

    const subscription = await getActiveSubscriptionForWorkspace(
        campaign.workspace_id,
    );
    const emailCreditsLeft = await getEmailCreditsLeft(subscription, log);
    const activeMailboxes = mailboxes.filter(
        (m) => (mailboxStats[m.id] || 0) > 0,
    );
    if (activeMailboxes.length === 0 || emailCreditsLeft <= 0) {
        return 0;
    }

    const totalCapacity = activeMailboxes.reduce(
        (sum, m) => sum + (mailboxStats[m.id] || 0),
        0,
    );

    const distributedCredits: Record<string, number> = {};
    for (const m of activeMailboxes) {
        distributedCredits[m.id] = 0;
    }

    if (emailCreditsLeft >= totalCapacity) {
        for (const m of activeMailboxes) {
            distributedCredits[m.id] = mailboxStats[m.id] || 0;
        }
    } else {
        const baseAllocation = Math.floor(
            emailCreditsLeft / activeMailboxes.length,
        );
        let remainingCredits = emailCreditsLeft;
        for (const m of activeMailboxes) {
            const capacity = mailboxStats[m.id] || 0;
            const allocation = Math.min(baseAllocation, capacity);
            distributedCredits[m.id] = allocation;
            remainingCredits -= allocation;
        }

        const mailboxesWithCapacity = activeMailboxes
            .filter((m) => (mailboxStats[m.id] || 0) > distributedCredits[m.id])
            .sort(
                (a, b) => (mailboxStats[a.id] || 0) - (mailboxStats[b.id] || 0),
            );

        for (const m of mailboxesWithCapacity) {
            if (remainingCredits <= 0) {
                break;
            }
            const current = distributedCredits[m.id];
            const max = mailboxStats[m.id] || 0;
            const additional = Math.min(remainingCredits, max - current);
            if (additional > 0) {
                distributedCredits[m.id] = current + additional;
                remainingCredits -= additional;
            }
        }
    }

    const totalContactsNeeded = Object.values(distributedCredits).reduce(
        (sum, n) => sum + n,
        0,
    );
    if (totalContactsNeeded === 0) {
        return 0;
    }

    const contacts = await getSchedulableContactsForCampaign(
        campaign.id,
        totalContactsNeeded,
        distributedCredits,
        log,
    );

    return contacts.length;
}

export async function getCountOfGatherableContacts(
    campaign: CampaignRow,
    countOfAvailableEmails: number,
    log = logger,
): Promise<number> {
    const workspace = await getWorkspaceById(campaign.workspace_id);
    if (!workspace) {
        log.error("Workspace not found", {
            campaignId: campaign.id,
        });
        throw new Error("Workspace not found");
    }

    const leadInfoType = campaign.lead_info.type;

    switch (leadInfoType) {
        case "New":
            return getCountOfGatherableNewContacts(
                campaign,
                countOfAvailableEmails,
                log,
            );
        case "Existing":
            if (campaign.type === campaignType.Values.LinkedIn) {
                return getCountOfGatherableNewContacts(
                    campaign,
                    countOfAvailableEmails,
                    log,
                );
            }
            return getCountOfGatherableExistingContacts(campaign, log);
        default:
            log.error("Invalid lead info type", {
                campaignId: campaign.id,
                leadInfoType,
            });
            return 0;
    }
}

export async function getLinkedInContactCount(campaign: CampaignRow) {
    const linkedInCampaign = await getLinkedInCampaign(campaign.id);
    return linkedInCampaign.prospects.length;
}
// Return the number of leads that can be generated today for a LinkedIn campaign
// The calculation is 100 or the remaining campaign lead count, whichever is smaller
// minus the number of leads that have been created today
export async function getLinkedInDailyLeadLimit(
    campaign: CampaignRow,
    remainingCampaignLeadCount: number,
) {
    const startOfToday = dayjs()
        .tz(config.campaigns.timezone)
        .startOf("day")
        .toISOString();
    const linkedInCampaign = await getLinkedInCampaign(campaign.id);

    const countOfContactsCreatedToday = linkedInCampaign.prospects.filter(
        (prospect) =>
            prospect.createdAt &&
            dayjs(prospect.createdAt).isAfter(startOfToday),
    ).length;

    return (
        Math.min(100, remainingCampaignLeadCount) - countOfContactsCreatedToday
    );
}

export async function getCountOfGatherableNewContacts(
    campaign: CampaignRow,
    countOfAvailableEmails: number,
    log = logger,
) {
    log.info("Starting getCountOfGatherableNewContacts", {
        campaignId: campaign.id,
        campaignType: campaign.type,
        targetLeadCount: campaign.lead_count,
        availableEmails: countOfAvailableEmails,
    });

    const currentLeadCount =
        campaign.type === campaignType.Values.LinkedIn
            ? await getLinkedInContactCount(campaign)
            : await getCurrentLeadsCount(campaign.id);

    const targetLeadCount = campaign.lead_count;
    const remaining = Math.max(0, targetLeadCount - currentLeadCount);

    if (remaining <= 0) {
        log.info("No more leads needed for campaign", {
            campaignId: campaign.id,
            currentLeadCount,
            targetLeadCount,
        });
        return 0;
    }

    const limit = isLinkedInCampaignType(campaign.type)
        ? await getLinkedInDailyLeadLimit(campaign, remaining)
        : await getDailyLeadLimit(campaign, countOfAvailableEmails, log);

    const countOfGatherableContacts = Math.max(0, Math.min(remaining, limit));

    log.info("Computed gatherable new contacts", {
        campaignId: campaign.id,
        campaignType: campaign.type,
        currentLeadCount,
        remaining,
        limit,
        countOfGatherableContacts,
    });

    return countOfGatherableContacts;
}

export async function getCountOfGatherableExistingContacts(
    campaign: CampaignRow,
    log = logger,
) {
    const listType = campaign.lead_info.include?.emailList?.type;
    const listId = campaign.lead_info.include?.emailList?.listId;

    if (!listId || !listType) {
        log.error("List type or list ID missing for existing contacts", {
            campaignId: campaign.id,
        });

        throw new Error("Invalid input data");
    }

    const campaignContactsCount = await getCampaignContactsForCampaign(
        campaign.id,
        log,
    );

    switch (listType) {
        case "CSV": {
            const importedContactsCount = await getImportedContactsCount(
                listId,
                campaign.workspace_id,
                log,
            );

            return importedContactsCount - campaignContactsCount;
        }
        case "Hubspot": {
            const hubspotList = await getHubspotList(
                listId,
                campaign.workspace_id,
            );
            if (!hubspotList) {
                log.error("Hubspot list not found", {
                    campaignId: campaign.id,
                });
                return 0;
            }

            const hubspotListContacts = await getHubspotListContacts(
                hubspotList.list_id,
                campaign.workspace_id,
                log,
            );

            return hubspotListContacts.length - campaignContactsCount;
        }
        case "Salesforce": {
            const salesforceCampaign = await getSalesforceCampaign(
                listId,
                campaign.workspace_id,
            );
            if (!salesforceCampaign) {
                log.error("Salesforce campaign not found", {
                    campaignId: campaign.id,
                });
                return 0;
            }

            const salesforceCampaignMembers =
                await getSalesforceCampaignMembers(
                    salesforceCampaign.id,
                    campaign.workspace_id,
                );

            return salesforceCampaignMembers.length - campaignContactsCount;
        }
        default:
            log.error("Couldn't determine list type", {
                campaignId: campaign.id,
                listType,
                listId,
            });

            throw new Error("Invalid input data");
    }
}

export async function getCountOfVideosToGenerate(
    campaign: CampaignRow,
    log = logger,
) {
    try {
        const endOfDay = dayjs()
            .tz(config.campaigns.timezone)
            .endOf("day")
            .toISOString();

        const result = await pg("contacts as c")
            .countDistinct("c.id")
            .innerJoin("campaign_contacts as cc", "cc.contact_id", "c.id")
            .whereNotExists(function () {
                this.select("*")
                    .from("campaign_videos as cv")
                    .whereRaw("cv.contact_id = c.id")
                    .andWhere("cv.campaign_id", campaign.id);
            })
            .where("cc.campaign_id", campaign.id)
            .whereNotNull("c.enriched_at")
            .where(
                "cc.next_action_status",
                contactNextAction.Values.send_email_1,
            )
            .where("cc.next_action_at", "<=", endOfDay)
            .first();

        return Number(result?.count ?? 0);
    } catch (error) {
        log.error("Error getting count of videos to generate", {
            error,
        });
        throw error;
    }
}

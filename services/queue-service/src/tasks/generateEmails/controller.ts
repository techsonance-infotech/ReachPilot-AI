import {
    getCompanyByCampaignId as getCampaignCompanyByCampaignId,
    getSchedulableContactsForCampaign,
    updateCampaignContact,
    insertEmailActivityEvent,
} from "@/components/launcher/database";
import config from "@/config";
import {
    isVideoCampaign,
    calculateNextSendTime,
    ExtendedContact,
    getLastSendAtForDay,
    isTimeOutsideOfWorkingHours,
    getOrCreateWorkspaceSetting,
} from "@/tasks/base.task";
import pg from "@/services/db";
import { modifyEmail } from "@/services/llm";
import { supabase } from "@/services/supabase";
import { getNextScheduledDateForCampaign } from "@/utils/campaign";
import logger from "@/utils/log";
import {
    CampaignCompanyRow,
    CampaignRow,
    CampaignVideoRow,
    CompanyDetailRow,
    contactNextAction,
    ContactNextAction,
    emailActivityEventType,
    EmailInsert,
    EmailPromptRow,
    emailSentiment,
    emailStatus,
    MailboxRow,
    SellerPersonaRow,
    SubscriptionRow,
    CustomDomainRow,
    campaignType,
} from "@reachpilot-ai/db";
import { insertEmail } from "@/components/follower/database";
import { getCampaignVideo } from "@/tasks/submitVideoBatch/database";
import { splitIntoChunks } from "@/utils/array";
import dayjs from "@/utils/dayjs";
import {
    campaignHasEmails,
    getActiveCustomDomain,
    getCompanyDetail,
} from "@/tasks/generateEmails/database";
import { getIsCampaignScheduledForToday } from "@/tasks/scheduleCampaignProcessing/controller";
import { Dayjs } from "dayjs";
import { getSellerPersonasWithMailboxes } from "./database";
import {
    getActiveSubscriptionForWorkspace,
    getEmailsUsedFromTransactions,
} from "@/components/subscriptions/controller";
import {
    getSubscriptionCredits,
    pauseCampaign,
} from "@/components/subscriptions/database";
import { CreditType } from "../../../../../db/src/types/knex";
import { extractDomainFromEmail } from "@/utils/email";
import {
    deductCredits,
    checkHasSufficientCredits,
} from "@/components/subscriptions/credit-manager";
import {
    ChannelType,
    generateEmail,
    GenerateEmailOptions,
    getCustomBodyPrompt,
    getCustomSubjectPrompt,
} from "@reachpilot-ai/prompts";
import { calculateMailboxStats } from "@/tasks/generateEmails/mailboxStats";

/**
 * Gets the remaining email credits without including bundle credits
 * This ensures we only use dedicated email credits for sending emails
 */
async function getEmailCreditsForEmails(
    subscription: SubscriptionRow,
    log = logger,
): Promise<number> {
    const credits = await getSubscriptionCredits(subscription);
    const totalEmailsUsed = await getEmailsUsedFromTransactions(subscription);
    log.debug("Email credit info", {
        totalEmailsUsed,
        credits,
    });

    // Only use email_credits, not bundle_credits
    return Math.max(0, credits.email_credits - totalEmailsUsed);
}

/**
 * Distributes available email credits evenly across all mailboxes
 * This ensures all mailboxes get a fair allocation of available credits
 */
function distributeEmailCredits(
    totalCredits: number,
    mailboxes: MailboxRow[],
    mailboxStats: Record<string, number>,
    log = logger,
): Record<string, number> {
    log.info("Starting email credit distribution", {
        totalCredits,
        mailboxCount: mailboxes.length,
        originalMailboxStats: mailboxStats,
    });

    // If we have enough credits for all mailboxes at their maximum capacity, just return the original stats
    const totalNeeded = Object.values(mailboxStats).reduce(
        (sum, val) => sum + val,
        0,
    );
    if (totalCredits >= totalNeeded) {
        log.info(
            "Sufficient credits available for all mailboxes at maximum capacity",
            {
                totalCredits,
                totalNeeded,
            },
        );
        return mailboxStats;
    }

    // Calculate the base allocation for each mailbox
    const activeMailboxCount = mailboxes.filter(
        (m) => (mailboxStats[m.id] || 0) > 0,
    ).length;
    if (activeMailboxCount === 0) {
        log.info("No active mailboxes found, returning original stats", {
            mailboxStats,
        });
        return mailboxStats;
    }

    // Distribute credits evenly, but don't exceed the original mailbox capacity
    const baseAllocation = Math.floor(totalCredits / activeMailboxCount);
    const distributedStats = { ...mailboxStats };

    log.info("Calculated base allocation for each mailbox", {
        baseAllocation,
        activeMailboxCount,
        totalCredits,
    });

    let remainingCredits = totalCredits;

    // First pass: allocate base amount to each mailbox (up to their capacity)
    for (const mailbox of mailboxes) {
        const maxForMailbox = mailboxStats[mailbox.id] || 0;
        if (maxForMailbox <= 0) {
            continue;
        }

        const allocation = Math.min(baseAllocation, maxForMailbox);
        distributedStats[mailbox.id] = allocation;
        remainingCredits -= allocation;
    }

    log.info("First pass allocation completed", {
        firstPassDistribution: { ...distributedStats },
        remainingCredits,
    });

    // Second pass: distribute any remaining credits to mailboxes that can accept more
    const mailboxesWithCapacity = mailboxes
        .filter((m) => (mailboxStats[m.id] || 0) > distributedStats[m.id])
        .sort((a, b) => (mailboxStats[a.id] || 0) - (mailboxStats[b.id] || 0));

    log.debug("Starting second pass distribution", {
        mailboxesWithExtraCapacity: mailboxesWithCapacity.map((m) => m.id),
        remainingCredits,
    });

    for (const mailbox of mailboxesWithCapacity) {
        if (remainingCredits <= 0) {
            break;
        }

        const currentAllocation = distributedStats[mailbox.id];
        const maxForMailbox = mailboxStats[mailbox.id] || 0;
        const additionalCapacity = maxForMailbox - currentAllocation;

        if (additionalCapacity > 0) {
            const additionalAllocation = Math.min(
                remainingCredits,
                additionalCapacity,
            );
            distributedStats[mailbox.id] += additionalAllocation;
            remainingCredits -= additionalAllocation;

            log.debug("Allocated additional credits to mailbox", {
                mailboxId: mailbox.id,
                additionalAllocation,
                newTotal: distributedStats[mailbox.id],
                remainingCredits,
            });
        }
    }

    log.info("Email credit distribution completed", {
        finalDistribution: distributedStats,
        unusedCredits: remainingCredits,
    });

    return distributedStats;
}

async function distributeContactsWithMailboxRelationships(
    contacts: ExtendedContact[],
    mailboxes: MailboxRow[],
    creditLimits: Record<string, number>,
    emailLimitPerMailboxPerDay: number,
    campaignId: string,
    log = logger,
): Promise<Record<string, ExtendedContact[]>> {
    log.info("Starting contact distribution with mailbox relationships", {
        totalContacts: contacts.length,
        mailboxCount: mailboxes.length,
        creditLimits,
    });

    const contactsByMailbox: Record<string, ExtendedContact[]> = {};

    mailboxes.forEach((mailbox) => {
        contactsByMailbox[mailbox.id] = [];
    });

    const newContacts = contacts.filter(
        (contact) =>
            contact.campaign_contact.next_action_status === "send_email_1",
    );
    const followUpContacts = contacts.filter(
        (contact) =>
            contact.campaign_contact.next_action_status !== "send_email_1",
    );

    log.info("Contact breakdown", {
        newContacts: newContacts.length,
        followUpContacts: followUpContacts.length,
    });

    if (followUpContacts.length > 0) {
        const followUpContactIds = followUpContacts.map((c) => c.id);

        const contactMailboxRelationships = await pg
            .select("contact_id", "mailbox_id")
            .from("emails")
            .where("campaign_id", campaignId)
            .whereIn("contact_id", followUpContactIds)
            .where("status", "in", ["Sent", "Bounced", "Scheduled"])
            .orderBy("created_at", "desc");

        const contactToMailboxMap = new Map();
        contactMailboxRelationships.forEach((row) => {
            if (!contactToMailboxMap.has(row.contact_id)) {
                contactToMailboxMap.set(row.contact_id, row.mailbox_id);
            }
        });

        followUpContacts.forEach((contact) => {
            const assignedMailboxId = contactToMailboxMap.get(contact.id);
            if (assignedMailboxId && contactsByMailbox[assignedMailboxId]) {
                const currentCount =
                    contactsByMailbox[assignedMailboxId].length;
                const effectiveLimit = Math.min(
                    creditLimits[assignedMailboxId] || 0,
                    emailLimitPerMailboxPerDay,
                );

                if (currentCount < effectiveLimit) {
                    contactsByMailbox[assignedMailboxId].push(contact);
                } else {
                    log.warn(
                        "Discarding follow-up contact due to mailbox limit",
                        {
                            contactId: contact.id,
                            mailboxId: assignedMailboxId,
                            currentCount,
                            creditLimit: creditLimits[assignedMailboxId] || 0,
                            emailLimitPerMailboxPerDay,
                            effectiveLimit,
                        },
                    );
                }
            } else {
                log.warn(
                    "Follow-up contact has no previous mailbox relationship",
                    {
                        contactId: contact.id,
                        nextActionStatus:
                            contact.campaign_contact.next_action_status,
                    },
                );
            }
        });
    }

    const remainingCapacity: Record<string, number> = {};
    mailboxes.forEach((mailbox) => {
        const usedCapacity = contactsByMailbox[mailbox.id].length;
        const totalCapacity = creditLimits[mailbox.id] || 0;
        remainingCapacity[mailbox.id] = Math.max(
            0,
            totalCapacity - usedCapacity,
        );
    });

    log.info("Remaining capacity after follow-ups", { remainingCapacity });

    const activeMailboxes = mailboxes.filter(
        (mailbox) => remainingCapacity[mailbox.id] > 0,
    );

    if (activeMailboxes.length === 0) {
        log.info("No mailboxes with remaining capacity for new contacts");
    } else {
        let contactIndex = 0;
        let mailboxIndex = 0;

        while (contactIndex < newContacts.length) {
            const currentMailbox = activeMailboxes[mailboxIndex];

            if (
                contactsByMailbox[currentMailbox.id].length <
                (creditLimits[currentMailbox.id] || 0)
            ) {
                contactsByMailbox[currentMailbox.id].push(
                    newContacts[contactIndex],
                );
                remainingCapacity[currentMailbox.id]--;
                contactIndex++;
            }

            mailboxIndex = (mailboxIndex + 1) % activeMailboxes.length;

            if (remainingCapacity[currentMailbox.id] <= 0) {
                const indexToRemove = activeMailboxes.findIndex(
                    (mb) => mb.id === currentMailbox.id,
                );
                if (indexToRemove !== -1) {
                    activeMailboxes.splice(indexToRemove, 1);
                    if (mailboxIndex >= activeMailboxes.length) {
                        mailboxIndex = 0;
                    }
                }
            }

            if (activeMailboxes.length === 0) {
                log.info("All mailboxes have reached their limits", {
                    remainingNewContacts: newContacts.length - contactIndex,
                });
                break;
            }
        }
    }

    const distributionSummary = Object.entries(contactsByMailbox)
        .filter(([_, contacts]) => contacts.length > 0)
        .map(([mailboxId, contacts]) => {
            const newContactsCount = contacts.filter(
                (c) => c.campaign_contact.next_action_status === "send_email_1",
            ).length;
            const followUpContactsCount = contacts.length - newContactsCount;

            return {
                mailboxId,
                totalContacts: contacts.length,
                newContacts: newContactsCount,
                followUpContacts: followUpContactsCount,
                creditLimit: creditLimits[mailboxId] || 0,
            };
        });

    log.info("Contact distribution with relationships completed", {
        distributionSummary,
        totalDistributed: Object.values(contactsByMailbox).reduce(
            (sum, contacts) => sum + contacts.length,
            0,
        ),
        totalAvailable: contacts.length,
    });

    return contactsByMailbox;
}

function batchArray<T>(array: T[], batchSize: number): T[][] {
    const batches: T[][] = [];
    for (let i = 0; i < array.length; i += batchSize) {
        batches.push(array.slice(i, i + batchSize));
    }
    return batches;
}

// Tracks the last used subject and body test prompts for a campaign
// subjectTestPromptIndex and bodyTestPromptIndex are used for even distribution of prompts (round robin)
// They're used only on initial email generation when there is no persona data
// They're used on follow up email generation when there is some data which persona opened which email
type PersonaJobTitle = string;
type TestPromptId = string;
type Count = number;
type TestPromptTracker = Record<PersonaJobTitle, Record<TestPromptId, Count>>;
async function initializeTestPromptTracker(
    campaign: CampaignRow,
    log = logger,
): Promise<TestPromptTracker> {
    const testPromptTracker: TestPromptTracker = {};

    // Get the counts of test prompts used by job title
    const promptUsageCounts = await pg
        .from("emails")
        .select(
            "buyer_persona_name as buyer_persona_name",
            "body_test_prompt_id",
            pg.raw("COUNT(*) as usage_count"),
        )
        .where("campaign_id", "=", campaign.id)
        .groupBy("buyer_persona_name", "body_test_prompt_id")
        .orderBy("buyer_persona_name")
        .orderBy("body_test_prompt_id");

    for (const row of promptUsageCounts) {
        if (row.buyer_persona_name) {
            if (!testPromptTracker[row.buyer_persona_name]) {
                testPromptTracker[row.buyer_persona_name] = {};
            }
            testPromptTracker[row.buyer_persona_name][row.body_test_prompt_id] =
                parseInt(row.usage_count);
        }
    }

    log.debug("Initialized test prompt tracker", { testPromptTracker });
    return testPromptTracker;
}

export async function generateEmailsForCampaign(
    campaign: CampaignRow,
    log = logger,
) {
    log = log.child({
        campaignId: campaign.id,
    });

    const testPromptTracker = await initializeTestPromptTracker(campaign, log);

    const isCampaignScheduledForToday =
        await getIsCampaignScheduledForToday(campaign);
    if (!isCampaignScheduledForToday) {
        log.info("Today is not a scheduled day for the campaign");
        return;
    }

    const campaignCompany = await getCampaignCompanyByCampaignId(campaign.id);
    if (!campaignCompany) {
        log.error("Company not found");
        return;
    }

    const companyDetail = await getCompanyDetail(campaign.workspace_id, log);
    if (!companyDetail) {
        log.error("Company details not found");
        return;
    }

    const sellerPersonas = await getSellerPersonasWithMailboxes(campaign.id);
    if (!sellerPersonas.length) {
        log.error("No seller personas found or all mailboxes are disconnected");
        return;
    }

    const mailboxes = getMailboxesFromSellerPersonas(sellerPersonas);
    log.info(`Fetching mailbox stats for ${mailboxes.length} mailboxes`, {
        mailboxIds: mailboxes.map((m) => m.id),
    });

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

    if (!subscription) {
        log.error("No active subscription found for workspace", {
            workspaceId: campaign.workspace_id,
        });
        await pauseCampaign(
            campaign.id,
            CreditType.EmailCredits,
            "No active subscription found",
            log,
        );
        return;
    }

    // Only check email credits (not bundle credits)
    const emailCreditsLeft = await getEmailCreditsForEmails(subscription);

    // Check if there are enough email credits to proceed
    if (emailCreditsLeft <= 0) {
        log.warn("No email credits left, pausing campaign", {
            campaignId: campaign.id,
            workspaceId: campaign.workspace_id,
            subscriptionId: subscription.id,
        });
        await pauseCampaign(
            campaign.id,
            CreditType.EmailCredits,
            "No email credits remaining",
            log,
        );
        return;
    }

    const campaignHasSomeEmails = await campaignHasEmails(campaign.id, log);
    const isOutsideOfWorkingHours = isTimeOutsideOfWorkingHours();

    // Distribute available email credits evenly across all mailboxes. This ensures that all mailboxes get a fair allocation when credits are limited
    const distributedMailboxStats = distributeEmailCredits(
        emailCreditsLeft,
        mailboxes,
        mailboxStats,
        log,
    );

    log.info("Distributing email credits across mailboxes", {
        emailCreditsLeft,
        mailboxCount: mailboxes.length,
        originalMailboxStats: mailboxStats,
        distributedMailboxStats,
    });

    const totalContactsNeeded = Object.values(distributedMailboxStats).reduce(
        (sum, count) => sum + count,
        0,
    );

    if (totalContactsNeeded === 0) {
        log.info("No contacts needed based on credit distribution");
        return;
    }

    log.info("Fetching schedulable contacts for campaign", {
        campaignId: campaign.id,
        totalContactsNeeded,
    });

    const allContacts = await getSchedulableContactsForCampaign(
        campaign.id,
        totalContactsNeeded,
        distributedMailboxStats,
        log,
    );

    if (allContacts.length === 0) {
        log.info("No schedulable contacts found for campaign");
        return;
    }

    const contactsByMailbox = await distributeContactsWithMailboxRelationships(
        allContacts,
        mailboxes,
        distributedMailboxStats,
        workspaceSetting.max_emails_per_mailbox_per_day,
        campaign.id,
        log,
    );

    const campaignPrompts = await pg("campaigns")
        .select("enabled_prompt_ids")
        .where("workspace_id", campaign.workspace_id)
        .andWhere("id", campaign.id)
        .first();

    const allEmailTestPrompts: EmailPromptRow[] =
        await pg("email_test_prompts").select("*");

    const promptsByType: Record<string, EmailPromptRow[]> =
        allEmailTestPrompts.reduce(
            (acc, p) => {
                const key = p.email_prompt_type as unknown as string;
                if (!acc[key]) {
                    acc[key] = [] as EmailPromptRow[];
                }
                acc[key].push(p);
                return acc;
            },
            {} as Record<string, EmailPromptRow[]>,
        );

    const enabledPromptIds =
        campaignPrompts &&
        typeof campaignPrompts.enabled_prompt_ids === "object"
            ? campaignPrompts.enabled_prompt_ids
            : undefined;

    const mailboxTasks = await Promise.all(
        mailboxes.map(async (mailbox) => {
            const assignedContacts = contactsByMailbox[mailbox.id] || [];

            if (assignedContacts.length === 0) {
                return null;
            }

            const sellerPersona = sellerPersonas.find((sp) =>
                sp.mailboxes.some((mb) => mb.id === mailbox.id),
            )!;

            const lastSendAt = await getLastSendAtForDay(
                campaign.id,
                mailbox.id,
                log,
            );
            let sendStartTime = dayjs(
                Math.max(dayjs().unix(), lastSendAt?.unix() ?? 0) * 1000,
            ).tz(config.campaigns.timezone);

            if (isOutsideOfWorkingHours && !campaignHasSomeEmails) {
                log.info("Generating initial emails for campaign", {
                    campaignId: campaign.id,
                    mailboxId: mailbox.id,
                });
                sendStartTime = dayjs().tz(config.campaigns.timezone);
            }

            return {
                campaign,
                campaignCompany,
                companyDetail,
                sellerPersona,
                mailbox,
                contacts: assignedContacts,
                testPromptTracker,
                enabledPromptIds,
                promptsByType,
                ignoreSchedulingRules: !campaignHasSomeEmails,
                sendStartTime,
                subscription,
                log: log.child({ mailboxId: mailbox.id }),
            };
        }),
    );

    // Filter out null tasks (mailboxes with no contacts)
    const validTasks = mailboxTasks.filter((task) => task !== null);

    log.info(
        `Processing ${validTasks.length} mailboxes with assigned contacts`,
    );

    // Process mailboxes in batches of 10
    const taskBatches = batchArray(validTasks, 10);

    for (const batch of taskBatches) {
        log.info(`Processing batch of ${batch.length} mailboxes`);

        await Promise.all(
            batch.map(async (task) => {
                try {
                    await processEmailsForMailbox(
                        task.campaign,
                        task.campaignCompany,
                        task.companyDetail,
                        task.sellerPersona,
                        task.mailbox,
                        task.contacts,
                        task.testPromptTracker,
                        task.enabledPromptIds,
                        task.promptsByType,
                        task.ignoreSchedulingRules,
                        task.sendStartTime,
                        task.subscription,
                        task.log,
                    );
                } catch (error) {
                    task.log.error("Failed to process emails for mailbox", {
                        error,
                        mailboxId: task.mailbox.id,
                        contactCount: task.contacts.length,
                    });
                }
            }),
        );

        log.info(`Completed batch of ${batch.length} mailboxes`);
    }
}

async function processEmailsForMailbox(
    campaign: CampaignRow,
    company: CampaignCompanyRow,
    companyDetail: CompanyDetailRow,
    sellerPersona: SellerPersonaRow,
    mailbox: MailboxRow,
    contacts: ExtendedContact[],
    testPromptTracker: TestPromptTracker,
    enabledPromptIds: Record<string, string[]> | undefined,
    promptsByType: Record<string, EmailPromptRow[]>,
    // If true, will schedule the emails regardless if within sending hours
    // Or not
    ignoreSchedulingRules: boolean,
    sendStartTime: Dayjs,
    subscription: SubscriptionRow,
    log = logger,
) {
    if (contacts.length === 0) {
        log.info("No pre-assigned contacts for this mailbox", {
            campaignId: campaign.id,
            mailboxId: mailbox.id,
        });
        return;
    }

    const customDomain = await getActiveCustomDomain(
        campaign.workspace_id,
        extractDomainFromEmail(mailbox.email),
        log,
    );

    // Used to offset the time at which the emails will be scheduled
    // Using a counter instead of the index to ensure a sequential order
    // Of the send_at values, regardless if the email generation fails in the loop
    let sendAtIndex = 0;
    const emailGenerationResults = [];
    const contactChunks = splitIntoChunks(contacts, 10);
    for (const contactChunk of contactChunks) {
        const contactEmailGenerationResults = await Promise.allSettled(
            contactChunk.map(async (contact) => {
                let campaignVideo: CampaignVideoRow | null = null;
                if (isVideoCampaign(campaign)) {
                    const campaignVideoRow = await getCampaignVideo(
                        campaign.id,
                        contact.id,
                    );
                    if (!campaignVideoRow) {
                        log.info("No campaign video found yet", {
                            campaignId: campaign.id,
                            contactId: contact.id,
                        });
                        return false;
                    }
                    if (
                        campaignVideoRow.video_status === "SUCCESS" ||
                        campaignVideoRow.video_status === "ERROR"
                    ) {
                        campaignVideo = campaignVideoRow;
                    } else if (campaignVideoRow.video_status === "PROCESSING") {
                        log.debug("Video is still generating", {
                            campaignVideoId: campaignVideoRow.id,
                            campaignId: campaign.id,
                            contactId: contact.id,
                        });
                        return false;
                    }
                }

                const email = await generateEmailForContact(
                    campaign,
                    contact,
                    company,
                    sellerPersona,
                    companyDetail,
                    campaignVideo,
                    mailbox,
                    testPromptTracker,
                    enabledPromptIds,
                    promptsByType,
                    customDomain,
                    subscription,
                    log,
                );
                if (!email) {
                    log.warn("Email not generated", {
                        campaignId: campaign.id,
                        contactId: contact.id,
                    });
                    return false;
                }

                const isTriggeredCampaign =
                    campaign.type === campaignType.Values["Trigger-Based"];
                const isProcessingInitialEmail = email.sequence_number === 1;

                const shouldIgnoreSchedulingRules =
                    ignoreSchedulingRules ||
                    (isTriggeredCampaign && isProcessingInitialEmail);

                const nextSendTime = shouldIgnoreSchedulingRules
                    ? sendStartTime.add(6 * sendAtIndex++, "minute")
                    : calculateNextSendTime(sendAtIndex++, sendStartTime);

                const createdEmail = await insertEmail({
                    ...email,
                    send_at: nextSendTime.toISOString(),
                });

                const nextActionAt = getNextScheduledDateForCampaign(
                    campaign,
                    dayjs(nextSendTime)
                        .tz(config.campaigns.timezone)
                        .add(campaign.day_count_between_emails, "days"),
                )
                    .tz(config.campaigns.timezone)
                    .startOf("day")
                    .toISOString();
                await updateCampaignContact({
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    next_action_status: getNextActionStatus(
                        email.sequence_number,
                        campaign.email_count_per_lead,
                    ),
                    next_action_at: nextActionAt,
                });
                await insertEmailActivityEvent({
                    email_id: createdEmail.id,
                    payload: { send_at: createdEmail.send_at },
                    type: emailActivityEventType.Values.Schedule,
                    timestamp: dayjs().toISOString(),
                });

                return true;
            }),
        );

        emailGenerationResults.push(...contactEmailGenerationResults);
    }

    emailGenerationResults.forEach((result) => {
        if (result.status === "rejected") {
            log.error("Email generation failed", {
                error: result.reason,
            });
        }
    });

    log.info(
        `Created ${
            emailGenerationResults.filter(
                (result) =>
                    result.status === "fulfilled" && result.value === true,
            ).length
        }/${emailGenerationResults.length} emails`,
        {
            campaign_id: campaign.id,
            mailbox_id: mailbox.id,
        },
    );
}

async function generateEmailForContact(
    campaign: CampaignRow,
    contact: ExtendedContact,
    company: CampaignCompanyRow,
    sellerPersona: SellerPersonaRow,
    companyDetail: CompanyDetailRow,
    campaignVideo: CampaignVideoRow | null,
    mailbox: MailboxRow,
    testPromptTracker: TestPromptTracker,
    enabledPromptIds: Record<string, string[]> | undefined,
    promptsByType: Record<string, EmailPromptRow[]>,
    customDomain: CustomDomainRow | null,
    subscription: SubscriptionRow,
    log = logger,
): Promise<(EmailInsert & { sequence_number: number }) | null> {
    const now = dayjs().utc();
    if (
        !contact.campaign_contact.next_action_status ||
        !contact.campaign_contact.next_action_status.startsWith("send_email")
    ) {
        log.warn("No valid next action for contact", {
            email: contact.email,
            contactId: contact.id,
            campaignId: campaign.id,
            mailboxId: mailbox.id,
            nextActionStatus: contact.campaign_contact.next_action_status,
            nextActionAt: contact.campaign_contact.next_action_at,
            now,
        });

        return null;
    }

    if (!contact.email) {
        log.warn("No email found for contact", {
            contactId: contact.id,
            campaignId: campaign.id,
            mailboxId: mailbox.id,
        });
        return null;
    }

    // Determine the sequence number from next_action_status
    const sequenceNumber = getSequenceNumber(
        contact.campaign_contact.next_action_status,
    );

    // Get the prompt category based on sequence number
    const promptCategory = getPromptCategoryFromSequence(sequenceNumber);

    // Get the email prompt type based on sequence number
    const emailPromptType = getEmailPromptTypeFromSequence(sequenceNumber);

    let emailTestPrompts: EmailPromptRow[] = [];
    const availableByType =
        promptsByType[emailPromptType as unknown as string] || [];
    if (enabledPromptIds && enabledPromptIds[promptCategory]) {
        const idSet = new Set<string>(enabledPromptIds[promptCategory]);
        emailTestPrompts = availableByType.filter((p) => idSet.has(p.id));
        log.debug(
            `Using ${emailTestPrompts.length} prompts for category ${promptCategory}`,
            {
                sequenceNumber,
                promptCategory,
                emailPromptType,
                promptCount: emailTestPrompts.length,
            },
        );
    } else {
        emailTestPrompts = availableByType;
        log.debug(`Using prompts of type ${promptCategory} or default`, {
            sequenceNumber,
            promptCategory,
            emailPromptType,
            promptCount: emailTestPrompts.length,
        });
    }
    if (emailTestPrompts.length === 0) {
        emailTestPrompts = availableByType;
        log.debug(`Falling back to default prompts`, {
            sequenceNumber,
            promptCategory,
            emailPromptType,
            promptCount: emailTestPrompts.length,
        });
    }

    const nextEmailTestPrompt = contact.campaign_contact.buyer_persona
        ?.persona_name
        ? await getNextEmailTestPrompt(
              campaign,
              emailTestPrompts,
              contact.campaign_contact.buyer_persona.persona_name,
              testPromptTracker,
              emailPromptType,
              log,
          )
        : emailTestPrompts[Math.floor(Math.random() * emailTestPrompts.length)];

    const generateEmailOptions = getGenerateEmailOptions(
        campaign,
        contact,
        company,
        sellerPersona,
        companyDetail,
        nextEmailTestPrompt,
        sequenceNumber,
        mailbox,
        campaignVideo,
        log,
    );

    const hasEnoughCredits = await checkHasSufficientCredits(subscription, {
        creditType: CreditType.AiResearchCredits,
        amount: 2 / 3,
        campaignId: campaign.id,
    });

    if (!hasEnoughCredits) {
        log.warn("Insufficient credits for email generation", {
            subscriptionId: subscription.id,
            campaignId: campaign.id,
        });
        throw new Error("Insufficient credits for email generation");
    }

    const email = await generateEmail(
        generateEmailOptions,
        0.3, // Default temperature
        campaign.deep_research_enabled &&
            nextEmailTestPrompt?.index % 2 != 0,
    );

    const modifiedEmail = await modifyEmail(
        {
            ctaText:
                campaign.offer[sequenceNumber - 1].cta_text || undefined,
            ctaUrl: campaign.offer[sequenceNumber - 1].cta_url || undefined,
            signatureHtml: campaign.type.toLowerCase().includes("linkedin")
                ? ""
                : sellerPersona.signature_html,
            signatureText: campaign.type.toLowerCase().includes("linkedin")
                ? ""
                : sellerPersona.signature_text,
            companyAddress: campaign.type.toLowerCase().includes("linkedin")
                ? ""
                : (companyDetail?.company_address ?? ""),
            campaignGifVideoUrl: campaignVideo?.gif_url || undefined,
            campaignPitchVideoUrl: campaignVideo?.video_url || undefined,
            isVideoEnabledForEmail: Boolean(
                campaign.add_video_to_emails?.[sequenceNumber - 1],
            ),
            campaignVideoId: campaignVideo?.id || undefined,
            embedImageUrl:
                campaign.offer[sequenceNumber - 1].embed_image_url ||
                undefined,
            unsubscribeType: campaign.unsubscribe_type,
            campaignId: campaign.id,
            recipientEmail: contact.email,
            customDomain,
            customSignature: campaign.custom_signature,
        },
        email,
    );

    // Deduct credits strictly AFTER verified successful generation
    await deductCredits(subscription, {
        creditType: CreditType.AiResearchCredits,
        amount: 2 / 3,
        description: "Email generation",
        campaignId: campaign.id,
    });
    let has_attachments = false;
    let references = null;

    const campaignOffer = campaign.offer[sequenceNumber - 1];
    if (campaignOffer.attach_file_url) {
        ({ has_attachments, references } = handleAttachFile(
            campaignOffer.attach_file_url!,
        ));
    }

    return {
        contact_id: contact.id,
        campaign_id: campaign.id,
        workspace_id: campaign.workspace_id,
        mailbox_id: mailbox.id,
        status: emailStatus.Values.Scheduled,
        sentiments: [emailSentiment.Values.Scheduled],
        from_email: mailbox.email,
        to_email: [contact.email],
        seller_persona_id: sellerPersona.id,
        sequence_number: getSequenceNumber(
            contact.campaign_contact.next_action_status,
        ),
        body_text: modifiedEmail.body_text,
        body_html: modifiedEmail.body_html,
        subject: modifiedEmail.subject,
        subject_test_prompt_id: nextEmailTestPrompt.id,
        body_test_prompt_id: nextEmailTestPrompt.id,
        buyer_persona_name:
            contact.campaign_contact.buyer_persona?.persona_name,
        has_attachments: has_attachments || false,
        references: references || null,
    };
}

/**
 * Returns a randomly selected test prompt from those with the minimum usage count
 */
function getRandomLeastUsedTestPrompt(
    emailTestPrompts: EmailPromptRow[],
    personaJobTitle: string,
    testPromptTracker: TestPromptTracker,
): EmailPromptRow {
    const promptsWithCounts = emailTestPrompts.map((prompt) => {
        const usageCount = testPromptTracker[personaJobTitle]?.[prompt.id] || 0;
        return { prompt, usageCount };
    });

    const minUsageCount = Math.min(
        ...promptsWithCounts.map((p) => p.usageCount),
    );

    const leastUsedPrompts = promptsWithCounts.filter(
        (p) => p.usageCount === minUsageCount,
    );

    const randomIndex = Math.floor(Math.random() * leastUsedPrompts.length);
    const selectedItem = leastUsedPrompts[randomIndex];
    if (!selectedItem) {
        return emailTestPrompts[0];
    }
    return selectedItem.prompt;
}

async function getNextEmailTestPrompt(
    campaign: CampaignRow,
    emailTestPrompts: EmailPromptRow[],
    buyerPersonaName: string,
    testPromptTracker: TestPromptTracker,
    emailPromptType: string,
    log = logger,
) {
    try {
        log.debug("Getting email test prompt for persona", {
            personaJobTitle: buyerPersonaName,
            availablePrompts: emailTestPrompts.length,
        });
        const firstSentEmail = await pg
            .from("emails")
            .select("sent_at")
            .where("campaign_id", "=", campaign.id)
            .orderBy("sent_at", "asc")
            .limit(1);

        const daysSinceFirstEmail =
            firstSentEmail[0] && firstSentEmail[0].sent_at
                ? dayjs().diff(dayjs(firstSentEmail[0].sent_at), "day")
                : 0;

        // If the campaign just started, don't use the test prompts that were used
        // Instead, find prompts with the minimum usage count and use a random one
        if (daysSinceFirstEmail <= 2) {
            const nextEmailTestPrompt = getRandomLeastUsedTestPrompt(
                emailTestPrompts,
                buyerPersonaName,
                testPromptTracker,
            );

            if (!testPromptTracker[buyerPersonaName]) {
                testPromptTracker[buyerPersonaName] = {};
            }
            testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] =
                (testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] ||
                    0) + 1;

            return nextEmailTestPrompt;
        }

        // For every 2 days, half the amount of email test prompts until there are only 2 left
        const limit = Math.max(
            2,
            Math.floor(20 / 2 ** Math.floor(daysSinceFirstEmail / 2)),
        );

        const data: {
            body_test_prompt_id: string;
            open_rate: number;
        }[] = await pg
            .from("emails")
            .select(
                "body_test_prompt_id",
                pg.raw(
                    "COUNT(*) FILTER (WHERE sentiments @> '{\"Opened\"}')::float / COUNT(*) FILTER (WHERE sentiments @> '{\"Sent\"}') AS open_rate",
                ) as unknown as string,
            )
            .innerJoin(
                "email_test_prompts",
                "emails.body_test_prompt_id",
                "email_test_prompts.id",
            )
            .where("buyer_persona_name", "=", buyerPersonaName)
            .where("emails.campaign_id", "=", campaign.id)
            .where("email_test_prompts.email_prompt_type", "=", emailPromptType)
            .groupBy("body_test_prompt_id")
            // Ensure there are 'Sent' emails to avoid division by zero
            .having(
                pg.raw(
                    "COUNT(*) FILTER (WHERE sentiments @> '{\"Sent\"}') > 0",
                ),
            )
            .orderBy("open_rate", "desc")
            .orderBy("body_test_prompt_id", "asc");

        if (data.length === 0) {
            const nextEmailTestPrompt = getRandomLeastUsedTestPrompt(
                emailTestPrompts,
                buyerPersonaName,
                testPromptTracker,
            );

            if (!testPromptTracker[buyerPersonaName]) {
                testPromptTracker[buyerPersonaName] = {};
            }
            testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] =
                (testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] ||
                    0) + 1;

            return nextEmailTestPrompt;
        }

        const availablePromptIds = emailTestPrompts.map((p) => p.id);
        const filteredData = data.filter((item) =>
            availablePromptIds.includes(item.body_test_prompt_id),
        );
        const highPerformingPromptIds = filteredData
            .slice(0, limit)
            .map((item) => item.body_test_prompt_id);
        const highPerformingPrompts = emailTestPrompts.filter((prompt) =>
            highPerformingPromptIds.includes(prompt.id),
        );

        const nextEmailTestPrompt = getRandomLeastUsedTestPrompt(
            highPerformingPrompts,
            buyerPersonaName,
            testPromptTracker,
        );

        if (!testPromptTracker[buyerPersonaName]) {
            testPromptTracker[buyerPersonaName] = {};
        }
        testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] =
            (testPromptTracker[buyerPersonaName][nextEmailTestPrompt.id] || 0) +
            1;

        return nextEmailTestPrompt;
    } catch (error) {
        log.error("Error fetching email test prompts", {
            error,
            campaignId: campaign.id,
            personaJobTitle: buyerPersonaName,
        });

        throw error;
    }
}

function getGenerateEmailOptions(
    campaign: CampaignRow,
    contact: ExtendedContact,
    company: CampaignCompanyRow,
    sellerPersona: SellerPersonaRow,
    companyDetail: CompanyDetailRow,
    emailTestPrompt: EmailPromptRow,
    sequenceNumber: number,
    mailbox: MailboxRow,
    campaignVideo: CampaignVideoRow | null,
    log = logger,
): GenerateEmailOptions {
    const isFreeFormCampaign = !!campaign.freeform_context_description;

    const { buyer_persona } = contact.campaign_contact;
    const campaignOffer =
        campaign.offer[isFreeFormCampaign ? 0 : sequenceNumber - 1];

    if (!buyer_persona) {
        log.error("No buyer persona found", { contactId: contact.id });

        throw new Error("No buyer persona found");
    }

    // Map sequenceNumber to email prompt type for body prompt customization
    const emailPromptType = getEmailPromptTypeFromSequence(sequenceNumber);

    const subjectPrompt = getCustomSubjectPrompt(
        emailTestPrompt.subject_prompt || "",
        emailPromptType,
        campaign,
        campaignOffer,
        emailTestPrompt.prompt_type,
        emailTestPrompt.freeform_subject_prompt,
    );

    const bodyPrompt = getCustomBodyPrompt(
        emailTestPrompt.body_prompt || "",
        emailPromptType,
        campaign,
        campaignOffer,
        emailTestPrompt.prompt_type,
        emailTestPrompt.freeform_body_prompt,
    );

    return {
        campaign_type: campaign.type,
        channel_type: ChannelType.EMAIL,
        buyer_persona,
        company: {
            ...company,
            campaign_offer: {
                ...campaignOffer,
                offer: campaignOffer.details,
            },
        },
        companyDetail,
        lead: contact,
        seller_persona: sellerPersona,
        subject_prompt: subjectPrompt,
        body_prompt: bodyPrompt,
        add_cta: campaignOffer.cta_url !== null,
        has_personalized_video: Boolean(
            campaignVideo?.gif_url &&
                campaignVideo?.video_url &&
                campaign?.add_video_to_emails?.[sequenceNumber - 1],
        ),
        email_number: sequenceNumber,
        recipient_traits: isFreeFormCampaign
            ? {
                  challenges: [],
                  solutions: [],
                  tantalizing_offers: [],
              }
            : {
                  challenges: buyer_persona.challenges,
                  solutions: buyer_persona.solutions,
                  tantalizing_offers: buyer_persona.tantalizing_offers,
              },
        use_literal_template: emailTestPrompt.use_literal_template ?? false,
    } satisfies GenerateEmailOptions;
}

function getSequenceNumber(nextActionStatus: string, log = logger) {
    switch (nextActionStatus) {
        case contactNextAction.Values.send_email_1:
            return 1;
        case contactNextAction.Values.send_email_2:
            return 2;
        case contactNextAction.Values.send_email_3:
            return 3;
        case contactNextAction.Values.send_email_4:
            return 4;
        default:
            log.warn(`Unexpected next_action_status: ${nextActionStatus}`);
            return 0;
    }
}

/**
 * Get the number of free spots in a time frame for mailboxes
 *
 * @param mailboxes - The mailboxes to get stats for
 * @param startTime - The start time of the time frame
 * @param endTime - The end time of the time frame
 * @returns A map of mailbox ids to the number of free spots
 */
export async function getMailboxStats(
    mailboxes: MailboxRow[],
    maxEmailsPerMailboxPerDay: number,
    maxEmailsPerDomainPerDay: number,
    startTime = dayjs().tz(config.campaigns.timezone).startOf("day").toISOString(),
    endTime = dayjs().tz(config.campaigns.timezone).endOf("day").toISOString(),
    log = logger,
): Promise<Record<string, number>> {
    const workspaceId = mailboxes[0].workspace_id;
    const mailboxIds = mailboxes.map((m) => m.id);
    const { data: emails, error } = await supabase
        .from("emails")
        .select("mailbox_id")
        .in("mailbox_id", mailboxIds)
        .neq("from_email", config.common.REACHPILOT_CONTACT_EMAIL)
        .or(
            [
                `and(status.in.(Sent,Bounced),sent_at.gte.${startTime},sent_at.lte.${endTime})`,
                `and(status.in.(Scheduled,Failed),send_at.gte.${startTime},send_at.lte.${endTime})`,
            ].join(","),
        );

    if (error) {
        log.error("Error fetching stats for mailboxes", {
            error,
            mailboxIds,
        });

        return {};
    }

    const mailboxStats = calculateMailboxStats(
        mailboxes,
        emails || [],
        maxEmailsPerMailboxPerDay,
        maxEmailsPerDomainPerDay,
    );

    log.debug(`Final mailbox stats for ${startTime} - ${endTime}`, {
        mailboxStats,
        workspaceId,
    });

    return mailboxStats;
}

/**
 * Takes into account the ramp-up of a campaign
 * Based on the amount of days between now and when the campaign started it returns
 * A percentage of the max emails per mailbox per day, the earlier the campaign the
 * lower the limit for the amount of emails to send is
 */
export function getDynamicCampaignEmailLimit(
    campaign: CampaignRow,
    maxEmailsPerMailboxPerDay: number,
): number {
    if (!campaign.enable_email_ramp_up) {
        return maxEmailsPerMailboxPerDay;
    }

    const percentages = [0.066, 0.166, 0.333, 0.5, 1.0]; // 2/30, 5/30, 10/30, 15/30, 30/30
    const daysPerStage = 3;

    if (!campaign.started_at) {
        return Math.max(
            1,
            Math.ceil(maxEmailsPerMailboxPerDay * percentages[0]),
        );
    }

    const daysSinceStart = dayjs()
        .tz(config.campaigns.timezone)
        .startOf("day")
        .diff(
            dayjs(campaign.started_at).tz(config.campaigns.timezone).startOf("day"),
            "day",
        );
    const stageIndex = Math.floor(daysSinceStart / daysPerStage);
    const currentPercentage =
        percentages[Math.min(stageIndex, percentages.length - 1)];

    return Math.max(
        1,
        Math.ceil(maxEmailsPerMailboxPerDay * currentPercentage),
    );
}

function getMailboxesFromSellerPersonas(
    sellerPersonas: (SellerPersonaRow & { mailboxes: MailboxRow[] })[],
): MailboxRow[] {
    const map = new Map<string, MailboxRow>();
    for (const sp of sellerPersonas) {
        for (const m of sp.mailboxes) {
            if (!map.has(m.id)) {
                map.set(m.id, m);
            }
        }
    }
    return Array.from(map.values());
}

function getNextActionStatus(
    sequenceNumber: number,
    campaignEmailsPerLead: number,
): ContactNextAction {
    if (sequenceNumber + 1 > campaignEmailsPerLead) {
        return contactNextAction.Values.completed;
    }

    switch (sequenceNumber) {
        case 1:
            return contactNextAction.Values.send_email_2;
        case 2:
            return contactNextAction.Values.send_email_3;
        case 3:
            return contactNextAction.Values.send_email_4;
        case 4:
            return contactNextAction.Values.completed;
        default:
            return contactNextAction.Values.completed;
    }
}

function handleAttachFile(fileAttachmentUrl: string) {
    const filename = fileAttachmentUrl.split("/").pop() || "attachment";

    const references = JSON.stringify({
        filename,
        path: fileAttachmentUrl,
        contentType: getContentType(fileAttachmentUrl),
    });

    return {
        has_attachments: true,
        references,
    };
}

function getContentType(fileUrl: string): string {
    const extension = fileUrl.split(".").pop()?.toLowerCase();
    switch (extension) {
        case "pdf":
            return "application/pdf";
        case "doc":
            return "application/msword";
        case "docx":
            return "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
        case "xls":
            return "application/vnd.ms-excel";
        case "xlsx":
            return "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
        case "ppt":
            return "application/vnd.ms-powerpoint";
        case "pptx":
            return "application/vnd.openxmlformats-officedocument.presentationml.presentation";
        case "jpg":
        case "jpeg":
            return "image/jpeg";
        case "png":
            return "image/png";
        case "gif":
            return "image/gif";
        default:
            return "application/octet-stream";
    }
}

/**
 * Converts a sequence number to the corresponding prompt category
 */
function getPromptCategoryFromSequence(sequenceNumber: number): string {
    switch (sequenceNumber) {
        case 1:
            return "initial_email";
        case 2:
            return "first_follow_up";
        case 3:
            return "second_follow_up";
        case 4:
            return "good_bye_email";
        default:
            return "initial_email";
    }
}

/**
 * Converts a sequence number to the corresponding email prompt type
 */
function getEmailPromptTypeFromSequence(sequenceNumber: number): string {
    return `send_email_${sequenceNumber}`;
}

import { enrichContacts } from "@/components/campaign/contacts";
import {
    filterUnavailableContactsV2,
    filterContactsBasedOnEmailDomainFiltersV2,
} from "@/components/launcher/database";
import { JobTypes } from "@/models/jobs";
import {
    getCampaignMailboxes,
    getEnrichableContacts,
    updateCampaignContacts,
    ExtendedContact,
    getOrCreateWorkspaceSetting,
} from "@/tasks/base.task";
import {
    getMailboxStats,
    getDynamicCampaignEmailLimit,
} from "@/tasks/generateEmails/controller";
import { getEmailAndDomainInclusivity } from "@/utils/campaign";
import dayjs from "@/utils/dayjs";
import logger from "@/utils/log";
import {
    CampaignRow,
    CampaignContactUpdate,
    contactNextAction,
    campaignType,
} from "@reachpilot-ai/db";
import { supabase } from "@/services/supabase";
import { addJob } from "@/workers";
import {
    getAvailableEmailSpotsTodayForCampaign,
    getCountOfEnrichableContacts,
    getIsCampaignScheduledForToday,
} from "@/tasks/scheduleCampaignProcessing/controller";

function hasSufficientData(contact: ExtendedContact): boolean {
    return !!(
        contact.email &&
        contact.email !== "email_not_unlocked@domain.com" &&
        contact.first_name &&
        contact.last_name
    );
}

function hasComprehensiveCSVData(contact: ExtendedContact): boolean {
    return !!(
        contact.email &&
        contact.email !== "email_not_unlocked@domain.com" &&
        contact.first_name &&
        contact.last_name &&
        contact.company_name &&
        contact.title
    );
}

export async function enrichLeadsForCampaign(
    campaign: CampaignRow,
    log = logger,
) {
    log = log.child({
        campaignId: campaign.id,
    });

    const isCampaignScheduledForToday =
        await getIsCampaignScheduledForToday(campaign);
    if (!isCampaignScheduledForToday) {
        log.info("Today is not a scheduled day for the campaign");
        return;
    }

    const countOfAvailableEmails =
        await getAvailableEmailSpotsTodayForCampaign(campaign);
    const countOfEnrichableContacts = await getCountOfEnrichableContacts(
        campaign,
        countOfAvailableEmails,
        log,
    );

    if (countOfEnrichableContacts <= 0) {
        log.info(
            "No space today left in mailboxes or there are enough leads for today or no email credits left or no enrich leads credits left. Skipping the enrichment process.",
        );
        return;
    }

    log.info("Enriching leads for campaign", {
        count: countOfEnrichableContacts,
    });

    let contacts = await getEnrichableContacts(
        campaign,
        countOfEnrichableContacts,
    );

    log.info(`Got ${contacts.length} enrichable campaign contacts`, {
        contactIds: contacts.map((c) => c.id),
    });

    // Check if this campaign is using CSV leads (any campaign type can use CSV)
    const isUsingCSVLeads =
        campaign.lead_info?.include?.emailList?.type === "CSV";

    // For campaigns using existing leads (Event campaigns or any campaign with CSV/CRM data),
    // check if leads have sufficient data before calling Apollo
    // Note: ABM campaigns with "Existing" lead_info.type still generate new leads, so exclude them
    const isUsingExistingLeads =
        (campaign.lead_info?.type === "Existing" &&
            campaign.type !== campaignType.Values.ABM) ||
        campaign.type === campaignType.Values.Event ||
        isUsingCSVLeads;

    if (isUsingExistingLeads) {
        // For CSV campaigns, use more comprehensive data check since CSV typically has complete data
        // For other existing lead sources, use basic check
        const dataCheckFunction = isUsingCSVLeads
            ? hasComprehensiveCSVData
            : hasSufficientData;

        const contactsWithSufficientData = contacts.filter(dataCheckFunction);
        const contactsNeedingEnrichment = contacts.filter(
            (contact) => !dataCheckFunction(contact),
        );

        log.info(
            `Found ${contactsWithSufficientData.length} contacts with sufficient data, ${contactsNeedingEnrichment.length} contacts needing enrichment`,
            {
                campaignType: campaign.type,
                isUsingExistingLeads,
                isUsingCSVLeads,
                leadInfoType: campaign.lead_info?.type,
                dataCheckType: isUsingCSVLeads ? "comprehensive" : "basic",
            },
        );

        // Process contacts with sufficient data directly
        const campaignContactsWithData =
            contactsWithSufficientData.map<CampaignContactUpdate>(
                (contact) => ({
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    next_action_status: contactNextAction.Values.send_email_1,
                    next_action_at: dayjs().toISOString(),
                }),
            );

        // Update contacts with sufficient data
        if (campaignContactsWithData.length > 0) {
            await updateCampaignContacts(campaignContactsWithData);
        }

        // If all contacts have sufficient data, we're done
        if (contactsNeedingEnrichment.length === 0) {
            if (isUsingCSVLeads) {
                log.info(
                    "All CSV contacts have comprehensive data (email, name, company, job title), skipping Apollo enrichment entirely",
                );
            } else {
                log.info(
                    "All existing leads have sufficient data, skipping Apollo enrichment",
                );
            }
            return;
        }

        // Continue with enrichment for contacts that need it
        contacts = contactsNeedingEnrichment;
    }
    const enrichedContacts = await enrichContacts(
        contacts.map((contact) => ({
            id: contact.id,
            apollo_id: contact.apollo_id || undefined,
            email:
                contact.email &&
                contact.email !== "email_not_unlocked@domain.com"
                    ? contact.email
                    : undefined,
            first_name: contact.first_name || undefined,
            last_name: contact.last_name || undefined,
            linkedin_url: contact.linkedin_url || undefined,
            company_name: contact.company_name || undefined,
            name: contact.name || undefined,
            organization: contact.organization || undefined,
        })),
        campaign.id,
    );

    log.debug(`Enriched ${enrichedContacts.length} contacts`, {
        contacts: enrichedContacts.map((c) => ({
            id: c.id,
            linkedin_url: c.linkedin_url,
            email: c.email,
        })),
    });

    const contactsWithCampaignContact = contacts.map((contact) => {
        const enrichedContact = enrichedContacts.find(
            (c) => c.id === contact.id,
        );
        if (!enrichedContact) {
            return contact;
        }

        return {
            ...contact,
            ...enrichedContact,
        };
    });

    const filteredContacts = await processContacts(
        campaign,
        contactsWithCampaignContact,
    );

    log.info(
        `Filtered and kept ${filteredContacts.length}/${contacts.length} contacts`,
    );

    const campaignContacts = filteredContacts.map<CampaignContactUpdate>(
        (contact) => {
            if (!contact.enriched_at) {
                return {
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    next_action_at: null,
                    next_action_status:
                        contactNextAction.Values.unable_to_enrich,
                    error: "No data found",
                };
            }
            if (
                !contact.email ||
                contact.email === "email_not_unlocked@domain.com"
            ) {
                return {
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    next_action_status: contactNextAction.Values.error,
                    next_action_at: null,
                    error: "No email found",
                };
            }

            if (contact.do_not_send_reason) {
                return {
                    contact_id: contact.id,
                    campaign_id: campaign.id,
                    workspace_id: campaign.workspace_id,
                    next_action_status: contactNextAction.Values.error,
                    next_action_at: null,
                    error: "Risky email",
                };
            }

            return {
                contact_id: contact.id,
                campaign_id: campaign.id,
                workspace_id: campaign.workspace_id,
                next_action_status: contactNextAction.Values.send_email_1,
                next_action_at: dayjs().toISOString(),
            };
        },
    );

    // Get contacts that have been filtered out (unavailable, excluded domains, etc.)
    // And mark them as unfit
    const unfitContacts = enrichedContacts.filter(
        (contact) => !filteredContacts.some((c) => contact.id === c.id),
    );
    campaignContacts.push(
        ...unfitContacts.map((contact) => ({
            contact_id: contact.id,
            campaign_id: campaign.id,
            workspace_id: campaign.workspace_id,
            next_action_status: contactNextAction.Values.not_fit,
        })),
    );

    await updateCampaignContacts(campaignContacts);
    log.info(`Updated ${campaignContacts.length} campaign contacts`);
}

/**
 * Get the number of contacts that can be enriched today
 * This takes into account the number of contacts that are ready to have emails sent today
 * And the number of free spots in all mailboxes
 */
export async function getDailyLeadLimit(campaign: CampaignRow, log = logger) {
    const mailboxes = await getCampaignMailboxes(campaign.id);
    if (mailboxes.length === 0) {
        log.info("No connected mailboxes found");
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
    );

    // Number of contacts to be enriched (free spots in all mailboxes)
    const countOfAvailableEmails = Object.values(mailboxStats).reduce(
        (acc, countOfFreeSpotsInMailbox) => acc + countOfFreeSpotsInMailbox,
        0,
    );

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

    const missingContacts = campaign.lead_count - numberOfEmailedContacts;
    const availableEmailSpotsToday =
        countOfAvailableEmails - numberOfContactsScheduledForSendingToday;

    return Math.min(missingContacts, availableEmailSpotsToday);
}

/**
 * Filter taken/unsubscribed/bounced contacts
 * Filter contacts based on email/domain
 */
async function processContacts(
    campaign: CampaignRow,
    contacts: ExtendedContact[],
    log = logger,
): Promise<ExtendedContact[]> {
    log.info("Starting contact processing", {
        campaignId: campaign.id,
        initialContactCount: contacts.length,
    });

    const unavailableFiltered = await filterUnavailableContactsV2(
        campaign,
        contacts,
    );
    log.info("Filtered unavailable contacts", {
        campaignId: campaign.id,
        initialCount: contacts.length,
        filteredCount: unavailableFiltered.length,
    });

    const emailAndDomainFilters = await getEmailAndDomainInclusivity(
        campaign.lead_info,
        campaign.workspace_id,
    );
    const domainFiltered = filterContactsBasedOnEmailDomainFiltersV2(
        unavailableFiltered,
        emailAndDomainFilters,
    );
    log.info("Filtered contacts based on email/domain", {
        campaignId: campaign.id,
        initialCount: unavailableFiltered.length,
        filteredCount: domainFiltered.length,
    });

    return domainFiltered;
}

export async function scheduleEmailGenerationTask(campaign: CampaignRow) {
    // Invoke the job to enrich leads, only 50 leads per mailbox get enriched per day
    return addJob(
        JobTypes.GenerateCampaignEmails,
        { campaignId: campaign.id },
        {
            maxAttempts: 5,
        },
    );
}

export async function scheduleVideoGenerationTask(campaign: CampaignRow) {
    return addJob(
        JobTypes.SubmitVideoBatchJob,
        { campaignId: campaign.id },
        {
            maxAttempts: 5,
        },
    );
}

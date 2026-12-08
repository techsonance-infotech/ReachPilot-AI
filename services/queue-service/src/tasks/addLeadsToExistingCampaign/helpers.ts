import { CampaignRow, contactNextAction, ContactRow } from "@reachpilot-ai/db";
import {
    getImportedContacts,
    insertCampaignContacts,
    getCampaignContactsForCampaign,
} from "@/components/launcher/database";
import {
    insertContacts,
    getExcludedLeads,
} from "@/tasks/generateCampaignLeads/database";
import dayjs from "@/utils/dayjs";
import logger from "@/utils/log";
import { getAllImportedDomains } from "@/components/subscriptions/database";

export async function processCsvContactsForExistingCampaign(
    listId: string,
    campaign: CampaignRow,
    log = logger,
): Promise<number> {
    log.info("Processing CSV contacts for existing campaign", {
        listId,
        campaignId: campaign.id,
    });

    // Get existing campaign contacts to avoid duplicates
    await getCampaignContactsForCampaign(campaign.id, log);

    // Get imported contacts from the new list
    const importedContacts = await getImportedContacts(
        listId,
        campaign.workspace_id,
        log,
    );

    if (importedContacts.length === 0) {
        log.info("No contacts found in the imported list", { listId });
        return 0;
    }

    // Get existing emails to exclude duplicates
    const emailsToExclude = await getExcludedLeads(campaign, log);

    // Filter out contacts that already exist in the campaign or should be excluded
    const newContacts = importedContacts.filter((contact) => {
        return contact.email && !emailsToExclude.includes(contact.email);
    });

    if (newContacts.length === 0) {
        log.info("No new unique contacts to add", {
            listId,
            campaignId: campaign.id,
        });
        return 0;
    }

    // Insert contacts into the database using the available properties
    const contactsToInsert = newContacts.map((contact) => ({
        id: contact.id,
        first_name: contact.first_name,
        last_name: contact.last_name,
        name: contact.name,
        email: contact.email,
        job_title: contact.job_title,
        company_name: contact.company_name,
        linkedin_url: contact.linkedin_url,
        country: contact.country,
        enriched_at: dayjs().toISOString(),
    }));

    const contacts = await insertContacts(contactsToInsert);

    // Create campaign contacts
    const campaignContacts = contacts.map((contact: ContactRow) => ({
        contact_id: contact.id,
        campaign_id: campaign.id,
        workspace_id: campaign.workspace_id,
        buyer_persona: null, // Will be enriched later
        next_action_status: contactNextAction.Values.enrich_contact,
        next_action_at: dayjs().toISOString(),
    }));

    // Insert campaign contacts
    await insertCampaignContacts(campaignContacts);

    log.info("Successfully processed CSV contacts for existing campaign", {
        campaignId: campaign.id,
        newContactsAdded: contacts.length,
        listId,
    });

    return contacts.length;
}

export async function processABMContactsForExistingCampaign(
    domainListId: string,
    campaign: CampaignRow,
    excludeDomainListId?: string,
    log = logger,
): Promise<number> {
    log.info("Processing ABM contacts for existing campaign", {
        domainListId,
        campaignId: campaign.id,
        excludeDomainListId,
    });

    // Get domain lists
    const pagination = { page: 0, page_size: 1000 };
    const domainsToInclude = (
        await getAllImportedDomains(
            campaign.workspace_id,
            domainListId,
            pagination,
        )
    ).importedDomains;

    let domainsToExclude: { name: string }[] = [];
    if (excludeDomainListId) {
        domainsToExclude = (
            await getAllImportedDomains(
                campaign.workspace_id,
                excludeDomainListId,
                pagination,
            )
        ).importedDomains;
    }

    // Filter domains
    const filteredDomains = domainsToInclude.filter((domain) => {
        if (domainsToExclude.length === 0) {
            return true;
        }
        return !domainsToExclude.some(
            (excludedDomain) => excludedDomain.name === domain.name,
        );
    });

    if (filteredDomains.length === 0) {
        log.info("No domains to process for ABM campaign", {
            domainListId,
            campaignId: campaign.id,
        });
        return 0;
    }

    // Get campaign company info for Apollo search
    // Note: This is a simplified version - you may need to get the campaign company separately
    log.info("Processing ABM domains for campaign", {
        campaignId: campaign.id,
        domainsCount: filteredDomains.length,
    });

    // For now, we'll skip Apollo integration and return empty array
    // TODO: Implement proper Apollo integration for ABM campaigns
    log.info("ABM domain processing not fully implemented yet", {
        campaignId: campaign.id,
        domainsCount: filteredDomains.length,
    });

    const newContacts: ContactRow[] = [];

    if (newContacts.length === 0) {
        log.info("No new contacts found via Apollo for ABM domains", {
            domainListId,
            campaignId: campaign.id,
        });
        return 0;
    }

    // Create campaign contacts for the new leads
    const campaignContacts = newContacts.map((contact: ContactRow) => ({
        contact_id: contact.id,
        campaign_id: campaign.id,
        workspace_id: campaign.workspace_id,
        buyer_persona: null, // Will be set during enrichment
        next_action_status: contactNextAction.Values.enrich_contact,
        next_action_at: dayjs().toISOString(),
    }));

    // Insert campaign contacts
    await insertCampaignContacts(campaignContacts);

    log.info("Successfully processed ABM contacts for existing campaign", {
        campaignId: campaign.id,
        newContactsAdded: newContacts.length,
        domainListId,
    });

    return newContacts.length;
}

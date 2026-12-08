import { supabase } from "@/services/supabase";
import pg from "@/services/db";
import dayjs from "@/utils/dayjs";
import config from "@/config";
import logger from "@/utils/log";
import {
    CampaignRow,
    ContactInsert,
    contactNextAction,
    ContactRow,
    CampaignOrganizationInsert,
    CampaignOrganizationRow,
    SuppressionSettingsRow,
    StopSequenceForLeadsRow,
} from "@reachpilot-ai/db";

export async function getExcludedLeads(
    campaign: CampaignRow,
    log = logger,
): Promise<string[]> {
    const excludeLeadsFromCampaignIds =
        campaign.exclude_leads_from_campaign_ids ?? [];
    const { data: excludeEmails, error } = await supabase
        .from("emails")
        .select("to_email")
        .in("campaign_id", excludeLeadsFromCampaignIds)
        .in("status", ["Bounced", "Sent", "Cancelled"]);

    if (error) {
        log.error("Error fetching emails to exclude", {
            campaignId: campaign.id,
            error,
        });

        throw error;
    }

    return (
        excludeEmails
            .map((email) => email.to_email)
            .filter((email) => typeof email === "string") ?? []
    );
}

export async function insertContacts(contacts: ContactInsert[], log = logger) {
    if (contacts.length === 0) {
        return [] as ContactRow[];
    }
    const chunkSize = 100;
    const results: ContactRow[] = [];
    for (let i = 0; i < contacts.length; i += chunkSize) {
        const chunk = contacts.slice(i, i + chunkSize);
        const { data, error } = await supabase
            .from("contacts")
            .insert(chunk)
            .select("*");
        if (error) {
            log.error("Error inserting contacts", {
                contacts: chunk,
                error,
            });
            throw error;
        }
        results.push(...((data as ContactRow[]) ?? []));
    }
    return results;
}

/**
 * Valid campaign contacts are those that haven't unsubscribed and aren't bounced
 */
export async function getValidCampaignContacts(
    campaign: CampaignRow,
    log = logger,
) {
    const { data: contacts, error } = await supabase
        .from("contacts")
        .select("*, campaign_contacts!inner(buyer_persona, company_fit_score)")
        .eq("campaign_contacts.campaign_id", campaign.id)
        .neq(
            "campaign_contacts.next_action_status",
            contactNextAction.Values.not_fit,
        )
        .neq(
            "campaign_contacts.next_action_status",
            contactNextAction.Values.unable_to_enrich,
        )
        .is("do_not_send_reason", null)
        .is("unsubscribed_at", null);

    if (error) {
        log.error("Error fetching existing contacts", {
            campaignId: campaign.id,
            error,
        });
        throw error;
    }

    return contacts;
}

export async function getCampaignContacts(campaign: CampaignRow, log = logger) {
    const { data: contacts, error } = await supabase
        .from("contacts")
        .select("*, campaign_contacts!inner(buyer_persona, company_fit_score)")
        .eq("campaign_contacts.campaign_id", campaign.id);

    if (error) {
        log.error("Error fetching campaign contacts", {
            campaignId: campaign.id,
            error,
        });
        throw error;
    }

    return contacts;
}

/**
 * Get the number of contacts that can be enriched today
 * This takes into account the number of contacts that are ready to be enriched today
 * And the number of free spots in all mailboxes
 */
export async function getDailyLeadLimit(
    campaign: CampaignRow,
    countOfAvailableEmails: number,
    log = logger,
) {
    const endOfDay = dayjs()
        .tz(config.campaigns.timezone)
        .endOf("day")
        .toISOString();

    const { error, count } = await supabase
        .from("campaign_contacts")
        .select("*", { count: "exact" })
        .eq("campaign_id", campaign.id)
        .in("next_action_status", [
            contactNextAction.Values.enrich_contact,
            contactNextAction.Values.send_email_1,
            contactNextAction.Values.send_email_2,
            contactNextAction.Values.send_email_3,
            contactNextAction.Values.send_email_4,
        ])
        .lte("next_action_at", endOfDay);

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
                contactNextAction.Values.enrich_contact,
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

    const numberOfGeneratedContacts = existingContacts ?? 0;

    const missingContacts = campaign.lead_count - numberOfGeneratedContacts;

    // If countOfAvailableEmails is -1, it means no mailboxes are available (special flag)
    // In this case, we should still allow lead generation but limit it to the missing contacts
    const availableEmailSpotsToday =
        countOfAvailableEmails === -1
            ? missingContacts // Use missing contacts as the limit when no mailboxes are available
            : countOfAvailableEmails - numberOfContactsScheduledForSendingToday;

    return Math.min(missingContacts, availableEmailSpotsToday);
}

/**
 * Insert multiple organizations for a campaign
 */
export async function insertCampaignOrganizations(
    orgs: CampaignOrganizationInsert[],
) {
    const { data, error } = await supabase
        .from("campaign_organizations")
        .insert(orgs)
        .select("*");
    if (error) {
        throw error;
    }
    return data as CampaignOrganizationRow[];
}

/**
 * Get all organizations for a campaign
 */
export async function getOrganizationsByCampaignId(campaignId: string) {
    const { data, error } = await supabase
        .from("campaign_organizations")
        .select("*")
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: true });
    if (error) {
        throw error;
    }
    return data as CampaignOrganizationRow[];
}

/**
 * Get organizations for a campaign with pagination (offset, limit)
 */
export async function getOrganizationsByCampaignIdPaginated(
    campaignId: string,
    offset = 0,
    limit = 10,
    log = logger,
) {
    try {
        const data = await pg("campaign_organizations")
            .select("*")
            .where("campaign_id", campaignId)
            .orderBy("created_at", "asc")
            .offset(offset)
            .limit(limit);

        return data as CampaignOrganizationRow[];
    } catch (error) {
        log.error("Error fetching organizations by campaign id", {
            error,
            campaignId,
            offset,
            limit,
        });

        throw error;
    }
}

/**
 * Get count of organizations for a campaign
 */
export async function getOrganizationsCountByCampaignId(
    campaignId: string,
): Promise<number> {
    const { count, error } = await supabase
        .from("campaign_organizations")
        .select("*", { count: "exact" })
        .eq("campaign_id", campaignId);

    if (error) {
        throw error;
    }
    return count ?? 0;
}

/**
 * Get count and all organizations for a campaign
 * Returns both the count and all organization records
 */
export async function getOrganizationsDetailsByCampaignId(campaignId: string) {
    const { data, error } = await supabase
        .from("campaign_organizations")
        .select("*")
        .eq("campaign_id", campaignId)
        .order("created_at", { ascending: true });

    if (error) {
        throw error;
    }

    const { count: _count, error: countError } = await supabase
        .from("campaign_organizations")
        .select("*", { count: "exact" })
        .eq("campaign_id", campaignId);

    if (countError) {
        throw countError;
    }

    return data as CampaignOrganizationRow[];
}

export async function getSuppressionSetting(workspaceId: string, log = logger) {
    try {
        const suppressionSetting = await pg<SuppressionSettingsRow>(
            "suppression_settings",
        )
            .where("workspace_id", workspaceId)
            .first();

        return suppressionSetting;
    } catch (error) {
        log.error("Error fetching suppression settings", {
            error,
            workspaceId,
        });
        throw error;
    }
}

export async function getSuppressedLeads(campaignId: string, log = logger) {
    try {
        const suppressedLeads = await pg<StopSequenceForLeadsRow>(
            "stop_sequence_for_leads",
        )
            .where("campaign_id", campaignId)
            .select("email");

        return suppressedLeads;
    } catch (error) {
        log.error("Error fetching suppressed leads", {
            error,
            campaignId,
        });
        throw error;
    }
}

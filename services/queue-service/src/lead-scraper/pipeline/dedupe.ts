import { knex as dbTypes } from "@reachpilot-ai/db";
import pg from "@/services/db";

export function buildDedupeKey(params: {
    domain: string | null;
    email: string | null;
    lastName: string | null;
}): string | null {
    const domain = params.domain?.trim().toLowerCase() || null;
    const email = params.email?.trim().toLowerCase() || null;
    const lastName = params.lastName?.trim().toLowerCase() || null;

    if (domain && email) {
        return `de:${domain}:${email}`;
    }
    if (domain && lastName) {
        return `dl:${domain}:${lastName}`;
    }
    if (email) {
        return `em:${email}`;
    }
    return null;
}

export async function isDuplicateOrRecentlyContacted(params: {
    workspaceId: string;
    domain: string | null;
    email: string | null;
    lastName: string | null;
}): Promise<{ skip: boolean; reason: string | null }> {
    const { workspaceId, domain, email, lastName } = params;
    const normalizedDomain = domain?.trim().toLowerCase() || null;
    const normalizedEmail = email?.trim().toLowerCase() || null;
    const normalizedLastName = lastName?.trim().toLowerCase() || null;

    // 1. Check existing scraper_leads in same workspace
    if (normalizedDomain && normalizedEmail) {
        const existing = await pg<dbTypes.ScraperLeads>(
            dbTypes.Table.ScraperLeads,
        )
            .where("workspace_id", workspaceId)
            .whereRaw("lower(domain) = ?", [normalizedDomain])
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .first();

        if (existing) {
            return { skip: true, reason: "duplicate_domain_email" };
        }
    } else if (normalizedDomain && normalizedLastName) {
        const existing = await pg<dbTypes.ScraperLeads>(
            dbTypes.Table.ScraperLeads,
        )
            .where("workspace_id", workspaceId)
            .whereRaw("lower(domain) = ?", [normalizedDomain])
            .whereRaw("lower(last_name) = ?", [normalizedLastName])
            .first();

        if (existing) {
            return { skip: true, reason: "duplicate_domain_lastname" };
        }
    } else if (normalizedEmail) {
        const existing = await pg<dbTypes.ScraperLeads>(
            dbTypes.Table.ScraperLeads,
        )
            .where("workspace_id", workspaceId)
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .first();

        if (existing) {
            return { skip: true, reason: "duplicate_email" };
        }
    }

    // 2. 90-day contacted guard across scraper_leads and main contacts/campaign_contacts
    if (normalizedEmail) {
        const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000);

        const recentScraperContact = await pg<dbTypes.ScraperLeads>(
            dbTypes.Table.ScraperLeads,
        )
            .where("workspace_id", workspaceId)
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .andWhere("contacted_at", ">", ninetyDaysAgo)
            .first();

        if (recentScraperContact) {
            return { skip: true, reason: "contacted_within_90_days" };
        }

        const existingContact = await pg<dbTypes.Contacts>(
            dbTypes.Table.Contacts,
        )
            .whereRaw("lower(email) = ?", [normalizedEmail])
            .first();

        if (existingContact) {
            if (
                existingContact.unsubscribed_at ||
                existingContact.do_not_send_reason
            ) {
                return { skip: true, reason: "unsubscribed_or_suppressed" };
            }

            const recentCampaignTouch = await pg("campaign_contacts as cc")
                .join("campaigns as c", "c.id", "cc.campaign_id")
                .where("c.workspace_id", workspaceId)
                .andWhere("cc.contact_id", existingContact.id)
                .andWhere("cc.updated_at", ">", ninetyDaysAgo)
                .first();

            if (recentCampaignTouch) {
                return { skip: true, reason: "campaign_touched_within_90_days" };
            }
        }
    }

    return { skip: false, reason: null };
}

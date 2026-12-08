import { supabase } from "@/services/supabase";
import {
    CompanyDetailRow,
    emailStatus,
    mailboxStatus,
    customDomainStatus,
    CustomDomainRow,
} from "@reachpilot-ai/db";
import logger from "@/utils/log";

export async function getCompanyDetail(
    workspaceId: string,
    log = logger,
): Promise<CompanyDetailRow | null> {
    const { data, error } = await supabase
        .from("company_details")
        .select("*")
        .eq("workspace_id", workspaceId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching company details", {
            error: error,
            workspaceId,
        });

        throw error;
    }

    return data;
}

export async function campaignHasEmails(
    campaignId: string,
    log = logger,
): Promise<boolean> {
    const { count, error } = await supabase
        .from("emails")
        .select("id", { count: "exact" })
        .eq("campaign_id", campaignId)
        .in("status", [
            emailStatus.Values.Scheduled,
            emailStatus.Values.Sent,
            emailStatus.Values.Bounced,
        ]);

    if (error) {
        log.error("Error fetching if campaign has emails", {
            error,
            campaignId,
        });

        throw error;
    }

    return count !== null && count !== 0;
}

export async function getSellerPersonasWithMailboxes(
    campaignId: string,
    log = logger,
) {
    const { data, error } = await supabase
        .from("seller_personas")
        .select("*, mailboxes!inner(*), campaigns!inner(id)")
        .eq("campaigns.id", campaignId)
        .eq("mailboxes.status", mailboxStatus.Values.Connected);

    if (error) {
        log.error("Error fetching seller personas with mailboxes", {
            error: error,
        });

        throw error;
    }

    return data;
}

export async function getActiveCustomDomain(
    workspaceId: string,
    emailDomain?: string,
    log = logger,
) {
    if (emailDomain) {
        const { data: matchingDomains, error: matchingError } = await supabase
            .from("custom_domains")
            .select("*")
            .eq("workspace_id", workspaceId)
            .eq("status", customDomainStatus.Values.active)
            .ilike("domain", `%${emailDomain}%`);

        if (matchingError) {
            log.error("Error fetching custom domain matching email domain", {
                error: matchingError,
                workspaceId,
                emailDomain,
            });
        } else if (matchingDomains.length > 0) {
            return matchingDomains[0];
        }
    }

    const { data, error } = await supabase
        .from("custom_domains")
        .select("*")
        .eq("workspace_id", workspaceId)
        .eq("status", customDomainStatus.Values.active)
        .limit(1);

    if (error) {
        log.error("Error fetching custom domain", {
            error,
            workspaceId,
        });

        throw error;
    }

    return data[0] as CustomDomainRow | null;
}

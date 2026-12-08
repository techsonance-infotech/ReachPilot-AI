import { supabase } from "@/services/supabase";
import { splitIntoChunks } from "@/utils/array";
import logger from "@/utils/log";
import {
    EmailRow,
    SalesforceAuthRow,
    SalesforceAuthUpdate,
    SalesforceCampaignInsert,
    SalesforceCampaignMemberInsert,
    SalesforceSyncLogUpdate,
    WithId,
} from "@reachpilot-ai/db";
import { StandardSchema } from "jsforce";

export async function updateSalesforceAuth(
    salesforceAuth: WithId<SalesforceAuthUpdate>,
    log = logger,
) {
    const { error } = await supabase
        .from("salesforce_auth")
        .update(salesforceAuth)
        .eq("id", salesforceAuth.id);

    if (error) {
        log.error("Error updating Salesforce auth", { error });

        throw error;
    }
}

export async function insertSalesforceSyncLog(
    workspaceId: string,
    log = logger,
) {
    const { data, error } = await supabase
        .from("salesforce_sync_logs")
        .insert({
            workspace_id: workspaceId,
            sync_type: "manual",
            sync_entity: "contacts",
            status: "in_progress",
            exception_details: "",
        })
        .select("*")
        .single();

    if (error) {
        log.error("Error creating Salesforce sync log", {
            error,
            workspaceId,
        });
        throw error;
    }

    return data;
}

export async function updateSalesforceSyncLog(
    salesforceSyncLog: WithId<SalesforceSyncLogUpdate>,
    log = logger,
) {
    const { error } = await supabase
        .from("salesforce_sync_logs")
        .update(salesforceSyncLog)
        .eq("id", salesforceSyncLog.id);

    if (error) {
        log.error("Error updating Salesforce sync log", {
            error,
            salesforceSyncLog,
        });

        throw error;
    }
}

export async function getSalesforceAuth(
    salesforceAuthId: string,
    log = logger,
): Promise<SalesforceAuthRow | null> {
    const { data, error } = await supabase
        .from("salesforce_auth")
        .select("*")
        .eq("id", salesforceAuthId)
        .maybeSingle();

    if (error) {
        log.error("Error fetching Salesforce auth details", {
            error,
            salesforceAuthId,
        });

        throw error;
    }

    return data as SalesforceAuthRow | null;
}

export async function upsertSalesforceCampaigns(
    campaigns: SalesforceCampaignInsert[],
    log = logger,
) {
    const { error } = await supabase
        .from("salesforce_campaigns")
        .upsert(campaigns, {
            onConflict: "campaign_id,workspace_id",
        });

    if (error) {
        log.error("Error upserting Salesforce campaigns", {
            error,
            campaigns,
        });

        throw error;
    }
}

export async function upsertSalesforceCampaignMembers(
    campaignMembers: SalesforceCampaignMemberInsert[],
    log = logger,
) {
    const chunkSize = 100;
    const chunks = splitIntoChunks(campaignMembers, chunkSize);

    await Promise.all(
        chunks.map(async (chunk) => {
            const { error } = await supabase
                .from("salesforce_campaign_members")
                .upsert(chunk, {
                    onConflict: "campaign_member_id,workspace_id,campaign_id",
                });

            if (error) {
                log.error("Error upserting Salesforce campaign members", {
                    error,
                    chunk,
                });
            }
        }),
    );
}

export function convertMembersToDatabaseContacts(
    campaignMembers: StandardSchema["SObjects"]["CampaignMember"]["Fields"][],
    workspaceId: string,
    linkedinUrlField: string | null,
) {
    return campaignMembers.map((campaignMember) => {
        const databaseCampaignMember: SalesforceCampaignMemberInsert = {
            campaign_member_id: campaignMember.Id || "",
            campaign_id: campaignMember.CampaignId || "",
            workspace_id: workspaceId,
            lead_id: campaignMember.LeadId ?? null,
            contact_id: campaignMember.ContactId ?? null,
            name: campaignMember.Name || "",
            status: campaignMember.Status || "",
            title: campaignMember.Title ?? null,
            email: campaignMember.Email ?? null,
            type: campaignMember.Type || "",
            description: campaignMember.Description ?? null,
            is_deleted: campaignMember.IsDeleted ?? false,
            created_at: campaignMember.CreatedDate || "",
            updated_at: campaignMember.LastModifiedDate || "",
            last_refreshed_at: campaignMember.LastModifiedDate || "",
        };

        if (linkedinUrlField && linkedinUrlField in campaignMember) {
            databaseCampaignMember.linkedin_url = campaignMember[
                linkedinUrlField
            ] as string | null;
        }

        return databaseCampaignMember;
    });
}

export async function getSalesforceCampaignMemberFromEmail(
    email: EmailRow,
    log = logger,
) {
    if (!email.contact_id) {
        log.warn("Email has no contact_id", { email });

        return null;
    }

    const { data: contact, error: contactError } = await supabase
        .from("contacts")
        .select("*")
        .eq("id", email.contact_id)
        .eq("source", "salesforce")
        .maybeSingle();

    if (contactError) {
        log.error("Error fetching contact", {
            contactError,
            email,
        });

        throw contactError;
    }

    if (!contact) {
        log.warn("Contact not found", {
            email,
        });

        return null;
    }

    if (!contact.source_id) {
        log.warn("Contact has no source_id", {
            contact,
        });

        return null;
    }

    const {
        data: salesforceCampaignMember,
        error: salesforceCampaignMemberError,
    } = await supabase
        .from("salesforce_campaign_members")
        .select("*")
        .eq("id", contact.source_id)
        .maybeSingle();

    if (salesforceCampaignMemberError) {
        log.error("Error fetching Salesforce campaign member", {
            error: salesforceCampaignMemberError,
            contact,
        });

        throw salesforceCampaignMemberError;
    }

    return salesforceCampaignMember;
}

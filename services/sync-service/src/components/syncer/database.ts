import { supabase } from "@/services/supabase";
import log from "@/utils/log";
import { campaignRow, CampaignRow, ContactRow } from "@reachpilot-ai/db";

export async function getEmailById(emailId: string) {
    const { data, error } = await supabase
        .from("emails")
        .select("*")
        .eq("id", emailId)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching email by id ${emailId}`, {
            error,
            emailId,
        });
        throw error;
    }

    return data;
}

export async function getContactById(contactId: string) {
    const { data, error } = await supabase
        .from("contacts")
        .select("*")
        .eq("id", contactId)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching contact by id ${contactId}`, {
            error,
            contactId,
        });
        throw error;
    }

    return data as ContactRow;
}

export async function getCampaign(campaignId: string) {
    const { data, error } = await supabase
        .from("campaigns")
        .select("*")
        .eq("id", campaignId)
        .maybeSingle();

    if (error) {
        log.error(`Error fetching campaign by id ${campaignId}`, {
            error,
            campaignId,
        });
        throw error;
    }

    return campaignRow.parse(data) as CampaignRow;
}

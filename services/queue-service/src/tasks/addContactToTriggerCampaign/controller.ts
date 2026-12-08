import { getCampaignById } from "@/components/launcher/database";
import { campaignType, campaignStatus, contactNextAction } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";
import log from "@/utils/log";
import { supabase } from "@/services/supabase";

export async function addContactToCampaign(
    campaignId: string,
    contactId: string,
    workspaceId: string,
    delayMs?: number,
    logger = log,
) {
    // Get the campaign
    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
        throw new Error(`Campaign not found: ${campaignId}`);
    }

    // Get the contact's existing buyer persona from their previous campaign contact
    const { data: existingCampaignContact, error: existingError } =
        await supabase
            .from("campaign_contacts")
            .select("buyer_persona")
            .eq("contact_id", contactId)
            .not("buyer_persona", "is", null)
            .order("created_at", { ascending: false })
            .limit(1)
            .single();

    if (existingError && existingError.code !== "PGRST116") {
        logger.warn("Failed to get existing buyer persona for contact", {
            contactId,
            error: existingError.message,
        });
    }

    // Use the existing buyer persona if available
    const buyerPersona = existingCampaignContact?.buyer_persona || null;

    // For trigger-based campaigns, ensure they are running
    if (
        campaign.type === campaignType.Values["Trigger-Based"] &&
        campaign.status !== campaignStatus.Values.Running
    ) {
        logger.info("Starting trigger campaign", { campaignId });

        await supabase
            .from("campaigns")
            .update({
                status: campaignStatus.Values.Running,
                started_at: dayjs().toISOString(),
            })
            .eq("id", campaignId);
    }

    // Check if contact is already in this campaign
    const { data: existingContact, error: checkError } = await supabase
        .from("campaign_contacts")
        .select("contact_id, campaign_id")
        .eq("campaign_id", campaignId)
        .eq("contact_id", contactId)
        .single();

    if (checkError && checkError.code !== "PGRST116") {
        // PGRST116 is "not found", which is expected
        throw new Error(
            `Error checking existing contact: ${checkError.message}`,
        );
    }

    if (existingContact) {
        logger.info("Contact already in campaign", { campaignId, contactId });
        return;
    }

    // Calculate next action time based on delay
    const nextActionAt = delayMs
        ? dayjs().add(delayMs, "millisecond").toISOString()
        : dayjs().toISOString();

    // Add contact to campaign
    const { error: insertError } = await supabase
        .from("campaign_contacts")
        .insert({
            campaign_id: campaignId,
            contact_id: contactId,
            workspace_id: workspaceId,
            buyer_persona: buyerPersona,
            next_action_status: contactNextAction.Values.send_email_1,
            next_action_at: nextActionAt,
        });

    if (insertError) {
        throw new Error(
            `Failed to add contact to campaign: ${insertError.message}`,
        );
    }

    // Update campaign lead count
    const { error: updateError } = await supabase
        .from("campaigns")
        .update({
            lead_count: (campaign.lead_count || 0) + 1,
        })
        .eq("id", campaignId);

    if (updateError) {
        logger.warn("Failed to update campaign lead count", {
            campaignId,
            error: updateError.message,
        });
    }

    logger.info("Successfully added contact to campaign", {
        campaignId,
        contactId,
        delayMs,
        nextActionAt,
    });
}

// Keep the old function name for backward compatibility
export async function addContactToTriggerCampaign(
    campaignId: string,
    contactId: string,
    workspaceId: string,
    logger = log,
) {
    return addContactToCampaign(
        campaignId,
        contactId,
        workspaceId,
        undefined,
        logger,
    );
}

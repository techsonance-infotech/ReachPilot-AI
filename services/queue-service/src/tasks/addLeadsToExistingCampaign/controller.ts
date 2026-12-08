import { getCampaignById } from "@/components/launcher/database";
import { addJob } from "@/workers";
import { JobTypes } from "@/models/jobs";
import logger from "@/utils/log";
import {
    processCsvContactsForExistingCampaign,
    processABMContactsForExistingCampaign,
} from "./helpers";
import {
    campaignType,
    CampaignUpdate,
    isLinkedInCampaignType,
    WithId,
} from "@reachpilot-ai/db";
import { updateCampaign } from "@/components/subscriptions/database";

interface AddLeadsPayload {
    campaignId: string;
    leadSource: "CSV" | "ABM";
    listId?: string;
    domainListId?: string;
    excludeDomainListId?: string;
}

export async function addLeadsToExistingCampaignController(
    payload: AddLeadsPayload,
    log = logger,
) {
    const { campaignId, leadSource, listId, domainListId } = payload;

    log.info("Adding leads to existing campaign", {
        campaignId,
        leadSource,
        listId,
        domainListId,
    });

    const campaign = await getCampaignById(campaignId);
    if (!campaign) {
        log.error("Campaign not found", { campaignId });
        return;
    }

    let newContactsCount = 0;

    try {
        if (leadSource === "CSV" && listId) {
            newContactsCount = await processCsvContactsForExistingCampaign(
                listId,
                campaign,
                log,
            );
        } else if (leadSource === "ABM" && domainListId) {
            newContactsCount = await processABMContactsForExistingCampaign(
                domainListId,
                campaign,
                payload.excludeDomainListId,
                log,
            );
        }

        if (newContactsCount > 0) {
            // Update campaign metrics
            const currentLeadCount = campaign.lead_count || 0;
            const updatedLeadCount = currentLeadCount + newContactsCount;

            const campaignUpdates: WithId<CampaignUpdate> = {
                id: campaign.id,
                lead_count: updatedLeadCount,
            };

            // For ABM campaigns, also update account_quantity
            if (leadSource === "ABM") {
                const currentAccountQuantity = campaign.account_quantity || 0;
                (
                    campaignUpdates as WithId<CampaignUpdate> & {
                        account_quantity: number;
                    }
                ).account_quantity = currentAccountQuantity + newContactsCount;
            }

            await updateCampaign(campaignUpdates);

            // Trigger next workflow steps based on campaign type and status
            if (campaign.type === campaignType.Values["Existing leads"]) {
                // For existing leads campaigns, trigger email generation directly
                await addJob(
                    JobTypes.GenerateCampaignEmails,
                    { campaignId },
                    { maxAttempts: 5 },
                );
            } else if (!isLinkedInCampaignType(campaign.type)) {
                // For other campaign types, trigger enrichment first
                await addJob(
                    JobTypes.EnrichCampaignLeads,
                    { campaignId },
                    { maxAttempts: 5 },
                );
            }

            log.info(
                "Successfully updated campaign metrics and queued next workflow steps",
                {
                    campaignId,
                    newContactsCount,
                    updatedLeadCount,
                    leadSource,
                    campaignType: campaign.type,
                },
            );
        }

        log.info("Successfully added leads to existing campaign", {
            campaignId,
            newContactsCount,
            leadSource,
        });
    } catch (error) {
        log.error("Failed to add leads to existing campaign", {
            campaignId,
            leadSource,
            error: error instanceof Error ? error.message : error,
        });
        throw error;
    }
}

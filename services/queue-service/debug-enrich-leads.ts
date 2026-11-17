// Import necessary functions and types
import { getCampaignById } from "./src/components/launcher/database";
import { enrichLeadsForCampaign } from "./src/tasks/enrichLeads/controller";
import log from "./src/utils/log";

async function main() {
    try {
        // Get campaign ID from command line argument
        const campaignId = process.argv[2];

        if (!campaignId) {
            log.error(
                "Missing campaign ID. Usage: npx tsx debug-enrich-leads.ts <campaignId>",
            );
            process.exit(1);
        }

        log.info(
            `Directly debugging enrichLeadsForCampaign for campaign: ${campaignId}`,
        );

        // Get the campaign by ID
        const campaign = await getCampaignById(campaignId);

        if (!campaign) {
            log.error(`Campaign not found with ID: ${campaignId}`);
            process.exit(1);
        }

        log.info("Campaign found:", {
            id: campaign.id,
            name: campaign.name,
            status: campaign.status,
            type: campaign.type,
            workspace_id: campaign.workspace_id,
            lead_count: campaign.lead_count,
        });

        // Run the enrich leads function directly with verbose logging
        log.info("Starting direct call to enrichLeadsForCampaign");
        await enrichLeadsForCampaign(campaign, log);

        log.info("Finished execution of enrichLeadsForCampaign");
    } catch (error) {
        log.error("Error in debug script:", error);
        process.exit(1);
    }
}

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
    log.error("Unhandled Rejection at:", {
        promise,
        reason,
    });
    process.exit(1);
});

main();

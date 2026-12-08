import {
    getCampaignById,
    updateCampaignStatus,
} from "@/components/launcher/database";
import { JobTypes } from "@/models/jobs";
import { SQSMessage } from "@/models/common";
import { launchCampaignMessage } from "@/models/queue/launcher";
import log from "@/utils/log";
import { addJob } from "@/workers";
import { campaignStatus, campaignType, isIntentCampaign } from "@reachpilot-ai/db";
import dayjs from "@/utils/dayjs";

const profile = "LAUNCH_CAMPAIGN";

export async function launchCampaign(message: SQSMessage) {
    log.profile(profile);

    const { body, id: messageId } = message;
    const { data, error } = launchCampaignMessage.safeParse(JSON.parse(body));
    if (error) {
        log.error("Zod error parsing message", {
            error,
            body,
            messageId,
        });

        return true;
    }

    const { campaign_id: campaignId } = data;
    const campaign = await getCampaignById(campaignId);

    if (!campaign) {
        log.error("Campaign not found", {
            campaign_id: campaignId,
            messageId,
        });
        return true;
    }

    await updateCampaignStatus({
        id: campaign.id,
        status: campaignStatus.Values.Running,
        started_at: dayjs().toISOString(),
    });

    // Invoke the job to generate campaign leads for legacy campaign types only
    if (
        campaign.type !== campaignType.Values["Trigger-Based"] &&
        !isIntentCampaign(campaign.type)
    ) {
        await addJob(
            JobTypes.GenerateCampaignLeads,
            { campaignId },
            { maxAttempts: 5 },
        );
    }

    log.profile(profile);

    return true;
}

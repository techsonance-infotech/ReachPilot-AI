import { CampaignMetadata } from "@reachpilot-ai/db";
import { EmailTests, EmailTestStatus } from "../../../../../db/src/types/knex";
import log from "@/utils/log";
import pg from "@/services/db";

export async function getPendingTestEmailRequests(): Promise<EmailTests[]> {
    try {
        return pg("email_tests").where("status", EmailTestStatus.Pending);
    } catch (error) {
        log.error("Could not fetch pending test email requests", { error });
        throw error;
    }
}

export async function getCampaignMetadata(campaignId: string) {
    try {
        const data = await pg("campaigns")
            .where("id", campaignId)
            .select("metadata")
            .first();

        return data?.metadata as CampaignMetadata | null;
    } catch (error) {
        log.error("Could not fetch campaign metadata for campaign", {
            campaignId,
            error,
        });
        throw error;
    }
}

export async function updateTestEmailRequestStatus(
    emailRequestId: string,
    status: EmailTestStatus,
) {
    try {
        await pg("email_tests").where("id", emailRequestId).update({ status });
    } catch (error) {
        log.error("Could not update test email request status to `SENT`", {
            emailRequestId,
            status,
            error,
        });
        throw error;
    }
}

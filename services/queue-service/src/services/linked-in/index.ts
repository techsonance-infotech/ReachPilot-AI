import axios from "axios";
import config from "@/config";
import logger from "@/utils/log";
import {
    AddContactsToLinkedInCampaignBody,
    GetLinkedInCampaignResponse,
} from "@/services/linked-in/types";

export const linkedInApiClient = axios.create({
    baseURL: config.linkedInService.URL,
    headers: {
        "Content-Type": "application/json",
        "x-api-key": config.linkedInService.API_KEY,
    },
});

export async function addContactsToLinkedInCampaign(
    linkedInCampaignId: string,
    body: AddContactsToLinkedInCampaignBody,
    log = logger,
) {
    try {
        await linkedInApiClient.post(
            `/v1/prospects/${linkedInCampaignId}/add`,
            body,
        );
    } catch (error) {
        if (axios.isAxiosError(error)) {
            log.error("Error adding contacts to LinkedIn campaign", {
                campaignId: linkedInCampaignId,
                prospects: body.prospects,
                status: error.response?.status,
                responseMessage:
                    error.response?.data?.message || "No message in response",
                responseData: error.response?.data,
            });
        } else {
            log.error("Unknown error adding contacts to LinkedIn campaign", {
                error: (error as Error).message,
            });
        }
        throw error;
    }
}

export async function getLinkedInCampaign(
    linkedInCampaignId: string,
    log = logger,
) {
    try {
        const response =
            await linkedInApiClient.get<GetLinkedInCampaignResponse>(
                `/v1/campaigns/${linkedInCampaignId}/internal`,
            );

        return response.data.campaign;
    } catch (error) {
        log.error("Error getting LinkedIn campaign", {
            error,
            linkedInCampaignId,
        });

        throw error;
    }
}

export async function pauseLinkedInCampaign(
    linkedInCampaignId: string,
    log = logger,
) {
    try {
        await linkedInApiClient.post(
            `/v1/campaigns/${linkedInCampaignId}/pause`,
        );

        log.info("LinkedIn campaign paused successfully", {
            linkedInCampaignId,
        });
    } catch (error) {
        if (axios.isAxiosError(error)) {
            log.error("Error pausing LinkedIn campaign", {
                linkedInCampaignId,
                status: error.response?.status,
                responseMessage:
                    error.response?.data?.message || "No message in response",
                responseData: error.response?.data,
            });
        } else {
            log.error("Unknown error pausing LinkedIn campaign", {
                error: (error as Error).message,
                linkedInCampaignId,
            });
        }
        throw error;
    }
}

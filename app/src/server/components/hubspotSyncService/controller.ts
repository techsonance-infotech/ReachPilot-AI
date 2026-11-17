import config from "@/server/config";
import axios from "axios";

export const handleSyncHubspotService = async (hubspotAuthId: string) => {
    const triggerHubspotService = await axios.post(
        `${config.syncService.URL}/hubspot/${hubspotAuthId}/sync`,
    );
    return triggerHubspotService.status;
};

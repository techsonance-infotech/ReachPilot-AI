import config from "@/server/config";
import axios from "axios";

export const handleSyncSalesforceService = async (salesforceAuthId: string) => {
    const triggerSalesforceService = await axios.post(
        `${config.syncService.URL}/salesforce/${salesforceAuthId}/sync`,
    );
    return triggerSalesforceService.status;
};

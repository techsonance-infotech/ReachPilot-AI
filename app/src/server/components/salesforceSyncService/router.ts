import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { getSalesforceAuthDetails } from "@/server/services/salesforce";
import { ApiError } from "@/common/models/api/ApiError";

export const syncSalesforceService = {
    POST: route<never, "id">(
        {
            auth: "required",
        },
        async ({ workspace }) => {
            const salesforceAuth = await getSalesforceAuthDetails(workspace.id);

            if (!salesforceAuth) {
                throw new ApiError({
                    status: 404,
                    message: "Salesforce not configured or not found",
                });
            }

            return controller.handleSyncSalesforceService(salesforceAuth.id);
        },
    ),
};

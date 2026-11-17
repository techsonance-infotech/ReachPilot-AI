import { route } from "@/server/utils/routes";
import * as controller from "./controller";
import { getHubspotAuthDetails } from "@/server/services/hubspot";
import { ApiError } from "@/common/models/api/ApiError";

export const syncHubspotService = {
    POST: route<never, "id">(
        {
            auth: "required",
        },
        async ({ workspace }) => {
            const hubspotAuth = await getHubspotAuthDetails(workspace.id);

            if (!hubspotAuth) {
                throw new ApiError({
                    status: 404,
                    message: "Hubspot not configured or not found",
                });
            }

            return controller.handleSyncHubspotService(hubspotAuth.id);
        },
    ),
};

import { addLeadsToExistingCampaign } from "@/server/components/campaigns/controller";
import { route } from "@/server/utils/routes";
import { addLeadsToCampaignBody } from "@/common/models/api/campaigns/crud";

export const POST = route<typeof addLeadsToCampaignBody, "id">(
    { auth: "required", body: addLeadsToCampaignBody },
    async ({ body, params, workspace }) => {
        const campaignId = params.id;

        const result = await addLeadsToExistingCampaign(
            campaignId,
            workspace.id,
            body,
        );

        return result;
    },
);

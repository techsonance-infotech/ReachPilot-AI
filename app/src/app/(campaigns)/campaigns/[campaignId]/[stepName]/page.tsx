import { CampaignCreation } from "@/client/components/campaigns/campaign-creation/CampaignCreation";
import { RouteParameters } from "@/types";

export const dynamic = "force-dynamic";

type EditCampaignRouteParameters = RouteParameters<"campaignId">;

export default async function EditCampaign(props: EditCampaignRouteParameters) {
  const params = await props.params;

  const { campaignId } = params;

  return <CampaignCreation campaignId={campaignId} />;
}

import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { ABMMarketingCampaignCreationForm } from "./ABMCampaignCreationForm";

export const ABMCampaignCreationStep = () => {
  return (
    <div className="flex flex-col gap-8">
      <CampaignCreationHeader
        title="Create Account-Based Marketing Campaign"
        subtext="Target specific companies with personalized outreach using company
            domain lists."
      />
      <ABMMarketingCampaignCreationForm />
    </div>
  );
};

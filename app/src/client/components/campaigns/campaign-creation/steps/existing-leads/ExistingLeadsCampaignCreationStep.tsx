import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { LeadCampaignCreationForm } from "../shared/leads/LeadCampaignCreationForm";

export const ExistingLeadsCampaignCreationStep = () => {
  return (
    <div className="flex flex-col gap-8">
      <div className="relative flex-1 overflow-auto bg-[#050507]">
        <CampaignCreationHeader
          title="Create Campaign with Your Own Leads"
          subtext="Generate a personalized campaign using your existing leads from various sources."
        />
        <LeadCampaignCreationForm />
      </div>
    </div>
  );
};

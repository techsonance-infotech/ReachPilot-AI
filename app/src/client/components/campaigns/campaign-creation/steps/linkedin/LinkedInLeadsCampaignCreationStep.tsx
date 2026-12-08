import { campaignType } from "@reachpilot-ai/db";
import { CampaignCreationHeader } from "../../CampaignCreationHeader";
import { LeadCampaignCreationForm } from "../shared/leads/LeadCampaignCreationForm";

export function LinkedInLeadsCampaignCreationStep() {
  return (
    <div className="flex flex-col gap-8 p-8 pb-6 pt-16">
      <CampaignCreationHeader
        title="Create LinkedIn Campaign with Your Own Leads"
        subtext="Generate a personalized campaign using your existing leads from
            various sources."
      />
      <LeadCampaignCreationForm
        channel="linkedin"
        type={campaignType.Enum.LinkedIn}
      />
    </div>
  );
}
